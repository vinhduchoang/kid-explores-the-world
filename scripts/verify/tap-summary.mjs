export function summarizeTap(text, expectedCount) {
  const number = (label) => Number(String(text).match(new RegExp(`^# ${label} (\\d+)$`, "m"))?.[1] ?? 0);
  const total = number("tests");
  const passed = number("pass");
  const failed = number("fail");
  const skipped = number("skipped");
  const todo = number("todo");
  const cancelled = number("cancelled");
  const nonPassed = skipped + todo + cancelled;
  const tests = { executed: passed + failed, passed, failed, skipped: nonPassed };
  let failure = null;
  if (failed > 0) failure = { code: "TEST_FAILURE", message: `Harness tests: ${failed} failed` };
  else if (nonPassed > 0) {
    failure = {
      code: "TEST_FAILURE",
      message: `Harness tests: ${skipped} skipped, ${todo} todo, ${cancelled} cancelled`,
    };
  } else if (total === 0 || tests.executed === 0) {
    failure = { code: "ZERO_TESTS", message: "Harness self-tests executed zero tests" };
  } else if (total !== expectedCount) {
    failure = { code: "TEST_FAILURE", message: `Expected ${expectedCount} harness tests; got ${total}` };
  } else if (passed !== total || tests.executed !== total) {
    failure = { code: "TEST_FAILURE", message: `Only ${passed} of ${total} harness tests passed` };
  }
  return { tests, failure, counts: { total, passed, failed, skipped, todo, cancelled } };
}
