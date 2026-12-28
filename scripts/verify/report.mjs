import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const SCHEMA_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "docs",
  "testing",
  "verify-report.schema.json",
);

const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(JSON.parse(fs.readFileSync(SCHEMA_PATH, "utf8")));

const FATAL_CODES = new Set([
  "TOOLCHAIN_MISSING",
  "TOOLCHAIN_VERSION_MISMATCH",
  "INTERNAL_ERROR",
]);

export function noFlake() {
  return { retries: 0, retried: false, status: "none" };
}

export function emptyTests() {
  return { executed: 0, passed: 0, failed: 0, skipped: 0 };
}

export function createReport({ runId, startedAt, buildId, environment }) {
  return {
    schema_version: 1,
    kind: "verify-report",
    run_id: runId,
    started_at: startedAt,
    finished_at: startedAt,
    duration_ms: 0,
    result: "fail",
    exit_code: 1,
    seed: 0,
    build_id: buildId,
    environment,
    flake: noFlake(),
    checks: [],
    summary: {
      checks_total: 0,
      checks_passed: 0,
      checks_failed: 0,
      checks_skipped: 0,
      tests_executed: 0,
      tests_passed: 0,
      tests_failed: 0,
      zero_test_checks: [],
      verified_acceptance_criteria: [],
    },
    traceability_artifact: null,
  };
}

export function makeCheck({
  id,
  layer,
  requires_tests = false,
  test_ids = [],
  test_results = [],
  tests = emptyTests(),
  status = null,
  failure = null,
  artifacts = [],
  log_scan = null,
  duration_ms = 0,
}) {
  return {
    id,
    layer,
    status: status ?? (failure ? "fail" : "pass"),
    duration_ms,
    requires_tests,
    test_ids,
    test_results,
    tests,
    failure,
    artifacts,
    log_scan,
    flake: noFlake(),
  };
}

export function sanitizeMessage(text, rootDir = process.cwd()) {
  let value = String(text ?? "");
  const root = path.resolve(rootDir);
  const variants = new Set([root, root.replaceAll("\\", "/"), root.replaceAll("/", "\\")]);
  for (const variant of variants) {
    if (variant) value = value.split(variant).join("<repo>");
  }
  for (const home of new Set([os.homedir(), process.env.USERPROFILE, process.env.HOME])) {
    if (home) value = value.split(home).join("~");
  }
  return value
    .replace(/[A-Za-z]:[\\/]Users[\\/][^\\/\r\n]+/g, "~")
    .replace(/[A-Za-z]:[\\/][^\s"'<>]+/g, "<abs>")
    .replace(/\\\\[^\s"'<>]+/g, "<unc>")
    .trim();
}

export function artifactRecord(runDir, absPath, kind) {
  const relative = path.relative(runDir, absPath);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Artifact is outside the run directory: ${kind}`);
  }
  if (!fs.existsSync(absPath)) {
    throw new Error(`Artifact does not exist: ${kind}`);
  }
  const data = fs.readFileSync(absPath);
  return {
    kind,
    path: relative.split(path.sep).join("/"),
    bytes: data.length,
    sha256: crypto.createHash("sha256").update(data).digest("hex"),
  };
}

export function collectArtifacts(runDir, files) {
  return files
    .filter(({ path: filePath }) => fs.existsSync(filePath))
    .map(({ path: filePath, kind }) => artifactRecord(runDir, filePath, kind));
}

export function validateReport(report) {
  const valid = validate(report);
  const errors = (validate.errors ?? []).map(
    (error) => `${error.instancePath || "/"} ${error.message ?? "is invalid"}`,
  );
  return { valid: Boolean(valid), errors };
}

export function finalizeReport(report, { finishedAt = new Date().toISOString() } = {}) {
  const zeroTestChecks = [];
  for (const check of report.checks) {
    if (check.status === "pass" && check.requires_tests && check.tests.executed === 0) {
      check.status = "fail";
      check.failure = {
        code: "ZERO_TESTS",
        message: "Zero executed tests is a failure, not a pass.",
      };
      zeroTestChecks.push(check.id);
    }
  }

  const checks = report.checks;
  const fatal = checks.some(
    (check) => check.status === "fail" && check.failure && FATAL_CODES.has(check.failure.code),
  );
  const failed = checks.filter((check) => check.status === "fail").length;
  const skipped = checks.filter((check) => check.status === "skipped").length;
  const passed = checks.filter((check) => check.status === "pass").length;

  let result = "pass";
  let exitCode = 0;
  if (fatal) {
    result = "error";
    exitCode = 2;
  } else if (failed > 0 || skipped > 0) {
    result = "fail";
    exitCode = 1;
  }

  report.finished_at = finishedAt;
  const startedMs = Date.parse(report.started_at);
  const finishedMs = Date.parse(finishedAt);
  report.duration_ms = Number.isFinite(startedMs) && Number.isFinite(finishedMs)
    ? Math.max(0, finishedMs - startedMs)
    : 0;
  report.result = result;
  report.exit_code = exitCode;
  report.summary = {
    checks_total: checks.length,
    checks_passed: passed,
    checks_failed: failed,
    checks_skipped: skipped,
    tests_executed: checks.reduce((sum, check) => sum + check.tests.executed, 0),
    tests_passed: checks.reduce((sum, check) => sum + check.tests.passed, 0),
    tests_failed: checks.reduce((sum, check) => sum + check.tests.failed, 0),
    zero_test_checks: zeroTestChecks,
    verified_acceptance_criteria: [],
  };
  return report;
}

export function writeReport(runDir, report) {
  const validation = validateReport(report);
  if (!validation.valid) {
    throw new Error(`report contract invalid: ${validation.errors.join("; ")}`);
  }
  const target = path.join(runDir, "report.json");
  const temp = path.join(runDir, "report.json.tmp");
  fs.writeFileSync(temp, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  fs.renameSync(temp, target);
  return target;
}

export function exitCodeForReport(report) {
  return report.exit_code;
}
