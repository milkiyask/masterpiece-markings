import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL. Add it to server/.env (see .env.example).");
  process.exit(1);
}

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export function query(text, params) {
  return pool.query(text, params);
}
