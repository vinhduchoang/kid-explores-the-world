import fs from "node:fs";
import path from "node:path";
import {
  extractCodePaths,
  extractLocalLinks,
  loadSpecDocuments,
  parseAcceptanceMatrix,
} from "./spec-model.mjs";
import { checkTraceabilityIndex } from "./spec-index-check.mjs";

const DOC_STATUSES = new Set(["draft", "review", "approved", "implementing", "verified", "deprecated"]);
const ADR_STATUSES = new Set(["proposed", "accepted", "rejected", "superseded", "deprecated"]);
const SHARED_TEST_IDS = new Set(["LINT-SEC-001", "LINT-L10N-001"]);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function add(issues, code, file, message) {
  issues.push({ code, file, message });
}

function isIsoDate(value) {
  return typeof value === "string" && DATE_PATTERN.test(value) && !Number.isNaN(Date.parse(value));
}

function checkRequiredFields(doc, issues) {
  const fm = doc.frontmatter;
  const required = doc.isAdr
    ? ["id", "title", "status", "date", "deciders"]
    : ["id", "title", "status", "version", "owner", "last_updated"];
  for (const field of required) {
    if (fm[field] === undefined || fm[field] === null || fm[field] === "") {
      add(issues, "MISSING_FIELD", doc.file, `frontmatter field "${field}" is required`);
    }
  }
  const allowed = doc.isAdr ? ADR_STATUSES : DOC_STATUSES;
  if (fm.status !== undefined && !allowed.has(fm.status)) {
    add(issues, "INVALID_STATUS", doc.file, `unsupported status "${String(fm.status)}"`);
  }
  if (!doc.isAdr && fm.version !== undefined && (!Number.isInteger(fm.version) || fm.version < 1)) {
    add(issues, "INVALID_VERSION", doc.file, "version must be a positive integer");
  }
  const dateField = doc.isAdr ? "date" : "last_updated";
  if (fm[dateField] !== undefined && !isIsoDate(fm[dateField])) {
    add(issues, "INVALID_DATE", doc.file, `${dateField} must be YYYY-MM-DD`);
  }
  if (typeof fm.title !== "string" || fm.title.trim() === "") {
    add(issues, "INVALID_TITLE", doc.file, "title must be a non-empty string");
  }
  if (typeof fm.id !== "string" || !/^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*$/.test(fm.id)) {
    add(issues, "INVALID_ID", doc.file, "id must use uppercase ID notation");
  }
}

function checkInlineStatus(doc, issues) {
  if (!doc.frontmatter) return;
  const match = doc.body.match(/^\s*\*\*Status:\s*(.+?)\*\*\s*$/im);
  if (!match) return;
  const declared = match[1].toLowerCase();
  const saysDraft = /\bdraft\b/.test(declared) || /not approved for implementation/.test(declared);
  if (saysDraft && !["draft", "review"].includes(doc.frontmatter.status)) {
    add(issues, "STATUS_CONTRADICTION", doc.file, "body status says draft/not approved but frontmatter is not draft");
  }
}

function checkLinks(root, doc, issues) {
  let count = 0;
  for (const link of extractLocalLinks(doc.body)) {
    count += 1;
    const targetPath = link.pathPart.startsWith("/")
      ? path.resolve(root, link.pathPart.slice(1))
      : path.resolve(path.dirname(doc.absPath), link.pathPart);
    if (!fs.existsSync(targetPath)) {
      add(issues, "BROKEN_LOCAL_LINK", doc.file, `local link target is missing: ${link.target}`);
    }
  }
  return count;
}

function checkCodePaths(root, doc, issues) {
  let count = 0;
  for (const target of extractCodePaths(doc.body)) {
    count += 1;
    if (!fs.existsSync(path.resolve(root, target))) {
      add(issues, "BROKEN_CODE_PATH", doc.file, `documented path is missing: ${target}`);
    }
  }
  return count;
}

function checkList(fm, field, pattern, doc, issues) {
  const values = fm[field];
  if (!Array.isArray(values)) {
    add(issues, "INVALID_LIST", doc.file, `${field} must be a list`);
    return [];
  }
  const seen = new Set();
  for (const value of values) {
    if (typeof value !== "string" || !pattern.test(value)) {
      add(issues, "INVALID_ID", doc.file, `${field} contains invalid ID "${String(value)}"`);
    }
    if (seen.has(value)) add(issues, "DUPLICATE_ID", doc.file, `${field} repeats ID ${value}`);
    seen.add(value);
  }
  return values;
}

