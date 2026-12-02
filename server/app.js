// Added: Express authentication backend for the existing React app.
import { config as loadEnv } from 'dotenv';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import express from 'express';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import { z } from 'zod';

loadEnv({ path: '.env.local' });
loadEnv();

const serverDirectory = dirname(fileURLToPath(import.meta.url));
const dataDirectory = resolve(process.env.AUTH_DATA_DIR || join(serverDirectory, 'data'));
const isProduction = process.env.NODE_ENV === 'production';
const usePostgres = isProduction || Boolean(process.env.DATABASE_URL);
const sessionSecret = process.env.SESSION_SECRET || (!isProduction ? randomBytes(32).toString('hex') : undefined);
const sessionCookieName = 'smartcity.sid';
const sessionIdleMs = 30 * 60 * 1000;

if (!sessionSecret || (isProduction && sessionSecret.length < 32)) {
  throw new Error('Set SESSION_SECRET to a random value of at least 32 characters in production.');
}

let database;
let pool;
let databaseReady;
let getUserByEmail;
let getUserById;
let insertUser;
let deleteFailedAttempts;
let recordFailedAttempt;
let sessionStore;
let dummyPasswordHash;

if (usePostgres) {
  const { default: pg } = await import('pg');
  const connectPgSimple = (await import('connect-pg-simple')).default;
  if (!process.env.DATABASE_URL) {
    throw new Error('Set DATABASE_URL to a managed PostgreSQL connection string in Vercel.');
  }
  const isVercel = Boolean(process.env.VERCEL);
  pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: isVercel ? 1 : 5,
    allowExitOnIdle: isVercel,
    connectionTimeoutMillis: 30000,
  });
  dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString('hex'), 12);
  databaseReady = pool.query(readFileSync(join(serverDirectory, 'schema.postgres.sql'), 'utf8'));
  getUserByEmail = async email => (await pool.query(
    'SELECT id, name, email, password_hash FROM users WHERE email = $1',
    [email],
  )).rows[0];
  getUserById = async id => (await pool.query(
    'SELECT id, name, email FROM users WHERE id = $1',
    [id],
  )).rows[0];
  insertUser = async (name, email, passwordHash) => (await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
    [name, email, passwordHash],
  )).rows[0];
  recordFailedAttempt = async key => {
    return (await pool.query(
      `INSERT INTO login_attempts (key, failures, reset_at)
       VALUES ($1, 1, now() + interval '15 minutes')
       ON CONFLICT (key) DO UPDATE SET
         failures = CASE WHEN login_attempts.reset_at <= now() THEN 1 ELSE login_attempts.failures + 1 END,
         reset_at = CASE WHEN login_attempts.reset_at <= now() THEN now() + interval '15 minutes' ELSE login_attempts.reset_at END
       RETURNING failures`,
      [key],
    )).rows[0];
  };
  deleteFailedAttempts = async key => {
    await pool.query('DELETE FROM login_attempts WHERE key = $1', [key]);
  };
  const PgSessionStore = connectPgSimple(session);
  sessionStore = new PgSessionStore({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: true,
    ttl: sessionIdleMs / 1000,
  });
} else {
  const { default: Database } = await import('better-sqlite3');
  mkdirSync(dataDirectory, { recursive: true });
  database = new Database(join(dataDirectory, 'auth.sqlite'));
  database.pragma('journal_mode = WAL');
  database.exec(readFileSync(join(serverDirectory, 'schema.sql'), 'utf8'));
  const userByEmail = database.prepare(
    'SELECT id, name, email, password_hash FROM users WHERE email = ?',
  );
  const userById = database.prepare(
    'SELECT id, name, email FROM users WHERE id = ?',
  );
  const createUser = database.prepare(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
  );
  dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString('hex'), 12);
  const failedAttempts = new Map();
  getUserByEmail = email => userByEmail.get(email);
  getUserById = id => userById.get(id);
  insertUser = (name, email, passwordHash) => ({ id: createUser.run(name, email, passwordHash).lastInsertRowid });
  recordFailedAttempt = key => {
    const previous = failedAttempts.get(key);
    if (!previous || previous.resetAt <= Date.now()) {
      failedAttempts.set(key, { failures: 1, resetAt: Date.now() + 15 * 60 * 1000 });
    } else {
      previous.failures += 1;
    }
    return failedAttempts.get(key);
  };
  deleteFailedAttempts = key => { failedAttempts.delete(key); };
  database.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      sid TEXT PRIMARY KEY,
      sess TEXT NOT NULL,
      expired INTEGER NOT NULL
    );
  `);
  const getSession = database.prepare('SELECT sess FROM sessions WHERE sid = ? AND expired > ?');
  const setSession = database.prepare(`
    INSERT INTO sessions (sid, sess, expired) VALUES (?, ?, ?)
    ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expired = excluded.expired
  `);
  const destroySession = database.prepare('DELETE FROM sessions WHERE sid = ?');
  const touchSession = database.prepare('UPDATE sessions SET expired = ? WHERE sid = ?');
  class SQLiteSessionStore extends session.Store {
    get(sid, callback) {
      try {
        const row = getSession.get(sid, Date.now());
        callback(null, row ? JSON.parse(row.sess) : null);
      } catch (error) {
        callback(error);
      }
    }
    set(sid, sess, callback) {
      try {
        const expires = Number(sess.cookie?.expires)
          ? new Date(sess.cookie.expires).getTime()
          : Date.now() + sessionIdleMs;
        setSession.run(sid, JSON.stringify(sess), expires);
        callback(null);
      } catch (error) {
        callback(error);
      }
    }
    destroy(sid, callback) {
      try {
        destroySession.run(sid);
        callback(null);
      } catch (error) {
        callback(error);
      }
    }
    touch(sid, sess, callback) {
      try {
        const expires = Number(sess.cookie?.expires)
          ? new Date(sess.cookie.expires).getTime()
          : Date.now() + sessionIdleMs;
        touchSession.run(expires, sid);
        callback(null);
      } catch (error) {
        callback(error);
      }
    }
  }
  sessionStore = new SQLiteSessionStore();
  databaseReady = Promise.resolve();
}

const app = express();
app.disable('x-powered-by');
if (isProduction) app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));
const sessionMiddleware = session({
  name: sessionCookieName,
  secret: sessionSecret,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: sessionIdleMs,
    path: '/',
  },
});
app.use((req, res, next) => {
  databaseReady
    .then(() => sessionMiddleware(req, res, next))
    .catch(next);
});

const emailSchema = z.string().trim().email().max(254).transform(value => value.toLowerCase());
const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).refine(value => Buffer.byteLength(value, 'utf8') <= 72),
}).strict();
const registrationSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: emailSchema,
  password: z.string().min(8).refine(value => Buffer.byteLength(value, 'utf8') <= 72),
}).strict();

const localFailedLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({ error: 'Too many failed attempts. Try again in 15 minutes.' });
  },
});

function getRateLimitKey(req) {
  return createHash('sha256').update(req.ip || 'unknown').digest('hex');
}

async function failedLoginLimiter(req, res, next) {
  if (!usePostgres) return localFailedLoginLimiter(req, res, next);
  try {
    const attempt = await recordFailedAttempt(getRateLimitKey(req));
    if (attempt.failures > 5) {
      return res.status(429).json({ error: 'Too many failed attempts. Try again in 15 minutes.' });
    }
    next();
  } catch (error) {
    next(error);
  }
}

function publicUser(row) {
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(row.email)}`,
    provider: 'email',
  };
}

