import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { lintSpecs } from "../spec-linter.mjs";

const FEATURE_SPEC = `---
id: FEAT-001
title: "Demo"
type: module
status: approved
version: 2
owner: product
requirements: [FR-001]
acceptance: [AC-001]
tests: [UT-DEMO-001]
related: [EXAMPLE, SCHEMA-DEMO]
last_updated: 2026-12-25
---
# Demo

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-001 | Given a case, then it passes | UT-DEMO-001 |
`;

function write(root, relative, text) {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text, "utf8");
}

function makeRepo(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "s0b-spec-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  write(
    root,
    "docs/example.md",
    "---\nid: EXAMPLE\ntitle: \"Example\"\nstatus: approved\nversion: 1\nowner: project\nrelated: [FEAT-001, SCHEMA-DEMO]\nlast_updated: 2026-12-25\n---\n\n# Example\n",
  );
  write(
    root,
    "docs/specs/index.md",
    "---\nid: SPEC-INDEX\ntitle: \"Index\"\nstatus: approved\nversion: 1\nowner: project\nlast_updated: 2026-12-25\n---\n\n# Index\n\n## Traceability matrix\n\n| Feature | Requirement | Acceptance | Tests/gates | Evidence | Status |\n|---|---|---|---|---|---|\n| FEAT-001 | FR-001 | AC-001 | UT-DEMO-001 | TBD | Planned |\n",
  );
  write(root, "docs/specs/features/FEAT-001-demo/spec.md", FEATURE_SPEC);
  write(root, "docs/specs/schemas/demo.schema.json", JSON.stringify({ $id: "SCHEMA-DEMO" }));
  return root;
}

function codes(result) {
  return result.issues.map((issue) => issue.code);
}

test("positive fixture passes all spec and traceability checks", (t) => {
  const result = lintSpecs({ root: makeRepo(t) });
  assert.deepEqual(result.issues, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.featureSpecs, 1);
  assert.equal(result.stats.schemas, 1);
});

test("missing frontmatter and invalid status are reported", (t) => {
  const root = makeRepo(t);
  write(root, "docs/no-frontmatter.md", "# No frontmatter\n");
  write(root, "docs/bad-status.md", "---\nid: BAD-ONE\ntitle: \"Bad\"\nstatus: published\nversion: 1\nowner: x\nlast_updated: 2026-12-25\n---\n");
  const result = lintSpecs({ root });
  assert.ok(codes(result).includes("MISSING_FRONTMATTER"));
  assert.ok(codes(result).includes("INVALID_STATUS"));
});

test("duplicate document IDs and unresolved related IDs are reported", (t) => {
  const root = makeRepo(t);
  write(root, "docs/duplicate.md", "---\nid: EXAMPLE\ntitle: \"Dup\"\nstatus: approved\nversion: 1\nowner: x\nrelated: [NOT-A-DOC]\nlast_updated: 2026-12-25\n---\n");
  const result = lintSpecs({ root });
  assert.ok(codes(result).includes("DUPLICATE_DOC_ID"));
  assert.ok(codes(result).includes("UNRESOLVED_RELATED_ID"));
});

test("broken local Markdown links fail while external links are ignored", (t) => {
  const root = makeRepo(t);
  write(
    root,
    "docs/links.md",
    "---\nid: LINKS\ntitle: \"Links\"\nstatus: approved\nversion: 1\nowner: x\nlast_updated: 2026-12-25\n---\n\n[missing](missing.md)\n[external](https://example.invalid/x)\n",
  );
  const result = lintSpecs({ root });
  assert.ok(codes(result).includes("BROKEN_LOCAL_LINK"));
});

test("body status that contradicts approved frontmatter fails", (t) => {
  const root = makeRepo(t);
  fs.appendFileSync(path.join(root, "docs/specs/features/FEAT-001-demo/spec.md"), "\n**Status: draft — not approved for implementation.**\n");
  const result = lintSpecs({ root });
  assert.ok(codes(result).includes("STATUS_CONTRADICTION"));
});

