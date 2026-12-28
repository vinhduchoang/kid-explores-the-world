import fs from "node:fs";
import path from "node:path";
import { test } from "@playwright/test";
import { startStaticServer } from "../../scripts/serve-web.mjs";
import { VIEWPORT, runPilotFlow } from "./pilot-driver.mjs";

let server;

test.beforeAll(async () => {
  const buildDir = path.resolve(process.env.VERIFY_BUILD_DIR || "");
  if (!fs.existsSync(path.join(buildDir, "index.html"))) {
    throw new Error("VERIFY_BUILD_DIR must point to an exported debug WebVerify build.");
  }
  server = await startStaticServer(buildDir, 0);
});

test.afterAll(async () => {
  await server?.close();
});

async function flow(browser, mode) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    hasTouch: mode === "touch",
    isMobile: false,
  });
  try {
    const page = await context.newPage();
    await runPilotFlow(page, { mode, serverUrl: server.url });
  } finally {
    await context.close();
  }
}

test("E2E-HARNESS-SINK-001 mouse click flow reaches float/sink/reset via bridge", async ({ browser }) => {
  await flow(browser, "mouse");
});

test("E2E-HARNESS-SINK-002 single-finger touch flow reaches float/sink/reset via bridge", async ({ browser }) => {
  await flow(browser, "touch");
});
