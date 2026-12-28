import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatLogScanFailures, runProcess, resolveGodotBin, scanLogFile } from "../../../scripts/lib/godot-cli.mjs";
import {
  browserEnvironment,
  closeBrowser,
  cdpSession,
  launchBrowser,
  newTrackedPage,
  throttleCpu,
} from "./browser-session.mjs";
import { makeCriterion, openRun, parseRunArg } from "./evidence.mjs";
import { exportSpikeWeb } from "./godot-web-export.mjs";
import { createStaticServer } from "./static-server.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PROJECT = path.join(ROOT, "spikes", "1d", "s3-sim");

function parseResultFromLog(stdout) {
  const line = stdout.split(/\r?\n/).find((item) => item.startsWith("S3_RESULT:"));
  if (!line) throw new Error("S3 headless log did not contain S3_RESULT.");
  return JSON.parse(line.slice("S3_RESULT:".length));
}

function assertValid(label, result) {
  if (!result.invariants?.ok) throw new Error(`${label}: kernel invariants failed.`);
  if (!result.valid) throw new Error(`${label}: benchmark validity is false.`);
  for (const workload of result.workloads) {
    if (!workload.finite || workload.sampleCount <= 0) throw new Error(`${label}: invalid workload ${workload.id}.`);
    if (!(workload.statsUs?.p95 > 0) || !(workload.statsUs?.max > 0)) {
      throw new Error(`${label}: workload ${workload.id} has no above-resolution timing samples.`);
    }
  }
}

function addBudgetShares(result) {
  return {
    ...result,
    workloads: result.workloads.map((workload) => ({
      ...workload,
      p95ShareOf60FpsPct: (workload.statsUs.p95 / 16666.6667) * 100,
      p95ShareOf30FpsPct: (workload.statsUs.p95 / 33333.3333) * 100,
    })),
  };
}

async function runWebPass({ server, outDir, label, cpuRate = 1 }) {
  const session = await launchBrowser({ viewport: { width: 640, height: 360 }, dpr: 1 });
  const tracked = await newTrackedPage(session.context, server.origin);
  const { page } = tracked;
  try {
    const cdp = await cdpSession(page);
    if (cpuRate > 1) await throttleCpu(cdp, cpuRate);
    await page.goto(`${server.origin}/`, { waitUntil: "domcontentloaded", timeout: 240000 });
    await page.waitForFunction(() => window.__s3Done === true || window.__s3Result, null, { timeout: 240000 });
    const result = await page.evaluate(() => window.__s3Result);
    if (!result) throw new Error(`${label}: no S3 result exposed.`);
    assertValid(label, result);
    if (tracked.external.length > 0 || tracked.pageErrors.length > 0 || tracked.consoleErrors.length > 0) {
      throw new Error(`${label}: browser diagnostics were not clean.`);
    }
    await page.screenshot({ path: path.join(outDir, `${label}.png`) });
    return {
      label,
      cpuThrottleRate: cpuRate,
      result: addBudgetShares(result),
      externalRequests: tracked.external,
      pageErrors: tracked.pageErrors,
      consoleErrors: tracked.consoleErrors,
    };
  } finally {
    await closeBrowser(session);
  }
}

