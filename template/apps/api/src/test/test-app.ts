import { createDb, notes } from "@app/db";
import { buildApp } from "../app";
import { loadEnv } from "../env";

export type TestApp = Awaited<ReturnType<typeof createTestApp>>;

/** An app on the test database. reset() empties every table between tests. */
export async function createTestApp() {
  const { db, close } = createDb(loadEnv().DATABASE_URL);
  const app = await buildApp({ db });
  return {
    app,
    reset: async () => {
      await db.delete(notes);
    },
    close: async () => {
      await app.close();
      await close();
    },
  };
}