test("missing acceptance matrix rows and unmapped tests fail", (t) => {
  const root = makeRepo(t);
  write(
    root,
    "docs/specs/features/FEAT-001-demo/spec.md",
    FEATURE_SPEC.replace("tests: [UT-DEMO-001]", "tests: [UT-DEMO-001, UT-DEMO-002]").replace(
      "| AC-001 | Given a case, then it passes | UT-DEMO-001 |",
      "| AC-001 | Given a case, then it passes | UT-DEMO-001, UNKNOWN-TEST-001 |",
    ),
  );
  const result = lintSpecs({ root });
  assert.ok(codes(result).includes("AC_MATRIX_UNKNOWN_TEST"));
  assert.ok(codes(result).includes("UNMAPPED_TEST"));
});

test("a feature folder without spec.md fails", (t) => {
  const root = makeRepo(t);
  fs.mkdirSync(path.join(root, "docs/specs/features/FEAT-002-empty"), { recursive: true });
  assert.ok(codes(lintSpecs({ root })).includes("MISSING_FEATURE_SPEC"));
});

test("a requirement or acceptance missing from the index fails", (t) => {
  const root = makeRepo(t);
  write(
    root,
    "docs/specs/features/FEAT-001-demo/spec.md",
    FEATURE_SPEC.replace("requirements: [FR-001]", "requirements: [FR-001, FR-999]"),
  );
  assert.ok(codes(lintSpecs({ root })).includes("INDEX_REQUIREMENT_MISSING"));
  write(
    root,
    "docs/specs/index.md",
    "---\nid: SPEC-INDEX\ntitle: \"Index\"\nstatus: approved\nversion: 1\nowner: project\nlast_updated: 2026-12-25\n---\n\n## Traceability matrix\n",
  );
  assert.ok(codes(lintSpecs({ root })).includes("MISSING_TRACEABILITY_ROWS"));
});

test("a concrete documented path that does not exist fails", (t) => {
  const root = makeRepo(t);
  write(
    root,
    "docs/links.md",
    "---\nid: LINKS\ntitle: \"Links\"\nstatus: approved\nversion: 1\nowner: x\nlast_updated: 2026-12-25\n---\n\nSee `docs/missing-file.md`.\n",
  );
  assert.ok(codes(lintSpecs({ root })).includes("BROKEN_CODE_PATH"));
});

test("workflow records under docs/roadmap-plans and docs/retros are excluded from spec lint", (t) => {
  const root = makeRepo(t);
  write(root, "docs/roadmap-plans/PLAN-1E.md", "---\nid: PLAN-1E\nstatus: closed\n---\n# Coordination plan\n");
  write(root, "docs/roadmap-plans/archive/PLAN-1D.md", "---\nid: PLAN-1D\nstatus: closed\n---\n# Archived plan\n");
  write(root, "docs/retros/playbook/developer.md", "---\nrole: developer\nversion: 1\nlast_updated: 2026-12-28\n---\n# Playbook\n");
  const result = lintSpecs({ root });
  assert.deepEqual(result.issues, []);
});

test("duplicate non-shared test IDs across features fail, shared IDs are allowed", (t) => {
  const root = makeRepo(t);
  const first = FEATURE_SPEC
    .replace("tests: [UT-DEMO-001]", "tests: [UT-DEMO-001, LINT-SEC-001]")
    .replace("| UT-DEMO-001 |", "| UT-DEMO-001, LINT-SEC-001 |");
  const second = FEATURE_SPEC
    .replace("id: FEAT-001", "id: FEAT-002")
    .replace("tests: [UT-DEMO-001]", "tests: [UT-DEMO-001, LINT-SEC-001]")
    .replace("| UT-DEMO-001 |", "| UT-DEMO-001, LINT-SEC-001 |")
    .replace("related: [EXAMPLE, SCHEMA-DEMO]", "related: [EXAMPLE]");
  write(root, "docs/specs/features/FEAT-001-demo/spec.md", first);
  write(root, "docs/specs/features/FEAT-002-demo/spec.md", second);
  const result = lintSpecs({ root });
  const duplicates = result.issues.filter((issue) => issue.code === "DUPLICATE_TEST_ID");
  assert.equal(duplicates.length, 1, JSON.stringify(result.issues));
  assert.match(duplicates[0].message, /UT-DEMO-001/);
  assert.doesNotMatch(duplicates[0].message, /LINT-SEC-001/);
});
