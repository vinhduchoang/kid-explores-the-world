import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import { ARTIFACTS_DIR, ROOT_DIR } from "../../scripts/lib/godot-cli.mjs";

export default defineConfig({
  testDir: path.join(ROOT_DIR, "test", "web"),
  testMatch: "*.spec.mjs",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 30_000 },
  reporter: [["list"]],
  outputDir: path.join(ARTIFACTS_DIR, "playwright"),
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