import fs from "node:fs";
import path from "node:path";
import {
  ARTIFACTS_DIR,
  GODOT_VERSION_PIN,
  ROOT_DIR,
  WEB_BUILD_DIR,
  ensureDir,
  formatLogScanFailures,
  markGodotIgnored,
  readGodotVersion,
  resolveGodotBin,
  runProcess,
  scanLogFile,
  writeJsonFile,
} from "./lib/godot-cli.mjs";
import { runGut } from "./run-gut.mjs";
import { exportWeb } from "./export-web.mjs";

const SUMMARY_PATH = path.join(ARTIFACTS_DIR, "check-summary.json");

function relativeToRoot(filePath) {
  return path.relative(ROOT_DIR, filePath).split(path.sep).join("/");
}

async function main() {
  const startedAt = new Date().toISOString();
  fs.rmSync(ARTIFACTS_DIR, { recursive: true, force: true });
  fs.rmSync(WEB_BUILD_DIR, { recursive: true, force: true });
  ensureDir(ARTIFACTS_DIR);
  markGodotIgnored(ARTIFACTS_DIR);
  markGodotIgnored(path.join(ROOT_DIR, "build"));

  console.log("S0a bootstrap check (not the S0b verify harness)");
  console.log(`Godot pin: ${GODOT_VERSION_PIN}-stable\n`);

  const steps = [];
  let godotVersion = null;
  let failure = null;

  const runStep = async (name, command, logName, action) => {
    const logPath = path.join(ARTIFACTS_DIR, logName);
    const entry = {
      name,
      command,
      status: "fail",
      exitCode: null,
      log: relativeToRoot(logPath),
      logScan: null,
      details: {},
    };
    steps.push(entry);

    try {
      const outcome = await action(logPath, entry);
      Object.assign(entry, outcome, { status: "pass" });
      console.log(`[${steps.length}/5] ${name}: PASS`);
    } catch (error) {
      entry.error = error.message;
      console.error(`[${steps.length}/5] ${name}: FAIL`);
      throw error;
    }
  };

  try {
    await runStep(
      "Godot version",
      "godot --version",
      "godot-version.log",
      async (logPath, entry) => {
        const result = await readGodotVersion({ logPath });
        entry.exitCode = result.exitCode;
        godotVersion = result.versionLine;
        const scan = scanLogFile(logPath);
        if (!scan.ok) {
          throw new Error(`Godot version log scan failed:\n${formatLogScanFailures(scan)}`);
        }
        return {
          logScan: scan,
          details: { version: result.versionLine },
        };
      },
    );

    await runStep(
      "Headless import",
      "godot --headless --path . --import",
      "import.log",
      async (logPath, entry) => {
        const result = await runProcess(resolveGodotBin(), ["--headless", "--path", ROOT_DIR, "--import"], {
          logPath,
        });
        entry.exitCode = result.exitCode;
        const scan = scanLogFile(logPath);
        if (!scan.ok) {
          throw new Error(`Godot import log scan failed:\n${formatLogScanFailures(scan)}`);
        }
        if (result.exitCode !== 0) {
          throw new Error(`Headless import exited ${result.exitCode}.`);
        }
        return { logScan: scan };
      },
    );

    await runStep(
      "GUT headless smoke test",
      "godot --headless --path . -s addons/gut/gut_cmdln.gd -gdir=res://test/smoke -ginclude_subdirs -gexit -gjunit_xml_file=res://artifacts/s0a/gut-smoke.junit.xml",
      "gut-smoke.log",
      async (logPath, entry) => {
        const junitPath = path.join(ARTIFACTS_DIR, "gut-smoke.junit.xml");
        const result = await runGut({ suite: "smoke", logPath, junitPath });
        entry.exitCode = result.exitCode;
        return {
          logScan: result.scan,
          details: {
            tests: result.report.tests,
            failures: result.report.failures,
            errors: result.report.errors,
            junit: relativeToRoot(junitPath),
          },
        };
      },
    );

    await runStep(
      "Web export",
      "godot --headless --path . --export-release Web build/web/index.html",
      "export.log",
      async (logPath, entry) => {
        const result = await exportWeb({ logPath });
        entry.exitCode = result.exitCode;
        return {
          logScan: result.scan,
          details: {
            buildDir: relativeToRoot(result.buildDir),
            files: ["index.html", "index.js", "index.wasm", "index.pck"],
          },
        };
      },
    );

    await runStep(
      "Playwright web smoke",
      "playwright test --config test/web/playwright.config.mjs",
      "playwright.log",
      async (logPath, entry) => {
        const playwrightCli = path.join(ROOT_DIR, "node_modules", "@playwright", "test", "cli.js");
        if (!fs.existsSync(playwrightCli)) {
          throw new Error('Playwright is not installed. Run "npm ci" and "npx playwright install chromium".');
        }

        const result = await runProcess(
          process.execPath,
          [playwrightCli, "test", "--config", "test/web/playwright.config.mjs"],
          { logPath },
        );
        entry.exitCode = result.exitCode;
        if (result.exitCode !== 0) {
          throw new Error(`Playwright smoke failed with exit code ${result.exitCode}.`);
        }

        const screenshotPath = path.join(ARTIFACTS_DIR, "web-smoke.png");
        if (!fs.existsSync(screenshotPath) || fs.statSync(screenshotPath).size === 0) {
          throw new Error(`Playwright finished without writing ${relativeToRoot(screenshotPath)}.`);
        }

        return {
          details: {
            screenshot: relativeToRoot(screenshotPath),
            externalRequests: 0,
            consoleErrors: 0,
            pageErrors: 0,
          },
        };
      },
    );
  } catch (error) {
    failure = error;
  }

  const summary = {
    kind: "s0a-bootstrap-check",
    note: "S0a environment bootstrap evidence only; not the S0b verify report contract.",
    startedAt,
    finishedAt: new Date().toISOString(),
    godotVersion,
    result: failure ? "fail" : "pass",
    steps,
    error: failure?.message ?? null,
  };
  writeJsonFile(SUMMARY_PATH, summary);

  console.log("");
  if (failure) {
    console.error(`RESULT: FAIL — ${failure.message}`);
    console.error(`Summary: ${relativeToRoot(SUMMARY_PATH)}`);
    process.exit(failure.exitCode ?? 1);
  }

  console.log(`RESULT: PASS`);
  console.log(`Summary: ${relativeToRoot(SUMMARY_PATH)}`);
  console.log(`Artifacts: ${relativeToRoot(ARTIFACTS_DIR)}/`);
  process.exit(0);
}

await main();