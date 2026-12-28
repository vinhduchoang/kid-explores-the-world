import fs from "node:fs";
import path from "node:path";
import { runProcess } from "../lib/godot-cli.mjs";
import { countsFromResults, parsePlaywrightJson } from "./test-results.mjs";

function validateIds(specs, expectedIds) {
  const found = specs.map((spec) => spec.id).filter(Boolean);
  const missing = expectedIds.filter((id) => !found.includes(id));
  const unexpected = found.filter((id) => !expectedIds.includes(id));
  const duplicated = expectedIds.filter((id) => found.filter((value) => value === id).length > 1);
  const untagged = specs.filter((spec) => !spec.id).length;
  return { found, missing, unexpected, duplicated, untagged };
}

export function classifyPlaywrightFailure(errorText) {
  const text = String(errorText ?? "");
  if (/__lanternVerify|debug bridge/i.test(text)) return "BRIDGE_PRESENT_IN_RELEASE";
  if (/requests outside the local static server|external request|failed network requests/i.test(text)) {
    return "EXTERNAL_REQUEST";
  }
  if (/console (?:errors|warnings)|uncaught page errors/i.test(text)) return "CONSOLE_ERROR";
  return "TEST_FAILURE";
}

export async function runPlaywrightSpec({
  ctx,
  id,
  specFile,
  buildDir,
  expectedIds,
  extraEnv = {},
}) {
  const dir = ctx.checkDir(id);
  const logPath = path.join(dir, "playwright.log");
  const jsonPath = path.join(dir, "playwright.json");
  const outputDir = path.join(dir, "playwright-output");
  const artifactDir = path.join(dir, "artifacts");
  fs.mkdirSync(artifactDir, { recursive: true });
  fs.rmSync(jsonPath, { force: true });
  const playwrightCli = path.join(ctx.root, "node_modules", "@playwright", "test", "cli.js");
  const env = {
    ...ctx.env,
    VERIFY_BUILD_DIR: buildDir,
    VERIFY_ARTIFACT_DIR: artifactDir,
    VERIFY_PLAYWRIGHT_JSON: jsonPath,
    VERIFY_PLAYWRIGHT_OUTPUT: outputDir,
    ...extraEnv,
  };
  const result = await runProcess(
    process.execPath,
    [playwrightCli, "test", "--config", "verification/e2e/playwright.config.mjs", specFile],
    { logPath, echo: false, env, cwd: ctx.root },
  );
  if (!fs.existsSync(jsonPath)) {
    return {
      dir,
      logPath,
      jsonPath,
      exitCode: result.exitCode,
      specs: [],
      testResults: [],
      tests: { executed: 0, passed: 0, failed: 0, skipped: 0 },
      ids: validateIds([], expectedIds),
      errorText: `Playwright produced no JSON report (exit ${result.exitCode})`,
    };
  }
  const parsed = parsePlaywrightJson(JSON.parse(fs.readFileSync(jsonPath, "utf8")));
  const testResults = parsed.specs
    .filter((spec) => spec.id)
    .map((spec) => ({ id: spec.id, status: spec.status }));
  const errorText = parsed.specs.map((spec) => spec.error).filter(Boolean).join("\n");
  return {
    dir,
    logPath,
    jsonPath,
    exitCode: result.exitCode,
    specs: parsed.specs,
    testResults,
    tests: countsFromResults(parsed.specs),
    ids: validateIds(parsed.specs, expectedIds),
    retries: parsed.specs.reduce((sum, spec) => sum + spec.retries, 0),
    errorText,
  };
}