export async function runS3({ run = null } = {}) {
  const current = run ?? openRun({ spike: "S3" });
  const outDir = current.dirFor("s3");
  const logs = current.dirFor("s3/logs");
  const shots = current.dirFor("s3/screenshots");

  const selftestLog = path.join(logs, "s3-selftest.log");
  const selftestRun = await runProcess(
    resolveGodotBin(),
    ["--headless", "--path", PROJECT, "--script", "res://selftest.gd"],
    { logPath: selftestLog, echo: false },
  );
  const selftestScan = scanLogFile(selftestLog);
  if (!selftestScan.ok) throw new Error(`S3 validation selftest log scan failed: ${formatLogScanFailures(selftestScan)}`);
  const selftestLine = selftestRun.stdout.split(/\r?\n/).find((line) => line.startsWith("S3_SELFTEST:"));
  if (selftestRun.exitCode !== 0 || !selftestLine) throw new Error("S3 validation selftest did not pass.");
  const selftest = JSON.parse(selftestLine.slice("S3_SELFTEST:".length));
  if (!selftest.ok) throw new Error("S3 validation selftest rejected a zero-timing/valid pair incorrectly.");

  const headlessLog = path.join(logs, "s3-headless.log");
  const headlessRun = await runProcess(
    resolveGodotBin(),
    ["--headless", "--path", PROJECT, "--script", "res://run_headless.gd"],
    { logPath: headlessLog, echo: false },
  );
  const headlessScan = scanLogFile(headlessLog);
  if (!headlessScan.ok) throw new Error(`S3 headless log scan failed: ${formatLogScanFailures(headlessScan)}`);
  if (headlessRun.exitCode !== 0) throw new Error(`S3 headless benchmark exited ${headlessRun.exitCode}.`);
  const native = parseResultFromLog(headlessRun.stdout);
  assertValid("native-headless", native);
  const nativeWithShares = addBudgetShares(native);

  const exported = await exportSpikeWeb({
    projectDir: PROJECT,
    outDir: path.join(outDir, "build"),
    logDir: logs,
    label: "s3",
  });
  const server = await createStaticServer({ rootDir: exported.output, compress: true });
  try {
    const envSession = await launchBrowser({ viewport: { width: 640, height: 360 }, dpr: 1 });
    let environment;
    try {
      const tracked = await newTrackedPage(envSession.context, server.origin);
      await tracked.page.goto(`${server.origin}/`, { waitUntil: "domcontentloaded", timeout: 240000 });
      await tracked.page.waitForFunction(() => window.__s3Result, null, { timeout: 240000 });
      environment = await browserEnvironment(envSession, tracked.page);
      await closeBrowser(envSession);
    } catch (error) {
      await closeBrowser(envSession);
      throw error;
    }
    environment.os = current.environment().osRelease;
    const webPasses = [];
    webPasses.push(await runWebPass({ server, outDir: shots, label: "web-1x-a", cpuRate: 1 }));
    webPasses.push(await runWebPass({ server, outDir: shots, label: "web-1x-b", cpuRate: 1 }));
    webPasses.push(await runWebPass({ server, outDir: shots, label: "web-4x-cpu-proxy", cpuRate: 4 }));

    const nativeById = Object.fromEntries(nativeWithShares.workloads.map((item) => [item.id, item]));
    const firstWeb = webPasses[0].result.workloads;
    const maxP95Share60 = Math.max(
      ...webPasses.flatMap((pass) => pass.result.workloads.map((item) => item.p95ShareOf60FpsPct)),
    );
    const maxP95Share30 = Math.max(
      ...webPasses.flatMap((pass) => pass.result.workloads.map((item) => item.p95ShareOf30FpsPct)),
    );
    const maxStress = Math.max(
      0,
      ...webPasses.flatMap((pass) =>
        pass.result.workloads.filter((item) => item.id.endsWith("stress")).map((item) => item.statsUs.p95),
      ),
    );
    const crossPlatformChecksumDeltas = firstWeb.map((item) => ({
      id: item.id,
      nativeFirstBatch: nativeById[item.id]?.batchChecksums?.[0] ?? null,
      webFirstBatch: item.batchChecksums?.[0] ?? null,
      absoluteDelta:
        nativeById[item.id]?.batchChecksums?.[0] !== undefined && item.batchChecksums?.[0] !== undefined
          ? Math.abs(nativeById[item.id].batchChecksums[0] - item.batchChecksums[0])
          : null,
    }));

    const criteria = [
      makeCriterion({
        id: "S3-BENCHMARK-VALID",
        target: "deterministic kernels, above-resolution timing samples, headless and web runs complete",
        value: {
          invariantsNative: native.invariants.ok,
          invariantsWeb: webPasses.every((pass) => pass.result.invariants.ok),
          zeroTimingRejectedBySelftest: selftest.zeroRejected === true,
          positiveTimingAcceptedBySelftest: selftest.positiveAccepted === true,
          nativeBatches: native.batches,
          webBatches: webPasses[0].result.batches,
          webPasses: webPasses.length,
        },
        kind: "measured",
        status: "pass",
        samples: native.workloads.reduce((sum, item) => sum + item.sampleCount, 0) + webPasses.reduce((sum, pass) => sum + pass.result.workloads.reduce((inner, item) => inner + item.sampleCount, 0), 0),
        deviceClass: "desktop-chromium",
        reason: "Within-platform repeatability, seed sensitivity, finiteness, above-resolution p95/max samples and both execution paths passed; selftest rejected zero timing.",
        limitation: "Synthetic kernels only; no FEAT-001/FEAT-004 simulation values or science validity is represented.",
      }),
      makeCriterion({
        id: "S3-WEB-FRAME-BUDGET",
        target: "simulation share of a 16.67 ms / 33.33 ms frame budget (no approved share threshold)",
        value: {
          maxP95ShareOf60FpsPct: maxP95Share60,
          maxP95ShareOf30FpsPct: maxP95Share30,
          worstStressP95Us: maxStress,
          nativeReferenceMaxP95Us: Math.max(...nativeWithShares.workloads.map((item) => item.statsUs.p95)),
          web1xMaxP95Us: Math.max(...webPasses.filter((p) => p.cpuThrottleRate === 1).flatMap((p) => p.result.workloads.map((item) => item.statsUs.p95))),
          web4xMaxP95Us: Math.max(...webPasses.filter((p) => p.cpuThrottleRate === 4).flatMap((p) => p.result.workloads.map((item) => item.statsUs.p95))),
        },
        kind: "measured",
        status: "unknown",
        samples: webPasses.reduce((sum, pass) => sum + pass.result.workloads.reduce((inner, item) => inner + item.sampleCount, 0), 0),
        deviceClass: "desktop-chromium",
        reason: "Measured shares are reported; no share-of-frame budget has been approved, so this cannot be marked pass.",
        limitation: "No mobile hardware; 4x CPU throttle is a sensitivity proxy, not a phone; rendering and real algorithms are excluded.",
      }),
      makeCriterion({
        id: "S3-MOBILE-FRAME-COST",
        target: "simulation frame cost on mid-range mobile web",
        value: null,
        kind: "unverified",
        status: "unknown",
        samples: 0,
        deviceClass: "mobile",
        reason: "No physical Android or iOS device was available.",
      }),
    ];

    const summary = {
      spike: "S3",
      runId: current.id,
      environment,
      build: exported.build,
      godotVersion: exported.godotVersion,
      nativeHeadless: nativeWithShares,
      validationSelftest: selftest,
      webPasses,
      comparison: {
        note: "Cross-platform checksum comparison is diagnostic only; bitwise equality is not required by the protocol.",
        crossPlatformChecksumDeltas,
      },
      criteria,
      limitations: [
        "Kernels are synthetic scaling probes; not FEAT-001 anchor cases and not a physics/claim-validation test.",
        "Native headless uses the editor binary; web measurements use the release Web export.",
        "4x CPU throttle is not mobile hardware; no phone was tested.",
        "Only compute kernels are timed; rendering, audio, UI and real state allocation are excluded.",
      ],
    };
    current.writeJson("s3/s3.json", summary);
    return { dir: outDir, result: summary };
  } finally {
    await server.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const runDir = parseRunArg();
    const run = openRun({ spike: "S3", runDir });
    const { dir, result } = await runS3({ run });
    console.log(`S3 evidence written: ${path.relative(ROOT, dir)}`);
    console.log(`Criteria: ${result.criteria.map((item) => `${item.id}=${item.status}`).join(", ")}`);
  } catch (error) {
    console.error(`S3 spike failed: ${error.stack ?? error.message}`);
    process.exitCode = 1;
  }
}
