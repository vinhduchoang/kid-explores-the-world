import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createContext } from "./check-context.mjs";
import {
  runContentValidator,
  runGodotImport,
  runHarnessSelfTests,
  runLogScanProof,
  runSpecLint,
  runToolchain,
  runTraceability,
} from "./checks-static.mjs";
import { runExportCheck, runL0Anchor } from "./checks-godot.mjs";
import { runE2ECheck, runSecBridgeRelease } from "./checks-e2e.mjs";
import {
  createReport,
  finalizeReport,
  makeCheck,
  sanitizeMessage,
  validateReport,
  writeReport,
} from "./report.mjs";

const releaseBuildDir = (ctx) => path.join(ctx.runDir, "build", "release");
const debugBuildDir = (ctx) => path.join(ctx.runDir, "build", "debug");

export const CHECK_DEFINITIONS = [
  { id: "toolchain", layer: "infra", run: runToolchain },
  {
    id: "harness-self-tests",
    layer: "harness",
    requires_tests: true,
    depends_on: ["toolchain"],
    run: runHarnessSelfTests,
  },
  { id: "godot-import", layer: "infra", depends_on: ["toolchain"], run: runGodotImport },
  { id: "spec-lint", layer: "L1", depends_on: ["toolchain"], run: runSpecLint },
  { id: "content-validator", layer: "L1", depends_on: ["toolchain"], run: runContentValidator },
  {
    id: "l0-anchor",
    layer: "L0",
    requires_tests: true,
    depends_on: ["godot-import"],
    run: runL0Anchor,
  },
  {
    id: "build-release",
    layer: "build",
    depends_on: ["toolchain"],
    run: (ctx) => runExportCheck(ctx, { id: "build-release", preset: "Web", mode: "release" }),
  },
  {
    id: "sec-bridge-release",
    layer: "security",
    requires_tests: true,
    depends_on: ["build-release"],
    run: (ctx) => runSecBridgeRelease(ctx, releaseBuildDir(ctx)),
  },
  {
    id: "build-debug",
    layer: "build",
    depends_on: ["toolchain"],
    run: (ctx) => runExportCheck(ctx, { id: "build-debug", preset: "WebVerify", mode: "debug" }),
  },
  {
    id: "l2-e2e-bridge",
    layer: "L2",
    requires_tests: true,
    depends_on: ["build-debug"],
    run: (ctx) => runE2ECheck(ctx, debugBuildDir(ctx)),
  },
  { id: "log-scan-proof", layer: "harness", depends_on: ["toolchain"], run: runLogScanProof },
  {
    id: "traceability",
    layer: "traceability",
    depends_on: ["toolchain"],
    uses_test_results: true,
    run: runTraceability,
  },
];

function readEnvironment(root) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const gutCfg = fs.readFileSync(path.join(root, "addons", "gut", "plugin.cfg"), "utf8");
  const gut = gutCfg.match(/version="([^"]+)"/)?.[1] ?? null;
  return {
    node: process.versions.node,
    godot: null,
    playwright: pkg.devDependencies?.["@playwright/test"] ?? "unknown",
    gut,
  };
}

export function makeRunId(date = new Date()) {
  const stamp = date.toISOString().replace(/[-:.]/g, "");
  return `${stamp}-${crypto.randomBytes(2).toString("hex")}`;
}

function skippedCheck(definition, prerequisites, durationMs) {
  return makeCheck({
    id: definition.id,
    layer: definition.layer,
    requires_tests: Boolean(definition.requires_tests),
    status: "skipped",
    duration_ms: durationMs,
    failure: {
      code: "DEPENDENCY_FAILED",
      message: `Prerequisite did not pass: ${prerequisites.join(", ")}`,
    },
  });
}

function internalFailure(error, root) {
  return {
    code: "INTERNAL_ERROR",
    message: sanitizeMessage(error?.message ?? String(error), root) || "Internal harness error",
  };
}

export async function runVerification({
  root = process.cwd(),
  runId = makeRunId(),
  startedAt = new Date().toISOString(),
  definitions = CHECK_DEFINITIONS,
  buildId = process.env.VERIFY_BUILD_ID || "local-unversioned",
} = {}) {
  const runDir = path.join(root, "artifacts", "verify", runId);
  fs.mkdirSync(runDir, { recursive: true });
  fs.writeFileSync(path.join(runDir, ".gdignore"), "", "utf8");

  const report = createReport({
    runId,
    startedAt,
    buildId,
    environment: readEnvironment(root),
  });
  const ctx = createContext({
    root,
    runDir,
    env: { ...process.env },
    environment: report.environment,
  });
  const statusById = new Map();
  const allTestResults = [];

  for (const definition of definitions) {
    const started = Date.now();
    const prerequisites = (definition.depends_on ?? []).filter((id) => statusById.get(id) !== "pass");
    if (prerequisites.length > 0) {
      const check = skippedCheck(definition, prerequisites, Date.now() - started);
      report.checks.push(check);
      statusById.set(definition.id, check.status);
      continue;
    }

    let check;
    try {
      const partial = definition.uses_test_results
        ? await definition.run(ctx, allTestResults)
        : await definition.run(ctx);
      check = makeCheck({
        id: definition.id,
        layer: definition.layer,
        requires_tests: Boolean(definition.requires_tests),
        duration_ms: Date.now() - started,
        ...partial,
      });
      if (check.status === "fail" && !check.failure) {
        check.failure = { code: "TEST_FAILURE", message: "Check reported failure without a failure code" };
      }
      if (check.status === "pass" && check.failure) check.failure = null;
      if (check.failure) {
        check.failure.message = sanitizeMessage(check.failure.message, root);
        if (check.failure.details) {
          check.failure.details = check.failure.details.map((detail) => sanitizeMessage(detail, root));
        }
      }
      allTestResults.push(...check.test_results);
      if (partial.traceability_artifact) report.traceability_artifact = partial.traceability_artifact;
    } catch (error) {
      check = makeCheck({
        id: definition.id,
        layer: definition.layer,
        requires_tests: Boolean(definition.requires_tests),
        duration_ms: Date.now() - started,
        status: "fail",
        failure: internalFailure(error, root),
      });
    }
    report.checks.push(check);
    statusById.set(definition.id, check.status);
  }

  finalizeReport(report, { finishedAt: new Date().toISOString() });
  const validation = validateReport(report);
  if (!validation.valid) {
    throw new Error(`Generated report failed its contract: ${validation.errors.join("; ")}`);
  }
  writeReport(runDir, report);
  return { report, runDir };
}

export function formatSummary(report) {
  const lines = report.checks.map(
    (check) => `[${check.status.toUpperCase()}] ${check.id} (${check.duration_ms} ms)${check.failure ? ` — ${check.failure.code}: ${check.failure.message}` : ""}`,
  );
  lines.push(
    `RESULT: ${report.result.toUpperCase()} — ${report.summary.checks_passed}/${report.summary.checks_total} checks passed, ` +
      `${report.summary.tests_executed} test(s) executed, ${report.summary.tests_failed} failed, exit ${report.exit_code}.`,
  );
  return lines.join("\n");
}
