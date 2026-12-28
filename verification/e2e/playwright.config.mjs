import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const outputDir =
  process.env.VERIFY_PLAYWRIGHT_OUTPUT || path.join(root, "artifacts", "verify", "manual", "playwright-output");
const jsonPath =
  process.env.VERIFY_PLAYWRIGHT_JSON || path.join(root, "artifacts", "verify", "manual", "playwright.json");

export default defineConfig({
  testDir: here,
  testMatch: "*.spec.mjs",
  fullyParallel: false,
  workers: 1,
  forbidOnly: true,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 30_000 },
  reporter: [["json", { outputFile: jsonPath }]],
  outputDir,
  use: {
    ...devices["Desktop Chrome"],
    browserName: "chromium",
    channel: "chromium",
    headless: true,
    viewport: { width: 1280, height: 720 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
});
