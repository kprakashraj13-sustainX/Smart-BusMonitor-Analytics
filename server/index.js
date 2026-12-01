import app, { database, pool } from './app.js';

const port = Number(process.env.PORT || 3001);
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Authentication server listening on port ${port}`);
});

function closeServer() {
  server.close(async () => {
    if (database) database.close();
    if (pool) await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', closeServer);
process.on('SIGTERM', closeServer);
