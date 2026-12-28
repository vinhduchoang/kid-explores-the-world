import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

export const VIEWPORT = { width: 1280, height: 720 };
export const BUTTON_CENTERS = {
  cork: { x: 200, y: 540 },
  ball: { x: 500, y: 540 },
  boat: { x: 800, y: 540 },
  reset: { x: 1100, y: 540 },
};

export function artifactDir() {
  const dir = process.env.VERIFY_ARTIFACT_DIR || path.join(process.cwd(), "artifacts", "verify", "manual", "e2e");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, ".gdignore"), "", "utf8");
  return dir;
}

export function collectDiagnostics(page, serverUrl) {
  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const requests = [];
  const failedRequests = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
    if (message.type() === "warning") consoleWarnings.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => requests.push(request.url()));
  page.on("requestfailed", (request) => failedRequests.push(request.url()));
  const externalRequests = () =>
    requests.filter(
      (url) =>
        url !== serverUrl &&
        !url.startsWith(`${serverUrl}/`) &&
        !url.startsWith("data:") &&
        !url.startsWith("blob:"),
    );
  return { consoleErrors, consoleWarnings, pageErrors, requests, failedRequests, externalRequests };
}

export function assertCleanDiagnostics(diagnostics) {
  assert.deepEqual(diagnostics.consoleErrors, [], "browser console errors");
  assert.deepEqual(diagnostics.consoleWarnings, [], "browser console warnings");
  assert.deepEqual(diagnostics.pageErrors, [], "uncaught page errors");
  assert.deepEqual(diagnostics.failedRequests, [], "failed network requests");
  assert.deepEqual(diagnostics.externalRequests(), [], "requests outside the local static server");
}

export function diagnosticsSnapshot(diagnostics) {
  return {
    console_errors: diagnostics.consoleErrors,
    console_warnings: diagnostics.consoleWarnings,
    page_errors: diagnostics.pageErrors,
    failed_requests: diagnostics.failedRequests,
    external_requests: diagnostics.externalRequests(),
  };
}

export async function snapshot(page) {
  return page.evaluate(() => {
    const bridge = window.__lanternVerify;
    if (!bridge) return null;
    if (typeof bridge.refresh === "function") bridge.refresh();
    const raw = bridge.state;
    return typeof raw === "string" ? JSON.parse(raw) : null;
  });
}

export async function waitForPilot(page) {
  await page.waitForFunction(
    () => {
      try {
        const bridge = window.__lanternVerify;
        if (!bridge || typeof bridge.state !== "string") return false;
        return JSON.parse(bridge.state).screen === "pilot";
      } catch {
        return false;
      }
    },
    undefined,
    { timeout: 30_000 },
  );
  return snapshot(page);
}

async function waitForState(page, expected) {
  await page.waitForFunction(
    (wanted) => {
      try {
        const bridge = window.__lanternVerify;
        if (!bridge) return false;
        const state = JSON.parse(bridge.state).sim_state;
        return Object.entries(wanted).every(([key, value]) => state[key] === value);
      } catch {
        return false;
      }
    },
    expected,
    { timeout: 30_000 },
  );
  return snapshot(page);
}

async function canvasPoint(page, logical) {
  const box = await page.locator("#canvas").boundingBox();
  assert.ok(box, "canvas must have a bounding box");
  return {
    x: box.x + (logical.x / VIEWPORT.width) * box.width,
    y: box.y + (logical.y / VIEWPORT.height) * box.height,
  };
}

export async function tapButton(page, mode, name) {
  const point = await canvasPoint(page, BUTTON_CENTERS[name]);
  if (mode === "touch") await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export async function runPilotFlow(page, { mode, serverUrl }) {
  const dir = artifactDir();
  const snapshots = [];
  const diagnostics = collectDiagnostics(page, serverUrl);
  const record = (label, value) => snapshots.push({ label, value });
  try {
    const response = await page.goto(serverUrl, { waitUntil: "load" });
    assert.ok(response?.ok(), "debug verification build must load");
    const initial = await waitForPilot(page);
    record("initial", initial);
    assert.equal(initial.module_id, "FEAT-001-HARNESS");
    assert.deepEqual(initial.sim_state, { float_state: "none", water_level: 0, clay_shape: "none", step: 0 });

    await tapButton(page, mode, "cork");
    const cork = await waitForState(page, { step: 1, float_state: "floats", clay_shape: "none" });
    record("cork", cork);
    assert.ok(cork.sim_state.water_level > 0, "cork placement must move the placeholder water level");

    await tapButton(page, mode, "ball");
    const ball = await waitForState(page, { step: 2, float_state: "sinks", clay_shape: "ball" });
    record("ball", ball);

    await tapButton(page, mode, "boat");
    const boat = await waitForState(page, { step: 3, float_state: "floats", clay_shape: "boat" });
    record("boat", boat);

    await tapButton(page, mode, "reset");
    const reset = await waitForState(page, { step: 0, float_state: "none", clay_shape: "none" });
    record("reset", reset);
    assert.equal(reset.sim_state.water_level, 0);

    assertCleanDiagnostics(diagnostics);
    writeJson(path.join(dir, `pilot-${mode}-snapshots.json`), snapshots);
    writeJson(path.join(dir, `pilot-${mode}-diagnostics.json`), diagnosticsSnapshot(diagnostics));
    await page.screenshot({ path: path.join(dir, `pilot-${mode}.png`), fullPage: true });
  } catch (error) {
    writeJson(path.join(dir, `pilot-${mode}-snapshots.json`), snapshots);
    try {
      await page.screenshot({ path: path.join(dir, `pilot-${mode}-failure.png`), fullPage: true });
    } catch {
      // Preserve the original failure if the page itself is gone.
    }
    throw error;
  }
}
