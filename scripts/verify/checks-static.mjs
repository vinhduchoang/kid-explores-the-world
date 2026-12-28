import fs from "node:fs";
import path from "node:path";
import {
  GODOT_VERSION_PREFIX,
  resolveGodotBin,
  runProcess,
} from "../lib/godot-cli.mjs";
import { scanLogFile } from "./log-scanner.mjs";
import { lintSpecs } from "./spec-linter.mjs";
import { validateAnchorFixture } from "./content-validator.mjs";
import { buildTraceability } from "./traceability.mjs";

const EXPECTED_HARNESS_TESTS = 41;

function failure(code, message, details = undefined) {
  return details?.length ? { code, message, details } : { code, message };
}

function writeScan(ctx, dir, name, scan) {
  return ctx.writeJson(path.join(dir, name), scan);
}

export async function runToolchain(ctx) {
  const dir = ctx.checkDir("toolchain");
  const logPath = path.join(dir, "godot-version.log");
  const problems = [];
  if (Number(process.versions.node.split(".")[0]) < 22) problems.push(`Node >=22 required; got ${process.versions.node}`);
  const playwrightCli = path.join(ctx.root, "node_modules", "@playwright", "test", "cli.js");
  if (!fs.existsSync(playwrightCli)) problems.push("Playwright CLI is not installed");

  let exitCode = null;
  let versionLine = null;
  try {
    const result = await runProcess(resolveGodotBin(ctx.env), ["--version"], { logPath, echo: false });
    exitCode = result.exitCode;
    versionLine = `${result.stdout}\n${result.stderr}`.split(/\r?\n/).map((line) => line.trim()).find(Boolean) ?? null;
  } catch (error) {
    problems.push(error.message);
  }
  const scan = fs.existsSync(logPath) ? scanLogFile(logPath) : null;
  if (exitCode !== null && exitCode !== 0) problems.push(`Godot --version exited ${exitCode}`);
  if (!versionLine && exitCode === 0) problems.push("Godot --version printed no version line");
  if (scan && !scan.ok) problems.push("Godot version log contains blocking diagnostics");
  if (versionLine && !versionLine.startsWith(GODOT_VERSION_PREFIX)) {
    return {
      status: "fail",
      failure: failure("TOOLCHAIN_VERSION_MISMATCH", `Expected Godot ${GODOT_VERSION_PREFIX}, got ${versionLine}`),
      artifacts: ctx.artifacts([{ path: logPath, kind: "log" }]),
      log_scan: scan ? ctx.logScanSummary(scan) : null,
    };
  }
  if (versionLine) ctx.environment.godot = versionLine;
  if (problems.length > 0) {
    return {
      status: "fail",
      failure: failure("TOOLCHAIN_MISSING", problems[0], problems),
      artifacts: ctx.artifacts([{ path: logPath, kind: "log" }]),
      log_scan: scan ? ctx.logScanSummary(scan) : null,
    };
  }
  return {
    status: "pass",
    artifacts: ctx.artifacts([{ path: logPath, kind: "log" }]),
    log_scan: scan ? ctx.logScanSummary(scan) : null,
  };
}

export async function runHarnessSelfTests(ctx) {
  const dir = ctx.checkDir("harness-self-tests");
  const logPath = path.join(dir, "node-test.tap");
  const result = await runProcess(
    process.execPath,
    ["--test-reporter=tap", "--test", "scripts/verify/tests/*.test.mjs"],
    { logPath, echo: false, cwd: ctx.root },
  );
  const text = fs.readFileSync(logPath, "utf8");
  const number = (label) => Number(text.match(new RegExp(`^# ${label} (\\d+)$`, "m"))?.[1] ?? 0);
  const total = number("tests");
  const passed = number("pass");
  const failed = number("fail");
  const skipped = number("skipped");
  const tests = { executed: passed + failed, passed, failed, skipped };
  let fail = null;
  if (result.exitCode !== 0 || failed > 0) fail = failure("TEST_FAILURE", `Harness tests: ${failed} failed`);
  else if (skipped > 0) fail = failure("TEST_FAILURE", `Harness tests: ${skipped} skipped or pending`);
  else if (total === 0 || tests.executed === 0) fail = failure("ZERO_TESTS", "Harness self-tests executed zero tests");
  else if (total !== EXPECTED_HARNESS_TESTS) {
    fail = failure("TEST_FAILURE", `Expected ${EXPECTED_HARNESS_TESTS} harness tests; got ${total}`);
  }
  return {
    status: fail ? "fail" : "pass",
    failure: fail,
    tests,
    artifacts: ctx.artifacts([{ path: logPath, kind: "tap" }]),
  };
}

export async function runGodotImport(ctx) {
  const dir = ctx.checkDir("godot-import");
  const logPath = path.join(dir, "import.log");
  const result = await runProcess(resolveGodotBin(ctx.env), ["--headless", "--path", ctx.root, "--import"], {
    logPath,
    echo: false,
  });
  const scan = scanLogFile(logPath);
  const scanPath = writeScan(ctx, dir, "import-scan.json", scan);
  let fail = null;
  if (!scan.ok) fail = failure("LOG_SCAN_BLOCKED", "Import log contains blocking diagnostics");
  else if (result.exitCode !== 0) fail = failure("PROCESS_EXIT_NONZERO", `Headless import exited ${result.exitCode}`);
  return {
    status: fail ? "fail" : "pass",
    failure: fail,
    artifacts: ctx.artifacts([{ path: logPath, kind: "log" }, { path: scanPath, kind: "scan" }]),
    log_scan: ctx.logScanSummary(scan),
  };
}

