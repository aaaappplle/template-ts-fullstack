import { createDb, notes, runMigrations } from "@app/db";

/** Migrates the database and empties it, so every run starts from the same state. */
export default async function setup(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env, or export it.");
  }
  const { db, close } = createDb(url);
  try {
    await runMigrations(db);
    await db.delete(notes);
  } finally {
    await close();
  }
}
