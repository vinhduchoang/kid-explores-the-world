import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { localOnly } from "./evidence.mjs";

export const BROWSER_ARGS = [
  "--disable-background-networking",
  "--disable-component-update",
  "--disable-default-apps",
  "--disable-sync",
  "--no-first-run",
  "--autoplay-policy=document-user-activation-required",
];

export async function launchBrowser({ profileDir = null, viewport = { width: 1280, height: 720 }, dpr = 1, touch = false } = {}) {
  const contextOptions = {
    headless: false,
    viewport,
    deviceScaleFactor: dpr,
    hasTouch: touch,
    isMobile: false,
    ignoreHTTPSErrors: false,
    args: BROWSER_ARGS,
  };
  if (profileDir) {
    fs.mkdirSync(profileDir, { recursive: true });
    const context = await chromium.launchPersistentContext(profileDir, contextOptions);
    return { context, browser: context.browser?.() ?? null, profileDir, persistent: true };
  }
  const browser = await chromium.launch({ headless: false, args: BROWSER_ARGS });
  const context = await browser.newContext(contextOptions);
  return { browser, context, profileDir: null, persistent: false };
}

export async function closeBrowser(session) {
  if (session.persistent) await session.context.close();
  else {
    await session.context.close();
    await session.browser?.close();
  }
}

export async function newTrackedPage(context, origin) {
  const page = await context.newPage();
  const requests = [];
  const external = [];
  const failed = [];
  const consoleErrors = [];
  const pageErrors = [];
  page.on("request", (request) => {
    const item = { url: request.url(), method: request.method(), resourceType: request.resourceType() };
    requests.push(item);
    if (!localOnly(request.url(), origin)) external.push(item);
  });
  page.on("requestfailed", (request) => {
    failed.push({ url: request.url(), error: request.failure()?.errorText ?? "unknown" });
  });
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(String(error)));
  return { page, requests, external, failed, consoleErrors, pageErrors };
}

export async function browserEnvironment(session, page) {
  const version = session.browser?.version?.() ?? null;
  const ua = await page.evaluate(() => navigator.userAgent).catch(() => null);
  const gpu = await page
    .evaluate(() => {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) return { webgl: false };
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      return {
        webgl: true,
        vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : "unavailable",
        renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unavailable",
      };
    })
    .catch(() => ({ webgl: false, error: "evaluation failed" }));
  const refresh = await page
    .evaluate(
      () =>
        new Promise((resolve) => {
          const times = [];
          const tick = (t) => {
            times.push(t);
            if (times.length >= 30) {
              const deltas = times.slice(1).map((v, i) => v - times[i]).sort((a, b) => a - b);
              resolve(deltas[Math.floor(deltas.length / 2)] || null);
            } else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    )
    .catch(() => null);
  return {
    chromiumVersion: version,
    userAgent: ua,
    webgl: gpu,
    observedRafHz: refresh ? Math.round(1000 / refresh) : null,
    displayMode: "headed",
    flags: BROWSER_ARGS,
  };
}

export async function cdpSession(page) {
  const browserContext = page.context();
  return browserContext.newCDPSession(page);
}

export async function throttleNetwork(cdp, { offline = false, latency = 170, downloadBytesPerSec = 1125000, uploadBytesPerSec = 187500 } = {}) {
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", {
    offline,
    latency,
    downloadThroughput: downloadBytesPerSec,
    uploadThroughput: uploadBytesPerSec,
    connectionType: "cellular4g",
  });
}

export async function throttleCpu(cdp, rate = 4) {
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
}

export function processTreeWorkingSet(profileDir) {
  if (process.platform !== "win32" || !profileDir) return { available: false, reason: "requires Windows and a dedicated profile" };
  const needle = path.resolve(profileDir).replaceAll("'", "''");
  const script = [
    "$ErrorActionPreference='Stop'",
    `$needle='${needle}'`,
    "$procs = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($needle) }",
    "if (-not $procs) { '{\"bytes\":0,\"processes\":0}'; exit 0 }",
    "$ids = @($procs | ForEach-Object { $_.ProcessId })",
    "$sum = (Get-Process -Id $ids -ErrorAction SilentlyContinue | Measure-Object WorkingSet64 -Sum).Sum",
    "if ($null -eq $sum) { $sum = 0 }",
    "Write-Output ('{\"bytes\":' + [int64]$sum + ',\"processes\":' + $ids.Count + '}')",
  ].join("; ");
  const result = spawnSync("powershell.exe", ["-NoProfile", "-Command", script], { encoding: "utf8", windowsHide: true });
  if (result.status !== 0) return { available: false, reason: result.stderr.trim() || "process query failed" };
  try {
    const parsed = JSON.parse(result.stdout.trim().split(/\r?\n/).pop());
    return { available: true, ...parsed };
  } catch {
    return { available: false, reason: "could not parse process memory result" };
  }
}

export async function isVisible(page) {
  return page.evaluate(() => document.visibilityState === "visible" && document.hasFocus());
}

export async function waitForPageReady(page, timeout = 120000) {
  await page.waitForFunction(() => Boolean(window.__s2State?.start_screen_ready || window.__s3Result || window.__s4State?.ready), null, {
    timeout,
  });
}
