import fs from "node:fs";
import path from "node:path";
import { loadSpecDocuments, parseAcceptanceMatrix } from "./spec-model.mjs";

function add(issues, code, message) {
  issues.push({ code, message });
}

function statusOf(executed, id) {
  const result = executed.get(id);
  if (!result) return "not_implemented";
  return result.status === "passed" ? "passed" : "failed";
}

function specTestsForFeature(doc) {
  const fm = doc.frontmatter;
  if (!fm || !Array.isArray(fm.tests)) return [];
  const matrix = parseAcceptanceMatrix(doc.body);
  return fm.tests.map((id) => ({
    id,
    feature: fm.id,
    planned: true,
    mapped_from: [...matrix.entries()].filter(([, ids]) => ids.includes(id)).map(([ac]) => ac),
  }));
}

function acceptanceRowsForFeature(doc, executed) {
  const fm = doc.frontmatter;
  const matrix = parseAcceptanceMatrix(doc.body);
  return [...matrix.entries()].map(([ac, verificationIds]) => {
    const manual = verificationIds.filter((id) => id.startsWith("MAN-"));
    const automated = verificationIds.filter((id) => !id.startsWith("MAN-"));
    const automatedPassed = automated.length > 0 && automated.every((id) => executed.get(id)?.status === "passed");
    return {
      id: `${fm.id}/${ac}`,
      feature: fm.id,
      verification_ids: verificationIds,
      manual_gates: manual,
      automated_tests: automated.map((id) => ({ id, status: executed.get(id)?.status ?? "not_implemented" })),
      status: automatedPassed && manual.length === 0 ? "verified" : "not_verified",
    };
  });
}

export function loadTraceabilityMap(root, mapPath = "verification/traceability-map.json") {
  const full = path.join(root, mapPath);
  if (!fs.existsSync(full)) return { tests: {}, error: `missing map: ${mapPath}` };
  try {
    const parsed = JSON.parse(fs.readFileSync(full, "utf8"));
    return { tests: parsed.tests ?? {}, error: null };
  } catch (error) {
    return { tests: {}, error: `invalid map: ${error.message}` };
  }
}

export function buildTraceability({ root, testResults = [], now = new Date().toISOString() }) {
  const issues = [];
  const executed = new Map();
  for (const result of testResults) {
    if (result.status === "passed" || result.status === "failed") executed.set(result.id, result);
  }

  const { documents } = loadSpecDocuments(root);
  const featureSpecs = documents.filter((doc) => doc.isFeatureSpec && doc.frontmatter);
  const specTests = featureSpecs.flatMap(specTestsForFeature);
  const specTestIds = new Set(specTests.map((item) => item.id));
  const acceptance = featureSpecs.flatMap((doc) => acceptanceRowsForFeature(doc, executed));
  if (featureSpecs.length === 0) add(issues, "NO_FEATURE_SPECS", "no feature spec was found for traceability");
  if (specTests.length === 0) add(issues, "NO_SPEC_TESTS", "no spec test IDs were found for traceability");
  if (acceptance.length === 0) add(issues, "NO_ACCEPTANCE_CRITERIA", "no acceptance criteria were found for traceability");

  const map = loadTraceabilityMap(root);
  if (map.error) add(issues, "TRACEABILITY_MAP_INVALID", map.error);
  const harnessTests = Object.entries(map.tests).map(([id, meta]) => {
    if (!Array.isArray(meta.acceptance) || meta.acceptance.length > 0) {
      add(issues, "HARNESS_AC_CREDIT_FORBIDDEN", `${id} must not claim acceptance credit in S0b`);
    }
    const record = executed.get(id);
    if (!record) add(issues, "HARNESS_TEST_NOT_EXECUTED", `${id} is registered but did not execute`);
    if (meta.aligned_spec_case && !specTestIds.has(meta.aligned_spec_case)) {
      add(issues, "UNKNOWN_ALIGNED_SPEC_CASE", `${id} aligns to unknown spec case ${meta.aligned_spec_case}`);
    }
    return {
      id,
      layer: meta.layer ?? "unknown",
      aligned_spec_case: meta.aligned_spec_case ?? null,
      acceptance: [],
      verification_credit: "none",
      status: record ? record.status : "not_executed",
    };
  });
  const harnessIds = new Set(Object.keys(map.tests));

  for (const id of executed.keys()) {
    if (!specTestIds.has(id) && !harnessIds.has(id)) add(issues, "UNKNOWN_TEST_ID", `executed test ID is not registered: ${id}`);
  }
  for (const item of specTests) {
    item.implemented = executed.has(item.id);
    item.status = statusOf(executed, item.id);
    item.aligned_harness_ids = harnessTests
      .filter((entry) => entry.aligned_spec_case === item.id)
      .map((entry) => entry.id);
  }

  const verified = acceptance.filter((row) => row.status === "verified").map((row) => row.id);
  if (verified.length > 0) {
    add(issues, "AC_VERIFICATION_NOT_ALLOWED_IN_S0B", `S0b must not verify acceptance criteria: ${verified.join(", ")}`);
  }

  const artifact = {
    schema_version: 1,
    generated_at: now,
    scope: "S0b harness walking skeleton — placeholder anchors grant no acceptance credit",
    acceptance_summary: {
      verified,
      not_verified: acceptance.filter((row) => row.status !== "verified").map((row) => row.id),
      note: "No FEAT-001 or FEAT-004 acceptance criterion is verified by S0b.",
    },
    spec_tests: specTests,
    spec_acceptance: acceptance,
    harness_tests: harnessTests,
    issues,
  };
  return { ok: issues.length === 0, artifact, issues };
}
