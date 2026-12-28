import { parseAcceptanceMatrix, parseTraceabilityIndex } from "./spec-model.mjs";

function values(value) {
  return value === undefined ? [] : value;
}

function diff(specValues, indexValues) {
  return {
    missingFromIndex: specValues.filter((value) => !indexValues.includes(value)),
    unknownInIndex: indexValues.filter((value) => !specValues.includes(value)),
  };
}

export function checkTraceabilityIndex(indexDoc, featureSpecs, issues, add) {
  if (!indexDoc) {
    add(issues, "MISSING_SPEC_INDEX", "docs/specs/index.md", "spec index is missing");
    return { rows: 0, acceptanceRows: 0 };
  }
  const rows = parseTraceabilityIndex(indexDoc.body);
  if (rows.length === 0) {
    add(issues, "MISSING_TRACEABILITY_ROWS", indexDoc.file, "traceability matrix has no feature rows");
    return { rows: 0, acceptanceRows: 0 };
  }
  const grouped = new Map();
  for (const row of rows) {
    if (!featureSpecs.has(row.feature)) {
      add(issues, "INDEX_FEATURE_WITHOUT_SPEC", indexDoc.file, `${row.feature} has index rows but no feature spec`);
    }
    if (row.acceptance.length === 0) {
      add(issues, "INDEX_ROW_WITHOUT_AC", indexDoc.file, `a ${row.feature} row has no acceptance criterion`);
    }
    if (!grouped.has(row.feature)) grouped.set(row.feature, { requirements: [], acceptance: [], tests: [] });
    const bucket = grouped.get(row.feature);
    for (const key of ["requirements", "acceptance", "tests"]) bucket[key].push(...row[key]);
  }
  for (const [feature, bucket] of grouped) {
    for (const key of ["requirements", "acceptance", "tests"]) bucket[key] = [...new Set(bucket[key])];
  }

  for (const [feature, doc] of featureSpecs) {
    const bucket = grouped.get(feature);
    const fm = doc.frontmatter;
    const specReq = values(fm.requirements);
    const specAc = values(fm.acceptance);
    const matrixTests = [...new Set([...parseAcceptanceMatrix(doc.body).values()].flat())];
    if (!bucket) {
      add(issues, "FEATURE_MISSING_FROM_INDEX", doc.file, `${feature} has no traceability rows in index`);
      continue;
    }
    const reqDiff = diff(specReq, bucket.requirements);
    const acDiff = diff(specAc, bucket.acceptance);
    const testDiff = diff(matrixTests, bucket.tests);
    for (const id of reqDiff.missingFromIndex) add(issues, "INDEX_REQUIREMENT_MISSING", doc.file, `${id} missing from index`);
    for (const id of reqDiff.unknownInIndex) add(issues, "INDEX_REQUIREMENT_UNKNOWN", doc.file, `index lists unknown ${id}`);
    for (const id of acDiff.missingFromIndex) add(issues, "INDEX_AC_MISSING", doc.file, `${id} missing from index`);
    for (const id of acDiff.unknownInIndex) add(issues, "INDEX_AC_UNKNOWN", doc.file, `index lists unknown ${id}`);
    for (const id of testDiff.missingFromIndex) add(issues, "INDEX_TEST_MISSING", doc.file, `${id} missing from index`);
    for (const id of testDiff.unknownInIndex) add(issues, "INDEX_TEST_UNKNOWN", doc.file, `index lists test not in AC matrix: ${id}`);
  }
  const acceptanceRows = rows.filter((row) => row.acceptance.length > 0).length;
  return { rows: rows.length, acceptanceRows };
}