function checkFeatureSpec(doc, issues) {
  const fm = doc.frontmatter;
  const requirements = checkList(fm, "requirements", /^(?:FR|NFR)-\d{3}$/, doc, issues);
  const acceptance = checkList(fm, "acceptance", /^AC-\d{3}$/, doc, issues);
  const tests = checkList(fm, "tests", /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+$/, doc, issues);
  const matrix = parseAcceptanceMatrix(doc.body);
  if (matrix.size === 0) {
    add(issues, "MISSING_AC_MATRIX", doc.file, "no acceptance criteria and verification matrix rows found");
  }
  const acceptanceSet = new Set(acceptance);
  const testSet = new Set(tests);
  for (const ac of acceptanceSet) {
    if (!matrix.has(ac)) add(issues, "AC_MATRIX_MISSING_ROW", doc.file, `${ac} is not in the matrix`);
  }
  const mappedTests = new Set();
  for (const [ac, mapped] of matrix) {
    if (!acceptanceSet.has(ac)) add(issues, "AC_MATRIX_UNKNOWN_AC", doc.file, `${ac} is not in frontmatter acceptance`);
    if (mapped.length === 0) add(issues, "AC_WITHOUT_VERIFICATION", doc.file, `${ac} maps to no test or gate`);
    for (const testId of mapped) {
      mappedTests.add(testId);
      if (!testSet.has(testId)) {
        add(issues, "AC_MATRIX_UNKNOWN_TEST", doc.file, `${ac} maps to unlisted test ${testId}`);
      }
    }
  }
  for (const testId of tests) {
    if (!mappedTests.has(testId)) add(issues, "UNMAPPED_TEST", doc.file, `${testId} is not mapped to any AC`);
  }
  return { requirements, acceptance, tests };
}

export function lintSpecs({ root }) {
  const issues = [];
  const { documents, schemas, featureDirs } = loadSpecDocuments(root);
  const knownIds = new Map();
  const featureTests = new Map();
  const featureSpecs = new Map();
  let linkCount = 0;
  let codePathCount = 0;

  for (const doc of documents) {
    if (doc.error || !doc.frontmatter) {
      add(issues, "MISSING_FRONTMATTER", doc.file, doc.error ?? "frontmatter is missing");
      continue;
    }
    checkRequiredFields(doc, issues);
    checkInlineStatus(doc, issues);
    linkCount += checkLinks(root, doc, issues);
    codePathCount += checkCodePaths(root, doc, issues);
    if (typeof doc.frontmatter.id === "string") {
      if (knownIds.has(doc.frontmatter.id)) {
        add(issues, "DUPLICATE_DOC_ID", doc.file, `duplicate id ${doc.frontmatter.id} (also ${knownIds.get(doc.frontmatter.id)})`);
      } else {
        knownIds.set(doc.frontmatter.id, doc.file);
      }
    }
  }

  for (const schema of schemas) {
    if (schema.parseError) add(issues, "INVALID_SCHEMA", schema.file, "schema JSON is not parseable");
    if (!schema.id) {
      add(issues, "SCHEMA_MISSING_ID", schema.file, "schema has no $id");
      continue;
    }
    if (knownIds.has(schema.id)) add(issues, "DUPLICATE_DOC_ID", schema.file, `duplicate id ${schema.id}`);
    knownIds.set(schema.id, schema.file);
  }

  for (const doc of documents) {
    if (!doc.frontmatter) continue;
    const related = doc.frontmatter.related;
    if (related === undefined) continue;
    if (!Array.isArray(related)) {
      add(issues, "INVALID_RELATED", doc.file, "related must be a list of IDs");
      continue;
    }
    for (const ref of related) {
      if (!knownIds.has(ref)) add(issues, "UNRESOLVED_RELATED_ID", doc.file, `related ID not found: ${ref}`);
    }
  }

  let featureSpecCount = 0;
  const featureSpecMap = new Map();
  for (const dir of featureDirs) {
    const relSpec = `docs/specs/features/${dir}/spec.md`;
    if (!fs.existsSync(path.join(root, relSpec))) {
      add(issues, "MISSING_FEATURE_SPEC", relSpec, "feature folder has no spec.md");
    }
  }
  for (const doc of documents) {
    if (!doc.isFeatureSpec || !doc.frontmatter) continue;
    featureSpecCount += 1;
    featureSpecMap.set(doc.frontmatter.id, doc);
    const parsed = checkFeatureSpec(doc, issues);
    const owner = doc.frontmatter.id ?? doc.file;
    for (const testId of parsed.tests) {
      if (SHARED_TEST_IDS.has(testId)) continue;
      if (featureTests.has(testId) && featureTests.get(testId) !== owner) {
        add(issues, "DUPLICATE_TEST_ID", doc.file, `${testId} is also owned by ${featureTests.get(testId)}`);
      }
      featureTests.set(testId, owner);
    }
  }
  if (featureSpecCount === 0) add(issues, "NO_FEATURE_SPECS", "docs/specs", "no feature spec.md found");
  const indexDoc = documents.find((doc) => doc.file === "docs/specs/index.md");
  const indexStats = checkTraceabilityIndex(indexDoc, featureSpecMap, issues, add);

  return {
    ok: issues.length === 0,
    issues,
    documents,
    stats: {
      documents: documents.length,
      featureSpecs: featureSpecCount,
      schemas: schemas.length,
      localLinks: linkCount,
      codePaths: codePathCount,
      indexRows: indexStats.rows,
      indexAcceptanceRows: indexStats.acceptanceRows,
    },
  };
}
