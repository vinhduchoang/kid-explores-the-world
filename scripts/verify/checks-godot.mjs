import fs from "node:fs";
import path from "node:path";
import { resolveGodotBin, runProcess } from "../lib/godot-cli.mjs";
import { exportWeb } from "../export-web.mjs";
import { scanLogFile } from "./log-scanner.mjs";
import { countsFromResults, parseJunitCases } from "./test-results.mjs";

const L0_IDS = [
  "UT-HARNESS-SINK-001",
  "UT-HARNESS-SINK-002",
  "UT-HARNESS-SINK-003",
  "UT-HARNESS-SINK-004",
  "UT-HARNESS-BRIDGE-001",
];

function unique(values) {
  return [...new Set(values)];
}

function l0Failure({ scan, junitExists, cases, counts, exitCode, ids }) {
  if (!scan.ok) return { code: "LOG_SCAN_BLOCKED", message: "GUT log contains blocking diagnostics" };
  if (!junitExists) return { code: "MISSING_ARTIFACT", message: `GUT did not write JUnit XML (exit ${exitCode})` };
  if (cases.length === 0) return { code: "ZERO_TESTS", message: "GUT suite executed zero tests" };
  const missing = L0_IDS.filter((id) => !ids.includes(id));
  if (missing.length > 0) return { code: "MISSING_TEST_ID", message: `Missing expected tests: ${missing.join(", ")}` };
  const unexpected = ids.filter((id) => !L0_IDS.includes(id));
  const duplicated = L0_IDS.filter((id) => ids.filter((value) => value === id).length > 1);
  if (unexpected.length > 0 || duplicated.length > 0 || ids.includes(null)) {
    return { code: "UNEXPECTED_TEST_ID", message: "GUT reported unknown or duplicate test IDs" };
  }
  if (counts.failed > 0) return { code: "TEST_FAILURE", message: `${counts.failed} GUT test(s) failed` };
  if (counts.skipped > 0) {
    return { code: "TEST_FAILURE", message: `${counts.skipped} GUT test(s) skipped or pending` };
  }
  if (exitCode !== 0) return { code: "PROCESS_EXIT_NONZERO", message: `GUT exited ${exitCode}` };
  if (counts.executed === 0) return { code: "ZERO_TESTS", message: "GUT executed zero non-skipped tests" };
  return null;
}

export async function runL0Anchor(ctx) {
  const dir = ctx.checkDir("l0-anchor");
  const logPath = path.join(dir, "gut.log");
  const junitPath = path.join(dir, "gut.junit.xml");
  fs.rmSync(junitPath, { force: true });
  const relativeJunit = path.relative(ctx.root, junitPath).split(path.sep).join("/");
  const args = [
    "--headless",
    "--path",
    ctx.root,
    "-s",
    "addons/gut/gut_cmdln.gd",
    "-gdir=res://verification/gut",
    "-ginclude_subdirs",
    "-gexit",
    `-gjunit_xml_file=res://${relativeJunit}`,
  ];
  const result = await runProcess(resolveGodotBin(ctx.env), args, { logPath, echo: false });
  const scan = scanLogFile(logPath);
  const scanPath = ctx.writeJson(path.join(dir, "gut-scan.json"), scan);
  const junitExists = fs.existsSync(junitPath);
  const cases = junitExists ? parseJunitCases(fs.readFileSync(junitPath, "utf8")) : [];
  const testResults = cases.filter((entry) => entry.id).map((entry) => ({ id: entry.id, status: entry.status }));
  const ids = cases.map((entry) => entry.id);
  const counts = countsFromResults(cases);
  const fail = l0Failure({ scan, junitExists, cases, counts, exitCode: result.exitCode, ids });
  return {
    status: fail ? "fail" : "pass",
    failure: fail,
    test_ids: unique(testResults.map((entry) => entry.id)),
    test_results: testResults,
    tests: counts,
    artifacts: ctx.artifacts([
      { path: logPath, kind: "log" },
      ...(junitExists ? [{ path: junitPath, kind: "junit" }] : []),
      { path: scanPath, kind: "scan" },
    ]),
    log_scan: ctx.logScanSummary(scan),
  };
}

export async function runExportCheck(ctx, { id, preset, mode }) {
  const dir = ctx.checkDir(id);
  const logPath = path.join(dir, "export.log");
  const buildDir = path.join(ctx.runDir, "build", mode);
  let exported = null;
  let thrown = null;
  try {
    exported = await exportWeb({
      preset,
      mode,
      buildDir,
      logPath,
      echo: false,
      root: ctx.root,
      env: ctx.env,
    });
  } catch (error) {
    thrown = error;
  }
  const scan = fs.existsSync(logPath) ? scanLogFile(logPath) : null;
  const scanPath = scan ? ctx.writeJson(path.join(dir, "export-scan.json"), scan) : null;
  let fail = null;
  if (thrown && !scan) {
    fail = {
      code: "PROCESS_EXIT_NONZERO",
      message: String(thrown?.message ?? "export failed").split(/\r?\n/)[0],
    };
  } else if (scan && !scan.ok) {
    fail = { code: "LOG_SCAN_BLOCKED", message: "Export log contains blocking diagnostics" };
  } else if (!exported) {
    const message = String(thrown?.message ?? "export failed");
    fail = {
      code: /incomplete|missing:/i.test(message) ? "MISSING_ARTIFACT" : "PROCESS_EXIT_NONZERO",
      message: message.split(/\r?\n/)[0],
    };
  }
  const artifacts = [];
  if (scan) artifacts.push({ path: logPath, kind: "log" }, { path: scanPath, kind: "scan" });
  if (exported) {
    const files = fs.readdirSync(buildDir).sort().map((name) => {
      const stat = fs.statSync(path.join(buildDir, name));
      return { name, bytes: stat.size };
    });
    const manifestPath = ctx.writeJson(path.join(dir, "export-manifest.json"), { preset, mode, files });
    artifacts.push({ path: manifestPath, kind: "export" });
  }
  return {
    status: fail ? "fail" : "pass",
    failure: fail,
    artifacts: ctx.artifacts(artifacts),
    log_scan: scan ? ctx.logScanSummary(scan) : null,
  };
}
