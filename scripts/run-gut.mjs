import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ARTIFACTS_DIR,
  ROOT_DIR,
  ensureDir,
  formatLogScanFailures,
  markGodotIgnored,
  resolveGodotBin,
  runProcess,
  scanLogFile,
} from "./lib/godot-cli.mjs";

export const GUT_SUITES = {
  smoke: {
    dir: "res://test/smoke",
    logName: "gut-smoke.log",
    junitName: "gut-smoke.junit.xml",
  },
  deliberate: {
    dir: "res://test/deliberate",
    logName: "gut-deliberate.log",
    junitName: "gut-deliberate.junit.xml",
  },
};

function errorWithExit(message, exitCode = 1) {
  const error = new Error(message);
  error.exitCode = exitCode;
  return error;
}

export function parseJunitReport(junitPath) {
  const xml = fs.readFileSync(junitPath, "utf8");
  return {
    tests: (xml.match(/<testcase\b/g) ?? []).length,
    failures: (xml.match(/<failure\b/g) ?? []).length,
    errors: (xml.match(/<error\b/g) ?? []).length,
  };
}

function hasImportedGutClasses() {
  try {
    const cache = fs.readFileSync(path.join(ROOT_DIR, ".godot", "global_script_class_cache.cfg"), "utf8");
    return cache.includes("GutTest") && cache.includes("GutMain");
  } catch {
    return false;
  }
}

async function ensureGutClassesImported(echo) {
  if (hasImportedGutClasses()) {
    return;
  }
  ensureDir(ARTIFACTS_DIR);
  markGodotIgnored(ARTIFACTS_DIR);
  const importLogPath = path.join(ARTIFACTS_DIR, "gut-import.log");
  const result = await runProcess(resolveGodotBin(), ["--headless", "--path", ROOT_DIR, "--import"], {
    echo,
    logPath: importLogPath,
  });
  const scan = scanLogFile(importLogPath);
  if (!scan.ok) {
    throw errorWithExit(
      `Godot log scan failed during automatic import (${path.relative(ROOT_DIR, importLogPath)}):\n` +
        formatLogScanFailures(scan),
      1,
    );
  }
  if (result.exitCode !== 0) {
    throw errorWithExit(`Headless import failed with exit code ${result.exitCode} before running GUT.`, result.exitCode);
  }
}

export async function runGut({ suite, logPath, junitPath, echo = true } = {}) {
  const config = GUT_SUITES[suite];
  if (!config) {
    throw errorWithExit(`Unknown GUT suite "${suite}". Use one of: ${Object.keys(GUT_SUITES).join(", ")}.`);
  }

  await ensureGutClassesImported(echo);

  const resolvedLogPath = logPath ?? path.join(ARTIFACTS_DIR, config.logName);
  const resolvedJunitPath = junitPath ?? path.join(ARTIFACTS_DIR, config.junitName);
  ensureDir(path.dirname(resolvedLogPath));
  ensureDir(path.dirname(resolvedJunitPath));
  markGodotIgnored(ARTIFACTS_DIR);
  fs.rmSync(resolvedJunitPath, { force: true });

  const relativeJunit = path.relative(ROOT_DIR, resolvedJunitPath).split(path.sep).join("/");
  const args = [
    "--headless",
    "--path",
    ROOT_DIR,
    "-s",
    "addons/gut/gut_cmdln.gd",
    `-gdir=${config.dir}`,
    "-ginclude_subdirs",
    "-gexit",
    `-gjunit_xml_file=res://${relativeJunit}`,
  ];

  const result = await runProcess(resolveGodotBin(), args, {
    logPath: resolvedLogPath,
    echo,
  });
  const scan = scanLogFile(resolvedLogPath);

  if (!fs.existsSync(resolvedJunitPath)) {
    throw errorWithExit(
      `GUT did not write a JUnit report at ${resolvedJunitPath} (exit ${result.exitCode}).`,
      result.exitCode || 1,
    );
  }

  const report = parseJunitReport(resolvedJunitPath);

  if (suite === "smoke") {
    if (!scan.ok) {
      throw errorWithExit(`Godot log scan failed:\n${formatLogScanFailures(scan)}`, 1);
    }
    if (result.exitCode !== 0) {
      throw errorWithExit(`GUT smoke suite failed with exit code ${result.exitCode}.`, result.exitCode);
    }
    if (report.tests === 0) {
      throw errorWithExit("GUT smoke suite ran zero tests; zero tests is a failure, not a pass.", 1);
    }
    if (report.failures + report.errors > 0) {
      throw errorWithExit(
        `GUT smoke suite reported ${report.failures} failure(s) and ${report.errors} error(s).`,
        1,
      );
    }
  }

  if (suite === "deliberate") {
    if (result.exitCode === 0) {
      throw errorWithExit("The deliberate-failure suite unexpectedly exited 0.", 1);
    }
    if (report.failures + report.errors === 0) {
      throw errorWithExit("The deliberate-failure suite exited non-zero but produced no failure in its report.", 1);
    }
  }

  return {
    ...result,
    suite,
    logPath: resolvedLogPath,
    junitPath: resolvedJunitPath,
    report,
    scan,
  };
}

async function main() {
  const suite = process.argv[2];
  if (!suite) {
    console.error("Usage: node scripts/run-gut.mjs <smoke|deliberate>");
    process.exit(2);
  }
  try {
    const result = await runGut({ suite });
    console.log(
      `\nGUT ${suite}: ${result.report.tests} test(s), ${result.report.failures} failure(s), ` +
        `${result.report.errors} error(s); exit ${result.exitCode}.`,
    );
    console.log(`Log: ${path.relative(ROOT_DIR, result.logPath).split(path.sep).join("/")}`);
    console.log(`JUnit: ${path.relative(ROOT_DIR, result.junitPath).split(path.sep).join("/")}`);
    process.exit(suite === "deliberate" ? result.exitCode || 1 : 0);
  } catch (error) {
    console.error(`\n${error.message}`);
    process.exit(error.exitCode ?? 1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}