import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT_DIR, ensureDir, markGodotIgnored, writeJsonFile } from "../../../scripts/lib/godot-cli.mjs";
import { closeBrowser, launchBrowser, newTrackedPage } from "./browser-session.mjs";
import { hashTree } from "./evidence.mjs";
import { createStaticServer } from "./static-server.mjs";

export const RELEASE_MARKERS = [
  "spikes/",
  "spikes\\",
  "spike:1d",
  "s2-web",
  "s3-sim",
  "s4-pwa",
  "__s2Probe",
  "__s2State",
  "__s2Update",
  "__s2SampleFps",
  "__s2AudioStates",
  "__s3Done",
  "__s3Result",
  "__s4Bridge",
  "__s4Backend",
  "__s4Events",
  "__s4State",
  "__s4Pwa",
  "__s4Update",
  "__s4Persist",
  "s1d-s4",
  "s4-save-v1",
  "S1D S2",
  "S1D S3",
  "S1D S4",
];

export function scanReleaseFiles(buildDir, markers = RELEASE_MARKERS) {
  const root = path.resolve(buildDir);
  const matches = [];
  let files = 0;
  let bytes = 0;
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, name);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        walk(full);
      } else if (stat.isFile()) {
        files += 1;
        bytes += stat.size;
        const buffer = fs.readFileSync(full);
        for (const marker of markers) {
          if (buffer.includes(Buffer.from(marker, "utf8"))) {
            matches.push({ file: path.relative(root, full).replaceAll("\\", "/"), marker });
          }
        }
      }
    }
  };
  walk(root);
  return { root, files, bytes, matches };
}

export async function checkReleaseIsolation({ buildDir = path.join(ROOT_DIR, "build", "web") } = {}) {
  if (!fs.existsSync(path.join(buildDir, "index.html"))) {
    throw new Error(`Root release build not found at ${buildDir}. Run npm run export:web first.`);
  }
  const scan = scanReleaseFiles(buildDir);
  const buildHash = hashTree(buildDir);
  const server = await createStaticServer({ rootDir: buildDir, compress: true });
  let browser;
  try {
    browser = await launchBrowser({ viewport: { width: 1280, height: 720 }, dpr: 1 });
    const tracked = await newTrackedPage(browser.context, server.origin);
    await tracked.page.goto(`${server.origin}/`, { waitUntil: "domcontentloaded", timeout: 240000 });
    await tracked.page.waitForSelector("canvas", { timeout: 120000 });
    await tracked.page.waitForTimeout(3000);
    const globals = await tracked.page.evaluate(() => ({
      s2Probe: typeof window.__s2Probe,
      s2State: typeof window.__s2State,
      s2Update: typeof window.__s2Update,
      s2SampleFps: typeof window.__s2SampleFps,
      s2AudioStates: typeof window.__s2AudioStates,
      s3Done: typeof window.__s3Done,
      s3Result: typeof window.__s3Result,
      s4Bridge: typeof window.__s4Bridge,
      s4Backend: typeof window.__s4Backend,
      s4Events: typeof window.__s4Events,
      s4State: typeof window.__s4State,
      s4Pwa: typeof window.__s4Pwa,
      s4Update: typeof window.__s4Update,
      s4Persist: typeof window.__s4Persist,
      lanternVerify: typeof window.__lanternVerify,
      hasCanvas: Boolean(document.querySelector("canvas")),
      title: document.title,
    }));
    const serviceWorker = await tracked.page.evaluate(async () => ({
      controller: Boolean(navigator.serviceWorker?.controller),
      cacheKeys: "caches" in window ? await caches.keys() : [],
    }));
    const bridgeGlobalsAbsent = Object.entries(globals)
      .filter(([key]) => key !== "hasCanvas" && key !== "title")
      .every(([, value]) => value === "undefined");
    const workerAbsent = !serviceWorker.controller && serviceWorker.cacheKeys.length === 0;
    return {
      ok:
        scan.matches.length === 0 &&
        bridgeGlobalsAbsent &&
        workerAbsent &&
        tracked.external.length === 0 &&
        tracked.pageErrors.length === 0 &&
        tracked.consoleErrors.length === 0,
      build: { digest: buildHash.digest, files: buildHash.files, bytes: scan.bytes },
      scan: { files: scan.files, bytes: scan.bytes, matches: scan.matches },
      browser: {
        origin: server.origin,
        globals,
        bridgeGlobalsAbsent,
        serviceWorker,
        workerAbsent,
        externalRequests: tracked.external,
        pageErrors: tracked.pageErrors,
        consoleErrors: tracked.consoleErrors,
      },
    };
  } finally {
    if (browser) await closeBrowser(browser);
    await server.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const report = await checkReleaseIsolation();
    for (const dir of [path.join(ROOT_DIR, "artifacts"), path.join(ROOT_DIR, "artifacts", "spikes"), path.join(ROOT_DIR, "artifacts", "spikes", "1d")]) {
      ensureDir(dir);
      markGodotIgnored(dir);
    }
    const target = path.join(ROOT_DIR, "artifacts", "spikes", "1d", "release-isolation.json");
    writeJsonFile(target, { checkedAt: new Date().toISOString(), ...report });
    console.log(`Root release isolation: ${report.ok ? "PASS" : "FAIL"}`);
    console.log(`Build digest: ${report.build.digest}; scanned ${report.scan.files} files (${report.scan.bytes} bytes); spike matches: ${report.scan.matches.length}`);
    console.log(`Spike globals absent: ${report.browser.bridgeGlobalsAbsent}; service worker/cache absent: ${report.browser.workerAbsent}; external requests: ${report.browser.externalRequests.length}`);
    process.exitCode = report.ok ? 0 : 1;
  } catch (error) {
    console.error(`Release isolation check failed: ${error.stack ?? error.message}`);
    process.exitCode = 1;
  }
}
