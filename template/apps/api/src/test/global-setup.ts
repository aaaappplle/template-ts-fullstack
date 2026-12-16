import { prepareTestDatabase, testDatabaseUrl } from "@app/db/testing";

/** Creates the test database if needed and migrates it before any test runs. */
export default async function setup(): Promise<void> {
  await prepareTestDatabase(testDatabaseUrl());
}
