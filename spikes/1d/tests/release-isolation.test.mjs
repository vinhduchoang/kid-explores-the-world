import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { RELEASE_MARKERS, scanReleaseFiles } from "../tools/check-release-isolation.mjs";
import { wrapPwa } from "../tools/pwa-wrap.mjs";

test("release scanner detects spike paths and globals", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "spike-release-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, "index.js"), "const x = 1; window.__s4Bridge = {};");
  fs.writeFileSync(path.join(dir, "index.pck"), "harmless payload");
  const result = scanReleaseFiles(dir);
  assert.equal(result.files, 2);
  assert.deepEqual(result.matches.map((item) => item.marker).sort(), ["__s4Bridge"]);
});

test("release scanner is clean for unrelated production bytes", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "spike-release-clean-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, "index.html"), "<canvas></canvas>");
  assert.equal(scanReleaseFiles(dir).matches.length, 0);
});

test("every release marker is detectable, including wrapper-only channels", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "spike-markers-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [index, marker] of RELEASE_MARKERS.entries()) {
    fs.writeFileSync(path.join(dir, `marker-${index}.txt`), `prefix ${marker} suffix`);
  }
  const found = new Set(scanReleaseFiles(dir).matches.map((item) => item.marker));
  assert.deepEqual([...found].sort(), [...RELEASE_MARKERS].sort());
});

test("scanning a wrapped S4 throwaway build finds its runtime channels", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "spike-wrapped-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const file of ["index.html", "index.js", "index.wasm", "index.pck"]) {
    fs.writeFileSync(path.join(dir, file), `fixture ${file}`);
  }
  wrapPwa(dir);
  const markers = new Set(scanReleaseFiles(dir).matches.map((item) => item.marker));
  for (const marker of ["__s4Bridge", "__s4Pwa", "s1d-s4", "__s4Update"]) {
    assert.ok(markers.has(marker), `wrapper scan did not detect ${marker}`);
  }
});

test("root Godot project keeps the spike directory and gate evidence ignored", () => {
  assert.equal(fs.existsSync(path.resolve("spikes", "1d", ".gdignore")), true);
  assert.equal(fs.existsSync(path.resolve("docs", "gate-records", "evidence", ".gdignore")), true);
});
