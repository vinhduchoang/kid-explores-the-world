import test from "node:test";
import assert from "node:assert/strict";
import { parseJunitCases, parsePlaywrightJson } from "../test-results.mjs";

test("JUnit no-assert, pending, and failing cases are not green", () => {
  const xml = `<testsuites>
    <testcase name="test_UT_HARNESS_SINK_001_no_asserts" status="no asserts" assertions="0" />
    <testcase name="test_UT_HARNESS_SINK_002_pending" status="pending" assertions="0"><skipped/></testcase>
    <testcase name="test_UT_HARNESS_SINK_003_failure" status="fail" assertions="1"><failure message="failed"/></testcase>
    <testcase name="test_UT_HARNESS_SINK_004_pass" status="pass" assertions="2" />
  </testsuites>`;
  const cases = parseJunitCases(xml);
  assert.deepEqual(cases.map((entry) => entry.status), ["failed", "skipped", "failed", "passed"]);
});

test("Playwright skipped specs stay skipped even when spec.ok is true", () => {
  const document = {
    suites: [
      {
        specs: [
          {
            title: "E2E-HARNESS-SINK-001 skipped flow",
            ok: true,
            tests: [{ results: [{ status: "skipped" }] }],
          },
        ],
      },
    ],
  };
  const parsed = parsePlaywrightJson(document);
  assert.equal(parsed.specs[0].status, "skipped");
});

test("Playwright specs without any result are failed, not passed", () => {
  const document = {
    suites: [{ specs: [{ title: "E2E-HARNESS-SINK-002 no result", ok: true, tests: [] }] }],
  };
  assert.equal(parsePlaywrightJson(document).specs[0].status, "failed");
});

test("a Playwright spec that needed a retry is reported failed", () => {
  const document = {
    suites: [
      {
        specs: [
          {
            title: "E2E-HARNESS-SINK-001 retried",
            ok: true,
            tests: [{ results: [{ status: "failed" }, { status: "passed" }] }],
          },
        ],
      },
    ],
  };
  const spec = parsePlaywrightJson(document).specs[0];
  assert.equal(spec.status, "failed");
  assert.equal(spec.retries, 1);
  assert.match(spec.error, /retried/);
});
