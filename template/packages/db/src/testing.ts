import { sql } from "drizzle-orm";
import pg from "pg";
import { createDb, runMigrations } from "./client";

// Tests empty the test database, so its name must say what it is. This keeps a
// misconfigured TEST_DATABASE_URL from ever emptying a development database.
const requiredSuffix = "_test";

function databaseName(url: string): string {
  return decodeURIComponent(new URL(url).pathname.slice(1));
}

function assertTestDatabase(url: string): void {
  const name = databaseName(url);
  if (!name.endsWith(requiredSuffix)) {
    throw new Error(
      `The test database is "${name}". Tests empty it, so its name must end in "${requiredSuffix}".`,
    );
  }
}

/** The test database's URL, from TEST_DATABASE_URL. */
export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error("TEST_DATABASE_URL is not set. Copy .env.example to .env, or export it.");
  }
  assertTestDatabase(url);
  return url;
}

/** Creates the test database if it is missing, then brings it to the latest migration. */
export async function prepareTestDatabase(url: string): Promise<void> {
  assertTestDatabase(url);
  const server = new URL(url);
  server.pathname = "/postgres";
  const client = new pg.Client({ connectionString: server.toString() });
  await client.connect();
  try {
    const name = databaseName(url);
    const found = await client.query("select 1 from pg_database where datname = $1", [name]);
    if (found.rowCount === 0) {
      await client.query(`create database ${pg.escapeIdentifier(name)}`);
    }
  } finally {
    await client.end();
  }

  const { db, close } = createDb(url);
  try {
    await runMigrations(db);
  } finally {
    await close();
  }
}

/** A connection to the test database. reset() empties every table. */
export function createTestDb(url: string) {
  assertTestDatabase(url);
  const { db, close } = createDb(url);
  return {
    db,
    close,
    reset: async () => {
      const tables = await db.execute<{ tablename: string }>(
        sql`select tablename from pg_tables where schemaname = 'public'`,
      );
      if (tables.rows.length === 0) return;
      const names = tables.rows.map((row) => pg.escapeIdentifier(row.tablename)).join(", ");
      await db.execute(sql.raw(`truncate ${names} restart identity cascade`));
    },
  };
}