function createCsrfToken() {
  return randomBytes(32).toString('hex');
}

function requireCsrf(req, res, next) {
  const expected = req.session.csrfToken;
  const provided = req.get('X-CSRF-Token');
  if (
    typeof expected !== 'string'
    || typeof provided !== 'string'
    || Buffer.byteLength(expected) !== Buffer.byteLength(provided)
    || !timingSafeEqual(Buffer.from(expected), Buffer.from(provided))
  ) {
    return res.status(403).json({ error: 'Invalid or missing CSRF token.' });
  }
  next();
}

function regenerateSession(req) {
  return new Promise((resolvePromise, rejectPromise) => {
    req.session.regenerate(error => {
      if (error) rejectPromise(error);
      else resolvePromise();
    });
  });
}

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

app.get('/api/csrf-token', (req, res) => {
  if (!req.session.csrfToken) req.session.csrfToken = createCsrfToken();
  res.json({ csrfToken: req.session.csrfToken });
});

app.get('/api/auth/me', asyncRoute(async (req, res) => {
  if (!req.session.userId) return res.json({ user: null });
  const row = await getUserById(req.session.userId);
  res.json({ user: row ? publicUser(row) : null });
}));

app.post('/api/auth/login', requireCsrf, failedLoginLimiter, asyncRoute(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const { email, password } = parsed.data;
  const row = await getUserByEmail(email);
  const passwordMatches = await bcrypt.compare(password, row?.password_hash || dummyPasswordHash);
  if (!row || !passwordMatches) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (usePostgres) await deleteFailedAttempts(getRateLimitKey(req));
  await regenerateSession(req);
  req.session.userId = row.id;
  req.session.csrfToken = createCsrfToken();
  res.json({ user: publicUser(row), csrfToken: req.session.csrfToken });
}));

app.post('/api/auth/register', requireCsrf, asyncRoute(async (req, res) => {
  const parsed = registrationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Enter a valid name, email, and password (8-72 bytes).' });
  }

  const { name, email, password } = parsed.data;
  if (await getUserByEmail(email)) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let inserted;
  try {
    inserted = await insertUser(name, email, passwordHash);
  } catch (error) {
    if (error && (error.code === 'SQLITE_CONSTRAINT_UNIQUE' || error.code === '23505')) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    throw error;
  }

  const row = await getUserById(Number(inserted.id ?? inserted.lastInsertRowid));
  if (!row) throw new Error('The newly created user could not be loaded.');
  await regenerateSession(req);
  req.session.userId = row.id;
  req.session.csrfToken = createCsrfToken();
  res.status(201).json({ user: publicUser(row), csrfToken: req.session.csrfToken });
}));

app.post('/api/auth/logout', requireCsrf, (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie(sessionCookieName, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
    });
    res.status(204).end();
  });
});

app.use((error, _req, res, _next) => {
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
    ? error.status
    : 500;
  if (status === 500) console.error(error);
  res.status(status).json({
    error: status === 400 ? 'Invalid request body.' : 'An unexpected server error occurred.',
  });
});

export default app;
export { database, pool };
