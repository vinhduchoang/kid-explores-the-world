import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { ROOT_DIR } from "../../../scripts/lib/godot-cli.mjs";
import { makeCriterion, sanitizeText, validateCriterion } from "../tools/evidence.mjs";

test("direct desktop measurement can pass", () => {
  const criterion = makeCriterion({
    id: "S2-FPS",
    target: "desktop 60 FPS",
    value: "p95 16.8 ms",
    kind: "measured",
    status: "pass",
    samples: 30,
    reason: "test",
  });
  assert.equal(criterion.status, "pass");
});

test("unverified evidence cannot pass or fail", () => {
  assert.throws(() => makeCriterion({ id: "X", target: "t", value: null, kind: "unverified", status: "pass", reason: "r" }));
  assert.throws(() => makeCriterion({ id: "X", target: "t", value: null, kind: "unverified", status: "fail", reason: "r" }));
});

test("proxy evidence cannot pass a mobile or iOS criterion", () => {
  assert.throws(() =>
    makeCriterion({
      id: "S2-MOBILE",
      target: "mobile 30 FPS",
      value: 60,
      kind: "emulated",
      status: "pass",
      samples: 10,
      deviceClass: "mobile",
      reason: "r",
    }),
  );
  assert.throws(() =>
    makeCriterion({
      id: "S4-IOS",
      target: "iOS fallback",
      value: "ok",
      kind: "proxy",
      status: "pass",
      samples: 1,
      deviceClass: "ios",
      reason: "r",
    }),
  );
});

test("zero samples cannot be a pass and missing fields fail", () => {
  assert.throws(() =>
    makeCriterion({ id: "X", target: "t", value: 1, kind: "measured", status: "pass", samples: 0, reason: "r" }),
  );
  assert.throws(() => validateCriterion({ id: "X" }));
});

test("sanitizeText removes absolute root, home, temp, and file URL paths visibly", () => {
  const home = os.homedir();
  const temp = os.tmpdir();
  const text = [
    `root=${ROOT_DIR}`,
    `rootSlash=${ROOT_DIR.replaceAll("\\", "/")}`,
    `home=${home}`,
    `temp=${temp}`,
    `file=${new URL(`file:///${home.replaceAll("\\", "/")}/save.json`).href}`,
  ].join(" | ");
  const clean = sanitizeText(text, ROOT_DIR);
  for (const sensitive of [ROOT_DIR, home, temp]) {
    assert.equal(clean.includes(sensitive), false);
  }
  assert.equal(clean.includes(path.basename(home) && home.split(/[\\/]/).pop()), false);
  assert.equal(clean.includes("[redacted]"), true);
});
