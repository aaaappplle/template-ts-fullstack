import { createTestDb, prepareTestDatabase, testDatabaseUrl } from "@app/db/testing";

/** Prepares and empties the test database, so every run starts from the same state. */
export default async function setup(): Promise<void> {
  const url = testDatabaseUrl();
  await prepareTestDatabase(url);
  const { reset, close } = createTestDb(url);
  try {
    await reset();
  } finally {
    await close();
  }
}
