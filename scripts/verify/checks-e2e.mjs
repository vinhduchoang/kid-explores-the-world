import path from "node:path";
import { scanReleaseArtifacts } from "./bridge-exclusion.mjs";
import {
  classifyPlaywrightFailure,
  runPlaywrightSpec,
} from "./playwright-runner.mjs";

const E2E_IDS = ["E2E-HARNESS-SINK-001", "E2E-HARNESS-SINK-002"];
const BRIDGE_ID = "LINT-HARNESS-BRIDGE-001";

function unique(values) {
  return [...new Set(values)];
}

function firstLine(text) {
  return String(text ?? "").split(/\r?\n/).find((line) => line.trim()) ?? "";
}

export function browserFailure(playwrightResult, expectedIds) {
  if (playwrightResult.specs.length === 0) {
    return { code: "MISSING_ARTIFACT", message: firstLine(playwrightResult.errorText) || "Playwright produced no tests" };
  }
  if (playwrightResult.ids.untagged > 0) {
    return { code: "UNEXPECTED_TEST_ID", message: `${playwrightResult.ids.untagged} Playwright test(s) have no registered test ID` };
  }
  if (playwrightResult.tests.skipped > 0) {
    return { code: "TEST_FAILURE", message: `${playwrightResult.tests.skipped} Playwright test(s) skipped or pending` };
  }
  if (playwrightResult.tests.executed === 0) {
    return { code: "ZERO_TESTS", message: "Playwright executed zero tests" };
  }
  if (playwrightResult.ids.missing.length > 0) {
    return { code: "MISSING_TEST_ID", message: `Missing tests: ${playwrightResult.ids.missing.join(", ")}` };
  }
  if (playwrightResult.ids.unexpected.length > 0 || playwrightResult.ids.duplicated.length > 0) {
    return { code: "UNEXPECTED_TEST_ID", message: "Unexpected or duplicate Playwright test IDs" };
  }
  if (playwrightResult.tests.failed > 0 || playwrightResult.exitCode !== 0) {
    return {
      code: classifyPlaywrightFailure(playwrightResult.errorText),
      message: firstLine(playwrightResult.errorText) || "Playwright check failed",
    };
  }
  if ((playwrightResult.retries ?? 0) > 0) {
    return { code: "TEST_FAILURE", message: "Playwright retried a test; logic tests must not retry" };
  }
  return null;
}

export async function runE2ECheck(ctx, debugBuildDir) {
  const pw = await runPlaywrightSpec({
    ctx,
    id: "l2-e2e-bridge",
    specFile: "pilot-flow.spec.mjs",
    buildDir: debugBuildDir,
    expectedIds: E2E_IDS,
  });
  const fail = browserFailure(pw, E2E_IDS);
  return {
    status: fail ? "fail" : "pass",
    failure: fail,
    test_ids: unique(pw.testResults.map((entry) => entry.id)),
    test_results: pw.testResults,
    tests: pw.tests,
    artifacts: ctx.allArtifacts(pw.dir),
  };
}

export async function runSecBridgeRelease(ctx, releaseBuildDir) {
  const dir = ctx.checkDir("sec-bridge-release");
  const staticScan = scanReleaseArtifacts({ buildDir: releaseBuildDir });
  ctx.writeJson(path.join(dir, "release-static-scan.json"), staticScan);
  const pw = await runPlaywrightSpec({
    ctx,
    id: "sec-bridge-release",
    specFile: "release-bridge.spec.mjs",
    buildDir: releaseBuildDir,
    expectedIds: [BRIDGE_ID],
  });
  let fail = null;
  if (!staticScan.ok) {
    fail = {
      code: "BRIDGE_PRESENT_IN_RELEASE",
      message: "Release artifacts contain debug bridge or pilot tokens",
      details: staticScan.issues.slice(0, 5).map((issue) => issue.message),
    };
  } else {
    fail = browserFailure(pw, [BRIDGE_ID]);
  }
  let testResults = pw.testResults;
  let tests = pw.tests;
  if (!staticScan.ok && tests.executed > 0) {
    testResults = testResults.map((entry) => ({ ...entry, status: "failed" }));
    tests = { ...tests, passed: 0, failed: tests.executed };
  }
  return {
    status: fail ? "fail" : "pass",
    failure: fail,
    test_ids: unique(testResults.map((entry) => entry.id)),
    test_results: testResults,
    tests,
    artifacts: ctx.allArtifacts(dir),
  };
}
