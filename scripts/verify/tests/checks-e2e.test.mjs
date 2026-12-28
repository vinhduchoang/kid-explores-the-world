import test from "node:test";
import assert from "node:assert/strict";
import { browserFailure } from "../checks-e2e.mjs";

function result(overrides = {}) {
  return {
    specs: [{ title: "E2E-HARNESS-SINK-001", id: "E2E-HARNESS-SINK-001", status: "passed" }],
    tests: { executed: 1, passed: 1, failed: 0, skipped: 0 },
    ids: { missing: [], unexpected: [], duplicated: [], untagged: 0 },
    exitCode: 0,
    retries: 0,
    errorText: "",
    ...overrides,
  };
}

test("a skipped Playwright test fails the check even when other tests pass", () => {
  const failure = browserFailure(
    result({ tests: { executed: 1, passed: 1, failed: 0, skipped: 1 } }),
    ["E2E-HARNESS-SINK-001", "E2E-HARNESS-SINK-002"],
  );
  assert.equal(failure.code, "TEST_FAILURE");
  assert.match(failure.message, /skipped/);
});

test("an untagged Playwright test fails the check", () => {
  const failure = browserFailure(
    result({
      specs: [
        { title: "E2E-HARNESS-SINK-001", id: "E2E-HARNESS-SINK-001", status: "passed" },
        { title: "leftover debug test", id: null, status: "passed" },
      ],
      tests: { executed: 2, passed: 2, failed: 0, skipped: 0 },
      ids: { missing: [], unexpected: [], duplicated: [], untagged: 1 },
    }),
    ["E2E-HARNESS-SINK-001"],
  );
  assert.equal(failure.code, "UNEXPECTED_TEST_ID");
});
