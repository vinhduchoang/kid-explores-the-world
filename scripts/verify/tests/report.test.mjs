import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  artifactRecord,
  createReport,
  emptyTests,
  finalizeReport,
  makeCheck,
  sanitizeMessage,
  validateReport,
  writeReport,
} from "../report.mjs";

const ENVIRONMENT = { node: "22.22.2", godot: "4.7.2", playwright: "1.66.1", gut: "9.7.1" };

function reportWith(checks) {
  const report = createReport({
    runId: "test-run",
    startedAt: "2026-12-25T00:00:00.000Z",
    buildId: "local-unversioned",
    environment: ENVIRONMENT,
  });
  report.checks = checks;
  return report;
}

test("a passing suite with executed tests produces exit 0 and a schema-valid report", () => {
  const report = reportWith([
    makeCheck({
      id: "l0-anchor",
      layer: "L0",
      requires_tests: true,
      tests: { executed: 2, passed: 2, failed: 0, skipped: 0 },
      test_ids: ["UT-HARNESS-SINK-001", "UT-HARNESS-SINK-002"],
      test_results: [
        { id: "UT-HARNESS-SINK-001", status: "passed" },
        { id: "UT-HARNESS-SINK-002", status: "passed" },
      ],
    }),
  ]);
  finalizeReport(report, { finishedAt: "2026-12-25T00:00:01.000Z" });
  assert.equal(report.result, "pass");
  assert.equal(report.exit_code, 0);
  assert.equal(report.duration_ms, 1000);
  assert.equal(report.summary.tests_executed, 2);
  assert.deepEqual(report.summary.zero_test_checks, []);
  assert.equal(validateReport(report).valid, true, validateReport(report).errors.join("\n"));
});

test("makeCheck derives failure status when a check omits status", () => {
  const check = makeCheck({
    id: "probe",
    layer: "harness",
    failure: { code: "TEST_FAILURE", message: "failed without explicit status" },
  });
  assert.equal(check.status, "fail");
  assert.equal(check.failure.code, "TEST_FAILURE");
});

test("a suite that executed zero tests is forced to fail", () => {
  const report = reportWith([
    makeCheck({ id: "l0-anchor", layer: "L0", requires_tests: true, tests: emptyTests() }),
  ]);
  finalizeReport(report, { finishedAt: "2026-12-25T00:00:01.000Z" });
  assert.equal(report.checks[0].status, "fail");
  assert.equal(report.checks[0].failure.code, "ZERO_TESTS");
  assert.equal(report.exit_code, 1);
  assert.deepEqual(report.summary.zero_test_checks, ["l0-anchor"]);
});

test("a failed or skipped check produces exit 1", () => {
  const failed = reportWith([
    makeCheck({
      id: "l0-anchor",
      layer: "L0",
      status: "fail",
      failure: { code: "TEST_FAILURE", message: "failed assertion" },
    }),
  ]);
  finalizeReport(failed);
  assert.equal(failed.result, "fail");
  assert.equal(failed.exit_code, 1);

  const skipped = reportWith([
    makeCheck({
      id: "l2-e2e-bridge",
      layer: "L2",
      status: "skipped",
      failure: { code: "DEPENDENCY_FAILED", message: "build-debug failed" },
    }),
  ]);
  finalizeReport(skipped);
  assert.equal(skipped.exit_code, 1);
  assert.equal(skipped.summary.checks_skipped, 1);
});

test("a missing toolchain or internal error maps to exit 2", () => {
  const report = reportWith([
    makeCheck({
      id: "toolchain",
      layer: "infra",
      status: "fail",
      failure: { code: "TOOLCHAIN_MISSING", message: "Godot not found" },
    }),
  ]);
  finalizeReport(report);
  assert.equal(report.result, "error");
  assert.equal(report.exit_code, 2);
});

test("report writes atomically and artifacts must stay inside the run directory", () => {
  const runDir = fs.mkdtempSync(path.join(os.tmpdir(), "s0b-report-"));
  fs.writeFileSync(path.join(runDir, "gut.log"), "ok\n");
  const record = artifactRecord(runDir, path.join(runDir, "gut.log"), "log");
  assert.equal(record.path, "gut.log");
  assert.equal(record.bytes, 3);
  assert.match(record.sha256, /^[a-f0-9]{64}$/);
  assert.throws(
    () => artifactRecord(runDir, path.join(runDir, "..", "outside.log"), "log"),
    /outside/i,
  );

  const report = reportWith([
    makeCheck({
      id: "harness-self-tests",
      layer: "harness",
      tests: { executed: 1, passed: 1, failed: 0, skipped: 0 },
    }),
  ]);
  finalizeReport(report);
  const target = writeReport(runDir, report);
  assert.equal(JSON.parse(fs.readFileSync(target, "utf8")).kind, "verify-report");
  assert.equal(fs.existsSync(path.join(runDir, "report.json.tmp")), false);
});

test("sanitizeMessage removes repository and user-home absolute paths", () => {
  const root = path.resolve(os.tmpdir(), "project-root");
  const text = `${root}\\logs\\a.log and ${os.homedir()}/secret`;
  const sanitized = sanitizeMessage(text, root);
  assert.equal(sanitized.includes(root), false);
  assert.equal(sanitized.includes(os.homedir()), false);
  const windowsPath = ["C:", "Users", "alice", "godot.exe"].join("/");
  const backslashPath = ["D:", "Users", "bob", "file.txt"].join("\\");
  const windows = sanitizeMessage(`missing ${windowsPath} and ${backslashPath}`, root);
  assert.equal(windows.includes("alice"), false);
  assert.equal(windows.includes("bob"), false);
  assert.match(windows, /~\/godot\.exe/);
  const generic = sanitizeMessage("GODOT_BIN missing at D:/Tools/godot.exe", root);
  assert.equal(generic.includes("D:/Tools"), false);
  assert.match(generic, /<abs>/);
});
