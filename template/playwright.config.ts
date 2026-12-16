import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// The servers and the test setup read DATABASE_URL from the environment, or from .env.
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
    toHaveScreenshot: { maxDiffPixelRatio: 0.01 },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "pnpm --filter @app/api start",
      url: "http://127.0.0.1:3000/api/health",
      reuseExistingServer: !ci,
    },
    {
      command: "pnpm --filter @app/web dev",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: !ci,
    },
  ],
});
