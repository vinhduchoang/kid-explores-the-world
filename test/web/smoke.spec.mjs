import fs from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";
import { ARTIFACTS_DIR, WEB_BUILD_DIR, ensureDir } from "../../scripts/lib/godot-cli.mjs";
import { startStaticServer } from "../../scripts/serve-web.mjs";

let server;

test.beforeAll(async () => {
  if (!fs.existsSync(path.join(WEB_BUILD_DIR, "index.html"))) {
    throw new Error(`No exported web build at ${WEB_BUILD_DIR}. Run "npm run export:web" first.`);
  }
  server = await startStaticServer(WEB_BUILD_DIR, 0);
});

test.afterAll(async () => {
  await server?.close();
});

test("loads the exported bootstrap build with no console errors or external requests", async ({ page }, testInfo) => {
  const consoleErrors = [];
  const pageErrors = [];
  const requestUrls = [];

  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });
  page.on("request", (request) => {
    requestUrls.push(request.url());
  });

  const response = await page.goto(server.url, { waitUntil: "load" });
  expect(response?.ok(), "the exported index.html must be served successfully").toBeTruthy();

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
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }),
  );

  const dimensions = await canvas.evaluate((element) => ({
    width: element.width,
    height: element.height,
    clientWidth: element.clientWidth,
    clientHeight: element.clientHeight,
  }));
  expect(dimensions.width).toBeGreaterThanOrEqual(320);
  expect(dimensions.height).toBeGreaterThanOrEqual(180);
  expect(dimensions.clientWidth).toBeGreaterThanOrEqual(320);
  expect(dimensions.clientHeight).toBeGreaterThanOrEqual(180);

  ensureDir(ARTIFACTS_DIR);
  const screenshotPath = path.join(ARTIFACTS_DIR, "web-smoke.png");
  await page.screenshot({ path: screenshotPath, fullPage: true });
  expect(fs.statSync(screenshotPath).size).toBeGreaterThan(0);
  await testInfo.attach("web-smoke", { path: screenshotPath, contentType: "image/png" });

  const externalRequests = requestUrls.filter(
    (url) => url !== server.url && !url.startsWith(`${server.url}/`) && !url.startsWith("data:") && !url.startsWith("blob:"),
  );

  expect(consoleErrors, "browser console errors").toEqual([]);
  expect(pageErrors, "uncaught page errors").toEqual([]);
  expect(externalRequests, "requests outside the local static server").toEqual([]);
});

test("rejects malformed request paths without crashing the local server", async ({ request }) => {
  const malformedResponse = await request.get(`${server.url}/%00`);
  expect(malformedResponse.status()).toBe(400);

  const validResponse = await request.get(`${server.url}/`);
  expect(validResponse.ok(), "the server must keep serving valid requests after a malformed one").toBeTruthy();
});