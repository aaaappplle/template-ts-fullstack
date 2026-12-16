import { existsSync } from "node:fs";
import { testDatabaseUrl } from "@app/db/testing";
import { defineConfig, devices } from "@playwright/test";

// The test setup reads TEST_DATABASE_URL from the environment, or from .env.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const ci = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  forbidOnly: ci,
  // Tests share one database, so they run one at a time.
  workers: 1,
  reporter: ci ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "retain-on-failure",
  },
  expect: {
    // A small budget for anti-aliasing; a changed button alone is thousands of pixels.
    toHaveScreenshot: { maxDiffPixels: 100 },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // The tests start their own servers, with the API on the test database. They never reuse
  // a running `pnpm dev`, whose API uses the development database: stop it first.
  webServer: [
    {
      command: "pnpm --filter @app/api start",
      url: "http://127.0.0.1:3000/api/health",
      env: { DATABASE_URL: testDatabaseUrl() },
      reuseExistingServer: false,
    },
    {
      command: "pnpm --filter @app/web dev",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: false,
    },
  ],
});
