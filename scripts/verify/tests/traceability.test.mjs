import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildTraceability } from "../traceability.mjs";

const SPEC = `---
id: FEAT-001
title: "Demo"
type: module
status: approved
version: 1
owner: product
requirements: [FR-001]
acceptance: [AC-001]
tests: [UT-SIM-001]
related: []
last_updated: 2026-12-25
---
# Demo

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-001 | Given a case, then it passes | UT-SIM-001, MAN-SCI-001 |
`;

function makeRepo(t, map) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "s0b-trace-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const specDir = path.join(root, "docs/specs/features/FEAT-001-demo");
  fs.mkdirSync(specDir, { recursive: true });
  fs.writeFileSync(path.join(specDir, "spec.md"), SPEC, "utf8");
  fs.mkdirSync(path.join(root, "verification"), { recursive: true });
  fs.writeFileSync(path.join(root, "verification/traceability-map.json"), JSON.stringify(map), "utf8");
  return root;
}

const MAP = {
  schema_version: 1,
  tests: {
    "UT-HARNESS-SINK-001": {
      layer: "L0",
      aligned_spec_case: "UT-SIM-001",
      acceptance: [],
    },
  },
};

test("harness pass is traceable but grants no acceptance credit and spec tests stay unimplemented", (t) => {
  const root = makeRepo(t, MAP);
  const result = buildTraceability({
    root,
    testResults: [{ id: "UT-HARNESS-SINK-001", status: "passed" }],
    now: "2026-12-25T00:00:00.000Z",
  });
  assert.deepEqual(result.issues, []);
  assert.deepEqual(result.artifact.acceptance_summary.verified, []);
  assert.deepEqual(result.artifact.acceptance_summary.not_verified, ["FEAT-001/AC-001"]);
  assert.equal(result.artifact.spec_tests[0].implemented, false);
  assert.equal(result.artifact.spec_tests[0].status, "not_implemented");
  assert.deepEqual(result.artifact.spec_tests[0].aligned_harness_ids, ["UT-HARNESS-SINK-001"]);
  assert.equal(result.artifact.harness_tests[0].verification_credit, "none");
});

test("a spec test that passed still does not verify an AC while a human gate is pending", (t) => {
  const root = makeRepo(t, MAP);
  const result = buildTraceability({
    root,
    testResults: [
      { id: "UT-SIM-001", status: "passed" },
      { id: "UT-HARNESS-SINK-001", status: "passed" },
    ],
  });
  assert.deepEqual(result.issues, []);
  assert.deepEqual(result.artifact.acceptance_summary.verified, []);
  assert.equal(result.artifact.spec_tests[0].status, "passed");
});

test("an executed ID that is not in specs or the harness map fails", (t) => {
  const root = makeRepo(t, MAP);
  const result = buildTraceability({
    root,
    testResults: [{ id: "UT-MYSTERY-001", status: "passed" }],
  });
  assert.ok(result.issues.some((issue) => issue.code === "UNKNOWN_TEST_ID"));
});

test("a harness map entry claiming acceptance credit fails", (t) => {
  const map = structuredClone(MAP);
  map.tests["UT-HARNESS-SINK-001"].acceptance = ["AC-001"];
  const root = makeRepo(t, map);
  const result = buildTraceability({
    root,
    testResults: [{ id: "UT-HARNESS-SINK-001", status: "passed" }],
  });
  assert.ok(result.issues.some((issue) => issue.code === "HARNESS_AC_CREDIT_FORBIDDEN"));
});

test("a registered harness test that did not execute fails", (t) => {
  const root = makeRepo(t, MAP);
  const result = buildTraceability({ root, testResults: [] });
  assert.ok(result.issues.some((issue) => issue.code === "HARNESS_TEST_NOT_EXECUTED"));
});

test("a harness alignment to an unknown spec case fails", (t) => {
  const map = structuredClone(MAP);
  map.tests["UT-HARNESS-SINK-001"].aligned_spec_case = "UT-SIM-999";
  const root = makeRepo(t, map);
  const result = buildTraceability({
    root,
    testResults: [{ id: "UT-HARNESS-SINK-001", status: "passed" }],
  });
  assert.ok(result.issues.some((issue) => issue.code === "UNKNOWN_ALIGNED_SPEC_CASE"));
});

test("traceability fails when no feature spec exists", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "s0b-trace-empty-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "verification"), { recursive: true });
  fs.writeFileSync(path.join(root, "verification/traceability-map.json"), JSON.stringify(MAP), "utf8");
  const result = buildTraceability({
    root,
    testResults: [{ id: "UT-HARNESS-SINK-001", status: "passed" }],
  });
  assert.ok(result.issues.some((issue) => issue.code === "NO_FEATURE_SPECS"));
});
