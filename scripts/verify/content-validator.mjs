import fs from "node:fs";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";

export const DEFAULT_FIXTURE = "verification/fixtures/sink-float-placeholder.json";
export const DEFAULT_SCHEMA = "docs/specs/schemas/feat-001-anchor-cases.schema.json";
const EXPECTED_CASES = ["UT-SIM-001", "UT-SIM-002", "UT-SIM-003", "UT-SIM-004"];

function readJson(filePath, label, issues) {
  if (!fs.existsSync(filePath)) {
    issues.push({ code: `${label}_MISSING`, message: `${path.basename(filePath)} not found` });
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    issues.push({ code: `${label}_INVALID_JSON`, message: error.message });
    return null;
  }
}

function validateCase(validateSchema, entry, index, issues) {
  if (!validateSchema(entry)) {
    for (const error of validateSchema.errors ?? []) {
      issues.push({
        code: "SCHEMA_INVALID",
        message: `case ${index + 1}${error.instancePath || "/"}: ${error.message}`,
      });
    }
  }
  if (entry && typeof entry === "object") {
    if (entry.review_status !== "placeholder") {
      issues.push({
        code: "PLACEHOLDER_STATUS_REQUIRED",
        message: `case ${index + 1} (${String(entry.test_id)}) must remain review_status=placeholder in S0b`,
      });
    }
  }
}

export function validateAnchorFixture({
  root,
  fixturePath = DEFAULT_FIXTURE,
  schemaPath = DEFAULT_SCHEMA,
} = {}) {
  const issues = [];
  if (!root) throw new Error("root is required");
  const schema = readJson(path.resolve(root, schemaPath), "SCHEMA", issues);
  const fixtures = readJson(path.resolve(root, fixturePath), "FIXTURE", issues);
  if (!schema || !fixtures) return { ok: false, issues, stats: { cases: 0, validCases: 0 } };
  if (!Array.isArray(fixtures) || fixtures.length !== EXPECTED_CASES.length) {
    issues.push({
      code: "CASE_COUNT_INVALID",
      message: `expected exactly ${EXPECTED_CASES.length} anchor cases; got ${Array.isArray(fixtures) ? fixtures.length : "non-array"}`,
    });
  }
  let validateSchema;
  try {
    validateSchema = new Ajv2020({ allErrors: true, strict: false }).compile(schema);
  } catch (error) {
    issues.push({ code: "SCHEMA_COMPILE_FAILED", message: error.message });
    return { ok: false, issues, stats: { cases: 0, validCases: 0 } };
  }
  const cases = Array.isArray(fixtures) ? fixtures : [];
  for (let index = 0; index < cases.length; index += 1) validateCase(validateSchema, cases[index], index, issues);

  const testIds = cases.map((entry) => entry?.test_id);
  const objectIds = cases.map((entry) => entry?.object_id);
  for (const expected of EXPECTED_CASES) {
    const count = testIds.filter((id) => id === expected).length;
    if (count !== 1) {
      issues.push({ code: "CASE_ID_INVALID", message: `${expected} must appear exactly once (found ${count})` });
    }
  }
  if (new Set(testIds).size !== testIds.length) {
    issues.push({ code: "DUPLICATE_TEST_ID", message: "anchor fixture test_id values must be unique" });
  }
  if (new Set(objectIds).size !== objectIds.length) {
    issues.push({ code: "DUPLICATE_OBJECT_ID", message: "anchor fixture object_id values must be unique" });
  }
  return {
    ok: issues.length === 0,
    issues,
    stats: { cases: cases.length, validCases: issues.length === 0 ? cases.length : 0 },
  };
}
