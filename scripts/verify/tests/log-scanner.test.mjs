import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  GODOT_ALLOWLIST,
  scanGodotLog,
  scanLogFile,
} from "../log-scanner.mjs";

test("catches SCRIPT ERROR and push_error lines even without an ERROR prefix", () => {
  const scan = scanGodotLog(
    [
      "Godot Engine v4.7.2",
      "SCRIPT ERROR: Deliberate harness error at: push_error (res://fixture.gd:5)",
      "USER ERROR: push_error marker",
    ].join("\n"),
  );
  assert.equal(scan.ok, false);
  assert.deepEqual(
    scan.blocking.map((entry) => entry.rule),
    ["script_error", "user_error"],
  );
});

test("catches engine diagnostics, parse failures, and script-load failures", () => {
  const scan = scanGodotLog(
    [
      "ERROR: Condition failed",
      "WARNING: Something unexpected",
      "Parse Error: expected token",
      "Failed to load script res://missing.gd",
      "Failed loading resource: res://missing.tscn",
    ].join("\n"),
  );
  assert.equal(scan.blocking.length, 5);
});

test("blocks zero lines when no diagnostic pattern is present", () => {
  assert.equal(scanGodotLog("Godot Engine v4.7.2\nAll tests passed").ok, true);
});

test("strips ANSI color codes before matching diagnostics", () => {
  const scan = scanGodotLog("\u001b[31mSCRIPT ERROR: colored failure\u001b[0m\n");
  assert.equal(scan.ok, false);
  assert.equal(scan.blocking[0].rule, "script_error");
  assert.equal(scan.blocking[0].text, "SCRIPT ERROR: colored failure");
});

test("allows only exact documented benign lines", () => {
  const benign = GODOT_ALLOWLIST[0].text;
  const exact = scanGodotLog(benign);
  assert.equal(exact.ok, true);
  assert.equal(exact.allowed.length, 1);
  assert.match(exact.allowed[0].reason, /GUT 9\.7\.1/);

  const suffixChanged = scanGodotLog(`${benign} (extra suffix)`);
  assert.equal(suffixChanged.ok, false);
  assert.equal(suffixChanged.blocking.length, 1);

  const copiedWithoutReason = scanGodotLog(benign, [benign]);
  assert.equal(copiedWithoutReason.ok, true);
  assert.equal(copiedWithoutReason.allowed[0].reason, "caller-supplied allowlist");
});

test("missing log file is a blocking finding", () => {
  const scan = scanLogFile(path.join(os.tmpdir(), "s0b-does-not-exist.log"));
  assert.equal(scan.ok, false);
  assert.equal(scan.blocking[0].rule, "missing_log");
});

test("reads a real log file and reports line numbers", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "s0b-log-"));
  const logPath = path.join(dir, "godot.log");
  fs.writeFileSync(logPath, "ok\nSCRIPT ERROR: boom\n", "utf8");
  const scan = scanLogFile(logPath);
  assert.equal(scan.ok, false);
  assert.equal(scan.blocking[0].line, 2);
  assert.match(scan.blocking[0].text, /boom/);
});
