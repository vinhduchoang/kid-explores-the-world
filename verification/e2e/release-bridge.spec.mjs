import fs from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";
import { startStaticServer } from "../../scripts/serve-web.mjs";
import { artifactDir, assertCleanDiagnostics, collectDiagnostics, diagnosticsSnapshot } from "./pilot-driver.mjs";

let server;

test.beforeAll(async () => {
  const buildDir = path.resolve(process.env.VERIFY_BUILD_DIR || "");
  if (!fs.existsSync(path.join(buildDir, "index.html"))) {
    throw new Error("VERIFY_BUILD_DIR must point to an exported release build.");
  }
  server = await startStaticServer(buildDir, 0);
});

test.afterAll(async () => {
  await server?.close();
});

test("LINT-HARNESS-BRIDGE-001 release build has no debug bridge or external network", async ({ page }) => {
  const diagnostics = collectDiagnostics(page, server.url);
  const response = await page.goto(server.url, { waitUntil: "load" });
  expect(response?.ok(), "release index.html must load").toBeTruthy();
  const canvas = page.locator("#canvas");
  await expect(canvas).toBeVisible();

  await page.waitForFunction(
    () => {
      const status = document.querySelector("#status");
      return !status || getComputedStyle(status).display === "none";
    },
    undefined,
    { timeout: 30_000 },
  );
  await page.waitForLoadState("networkidle");
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );

  const bridgeType = await page.evaluate(() => typeof window.__lanternVerify);
  expect(bridgeType, "release must not expose __lanternVerify").toBe("undefined");
  assertCleanDiagnostics(diagnostics);

  const dir = artifactDir();
  const snapshot = diagnosticsSnapshot(diagnostics);
  fs.writeFileSync(
    path.join(dir, "release-bridge-probe.json"),
    `${JSON.stringify({ bridgeType, diagnostics: snapshot }, null, 2)}\n`,
  );
  await page.screenshot({ path: path.join(dir, "release-bridge-probe.png"), fullPage: true });
});
