import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { scanReleaseArtifacts } from "../bridge-exclusion.mjs";

function makeBuild(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "s0b-release-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    const target = path.join(dir, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  return dir;
}

test("a clean release artifact tree passes", (t) => {
  const buildDir = makeBuild(t, {
    "index.html": "<canvas id=\"canvas\"></canvas>",
    "index.js": "console.log('release');",
    "index.pck": Buffer.from("plain game data"),
  });
  const result = scanReleaseArtifacts({ buildDir });
  assert.deepEqual(result.issues, []);
  assert.equal(result.ok, true);
  assert.equal(result.scannedFiles, 3);
});

test("a bridge global, pilot marker, or bridge path in a release artifact fails", (t) => {
  const buildDir = makeBuild(t, {
    "index.pck": Buffer.from("prefix __lanternVerify suffix S0B_HARNESS_PILOT"),
    "sub/bridge.js": "res://verification/bridge/verify_bridge.gd res://verification/pilot/pilot.tscn",
  });
  const result = scanReleaseArtifacts({ buildDir });
  assert.equal(result.ok, false);
  const tokens = [...new Set(result.findings.map((finding) => finding.token))].sort();
  assert.deepEqual(tokens, [
    "S0B_HARNESS_PILOT",
    "__lanternVerify",
    "verification/",
    "verification/bridge",
    "verification/pilot",
    "verify_bridge.gd",
  ]);
});

test("a missing or empty release build directory fails", (t) => {
  const empty = makeBuild(t, {});
  const missing = path.join(empty, "absent");
  assert.equal(scanReleaseArtifacts({ buildDir: missing }).ok, false);
  assert.equal(scanReleaseArtifacts({ buildDir: empty }).ok, false);
});