export function runSpecLint(ctx) {
  const dir = ctx.checkDir("spec-lint");
  const result = lintSpecs({ root: ctx.root });
  const reportPath = ctx.writeJson(path.join(dir, "spec-lint.json"), {
    ok: result.ok,
    stats: result.stats,
    issues: result.issues,
  });
  const executed = result.ok && result.stats.documents > 0;
  const status = executed ? "passed" : "failed";
  const fail = executed
    ? null
    : failure(
        "SPEC_LINT_FAILED",
        result.stats.documents === 0 ? "Spec linter found zero documents" : "Spec linter reported issues",
        result.issues.slice(0, 5).map((issue) => `${issue.file}: ${issue.code}: ${issue.message}`),
      );
  const id = "LINT-HARNESS-SPEC-001";
  return {
    status: executed ? "pass" : "fail",
    failure: fail,
    test_ids: [id],
    test_results: [{ id, status }],
    tests: { executed: 1, passed: executed ? 1 : 0, failed: executed ? 0 : 1, skipped: 0 },
    artifacts: ctx.artifacts([{ path: reportPath, kind: "json" }]),
  };
}

export function runContentValidator(ctx) {
  const dir = ctx.checkDir("content-validator");
  const result = validateAnchorFixture({ root: ctx.root });
  const reportPath = ctx.writeJson(path.join(dir, "content-validator.json"), result);
  const executed = result.ok && result.stats.cases > 0;
  const status = executed ? "passed" : "failed";
  const fail = executed
    ? null
    : failure(
        "CONTENT_INVALID",
        result.stats.cases === 0 ? "No anchor cases validated" : "Anchor fixture validation failed",
        result.issues.slice(0, 5).map((issue) => `${issue.code}: ${issue.message}`),
      );
  const id = "LINT-HARNESS-CONTENT-001";
  return {
    status: executed ? "pass" : "fail",
    failure: fail,
    test_ids: [id],
    test_results: [{ id, status }],
    tests: { executed: 1, passed: executed ? 1 : 0, failed: executed ? 0 : 1, skipped: 0 },
    artifacts: ctx.artifacts([{ path: reportPath, kind: "json" }]),
  };
}

export async function runLogScanProof(ctx) {
  const dir = ctx.checkDir("log-scan-proof");
  const logPath = path.join(dir, "godot.log");
  const result = await runProcess(
    resolveGodotBin(ctx.env),
    ["--headless", "--path", ctx.root, "-s", "res://verification/log-fixtures/emit_script_error.gd"],
    { logPath, echo: false },
  );
  const scan = scanLogFile(logPath);
  const scanPath = writeScan(ctx, dir, "log-scan.json", scan);
  const detectedScriptError = scan.blocking.some(
    (entry) => entry.rule === "script_error" && /SCRIPT ERROR/.test(entry.text),
  );
  const detectedPushError = scan.blocking.some(
    (entry) => entry.rule === "engine_diagnostic" && entry.text.includes("S0B_LIVE_LOG_PROOF"),
  );
  let fail = null;
  if (result.exitCode !== 0) fail = failure("PROCESS_EXIT_NONZERO", `Log-proof fixture exited ${result.exitCode}, not 0`);
  else if (!detectedScriptError || !detectedPushError) {
    fail = failure("TEST_FAILURE", "Scanner did not detect both injected diagnostics with exit code 0");
  }
  const proofPath = ctx.writeJson(path.join(dir, "log-scan-proof.json"), {
    exit_code: result.exitCode,
    expected: "exit 0 with blocking push_error and SCRIPT ERROR entries",
    detected_push_error: detectedPushError,
    detected_script_error: detectedScriptError,
    blocking: scan.blocking,
  });
  const id = "UT-HARNESS-LOG-001";
  const executed = !fail;
  return {
    status: fail ? "fail" : "pass",
    failure: fail,
    test_ids: [id],
    test_results: [{ id, status: fail ? "failed" : "passed" }],
    tests: { executed: 1, passed: executed ? 1 : 0, failed: executed ? 0 : 1, skipped: 0 },
    artifacts: ctx.artifacts([
      { path: logPath, kind: "log" },
      { path: scanPath, kind: "scan" },
      { path: proofPath, kind: "json" },
    ]),
    log_scan: null,
  };
}

export function runTraceability(ctx, testResults) {
  const result = buildTraceability({ root: ctx.root, testResults });
  const artifactPath = ctx.writeJson(path.join(ctx.runDir, "traceability.json"), result.artifact);
  return {
    status: result.ok ? "pass" : "fail",
    failure: result.ok
      ? null
      : failure("TRACEABILITY_FAILED", "Traceability issues found", result.issues.slice(0, 5).map((i) => `${i.code}: ${i.message}`)),
    artifacts: ctx.artifacts([{ path: artifactPath, kind: "json" }]),
    traceability_artifact: "traceability.json",
  };
}
