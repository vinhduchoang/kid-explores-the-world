import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { validateAnchorFixture } from "../content-validator.mjs";

const REPO = process.cwd();
const SCHEMA = "docs/specs/schemas/feat-001-anchor-cases.schema.json";
const FIXTURE = "verification/fixtures/sink-float-placeholder.json";

function makeRoot(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "s0b-content-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const relative of [SCHEMA, FIXTURE]) {
    const target = path.join(root, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(REPO, relative), target);
  }
  return root;
}

function mutate(root, fn) {
  const file = path.join(root, FIXTURE);
  const cases = JSON.parse(fs.readFileSync(file, "utf8"));
  fn(cases);
  fs.writeFileSync(file, JSON.stringify(cases), "utf8");
}

function codes(result) {
  return result.issues.map((issue) => issue.code);
}

test("the repository placeholder fixture is schema-valid and marked placeholder", () => {
  const result = validateAnchorFixture({ root: REPO });
  assert.deepEqual(result.issues, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.cases, 4);
});

test("missing required field and invalid enum fail schema validation", (t) => {
  const root = makeRoot(t);
  mutate(root, (cases) => {
    delete cases[0].object_id;
    cases[1].expected_outcome = "maybe";
  });
  const result = validateAnchorFixture({ root });
  assert.equal(result.ok, false);
  assert.ok(codes(result).includes("SCHEMA_INVALID"));
});

test("a placeholder fixture marked approved is rejected in S0b", (t) => {
  const root = makeRoot(t);
  mutate(root, (cases) => {
    cases[0].review_status = "approved";
  });
  const result = validateAnchorFixture({ root });
  assert.ok(codes(result).includes("PLACEHOLDER_STATUS_REQUIRED"));
});

test("duplicate or missing anchor cases fail", (t) => {
  const root = makeRoot(t);
  mutate(root, (cases) => {
    cases[3].test_id = "UT-SIM-001";
  });
  const result = validateAnchorFixture({ root });
  assert.ok(codes(result).includes("CASE_ID_INVALID"));
  assert.ok(codes(result).includes("DUPLICATE_TEST_ID"));
});

test("a structurally invalid schema is reported as a validation failure, not a crash", (t) => {
  const root = makeRoot(t);
  fs.writeFileSync(path.join(root, SCHEMA), JSON.stringify({ type: "bogus" }), "utf8");
  const result = validateAnchorFixture({ root });
  assert.equal(result.ok, false);
  assert.ok(codes(result).includes("SCHEMA_COMPILE_FAILED"));
});
