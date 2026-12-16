import { createDb, runMigrations } from "./client";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env, or export it.");
}

const { db, close } = createDb(url);
try {
  await runMigrations(db);
} finally {
  await close();
}
