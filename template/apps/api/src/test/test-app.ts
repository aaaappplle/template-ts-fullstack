import { createTestDb, testDatabaseUrl } from "@app/db/testing";
import { buildApp } from "../app";

export type TestApp = Awaited<ReturnType<typeof createTestApp>>;

/** An app on the test database. reset() empties every table between tests. */
export async function createTestApp() {
  const { db, close, reset } = createTestDb(testDatabaseUrl());
  const app = await buildApp({ db });
  return {
    app,
    reset,
    close: async () => {
      await app.close();
      await close();
    },
  };
}
