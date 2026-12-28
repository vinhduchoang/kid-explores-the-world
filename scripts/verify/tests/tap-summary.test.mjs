import test from "node:test";
import assert from "node:assert/strict";
import { summarizeTap } from "../tap-summary.mjs";

function tap({ tests, pass, fail = 0, skipped = 0, todo = 0, cancelled = 0 }) {
  return `# tests ${tests}\n# pass ${pass}\n# fail ${fail}\n# skipped ${skipped}\n# todo ${todo}\n# cancelled ${cancelled}\n`;
}

test("a complete passing TAP summary passes", () => {
  const result = summarizeTap(tap({ tests: 5, pass: 5 }), 5);
  assert.equal(result.failure, null);
  assert.deepEqual(result.tests, { executed: 5, passed: 5, failed: 0, skipped: 0 });
});

test("todo and cancelled tests fail even when Node exits 0 with no failures", () => {
  const todo = summarizeTap(tap({ tests: 5, pass: 4, todo: 1 }), 5);
  assert.equal(todo.failure.code, "TEST_FAILURE");
  assert.match(todo.failure.message, /1 todo/);
  const cancelled = summarizeTap(tap({ tests: 5, pass: 4, cancelled: 1 }), 5);
  assert.equal(cancelled.failure.code, "TEST_FAILURE");
});

test("a passing count below the expected total fails", () => {
  assert.equal(summarizeTap(tap({ tests: 4, pass: 4 }), 5).failure.code, "TEST_FAILURE");
  assert.equal(summarizeTap(tap({ tests: 5, pass: 4 }), 5).failure.code, "TEST_FAILURE");
});
