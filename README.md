# Smart City Connect

Smart City Connect is a React, TypeScript, and Vite application for transport schedules, ticket booking, tracking, and analytics across Tamil Nadu.

## Run locally

Install Node.js, then run these commands from the project directory:

```sh
npm install
npm run dev
```

This starts the Vite website and Express authentication API. Open the local URL printed by Vite (usually `http://localhost:8080`). Local users and sessions are stored in `server/data/` using SQLite.

## Deploy to Vercel

The website is built as static files, and the Express authentication API runs as a Vercel Function. Production authentication requires a managed PostgreSQL database because local SQLite files are not persistent in Vercel serverless functions.

1. Create a PostgreSQL database (for example, on Neon).
2. Import this GitHub repository into Vercel and set the project root to this directory.
3. Add these Vercel environment variables for Production and Preview:
   - `DATABASE_URL`: the database provider's PostgreSQL connection string with SSL enabled.
   - `SESSION_SECRET`: a private random secret of at least 32 characters.
4. Deploy. The database schema is applied automatically when the API starts.

Vercel enables production mode automatically. Session cookies are `HttpOnly`, `Secure`, and expire after 30 minutes of inactivity; serve the production app over HTTPS. Never commit `.env` files, database URLs, or session secrets.

## Other production hosting

For a persistent single Node.js server, run `npm run build`, set `NODE_ENV=production` and a private `SESSION_SECRET`, then run `npm start`. SQLite user and session databases are stored under `server/data/`; keep that directory on persistent storage.
