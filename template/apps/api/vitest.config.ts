import { existsSync } from "node:fs";
import { defineProject } from "vitest/config";

// Tests read TEST_DATABASE_URL from the environment, or from the root .env file.
const envFile = new URL("../../.env", import.meta.url);
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineProject({
  test: {
    name: "api",
    environment: "node",
    globalSetup: ["./src/test/global-setup.ts"],
    // Integration tests share one database, so test files run one at a time.
    fileParallelism: false,
  },
});
