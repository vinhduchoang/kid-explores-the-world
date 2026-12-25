import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ARTIFACTS_DIR,
  ROOT_DIR,
  WEB_BUILD_DIR,
  ensureDir,
  formatLogScanFailures,
  markGodotIgnored,
  resolveGodotBin,
  runProcess,
  scanLogFile,
} from "./lib/godot-cli.mjs";

function errorWithExit(message, exitCode = 1) {
  const error = new Error(message);
  error.exitCode = exitCode;
  return error;
}

export async function exportWeb({ logPath, echo = true } = {}) {
  const resolvedLogPath = logPath ?? path.join(ARTIFACTS_DIR, "export.log");
  ensureDir(path.dirname(resolvedLogPath));
  fs.rmSync(WEB_BUILD_DIR, { recursive: true, force: true });
  ensureDir(WEB_BUILD_DIR);
  markGodotIgnored(path.join(ROOT_DIR, "build"));

  const relativeOutput = path.relative(ROOT_DIR, path.join(WEB_BUILD_DIR, "index.html")).split(path.sep).join("/");
  const args = [
    "--headless",
    "--path",
    ROOT_DIR,
    "--export-release",
    "Web",
    relativeOutput,
  ];

  const result = await runProcess(resolveGodotBin(), args, {
    logPath: resolvedLogPath,
    echo,
  });
  const scan = scanLogFile(resolvedLogPath);

  if (!scan.ok) {
    throw errorWithExit(`Godot log scan failed during web export:\n${formatLogScanFailures(scan)}`, 1);
  }
  if (result.exitCode !== 0) {
    throw errorWithExit(`Web export failed with exit code ${result.exitCode}.`, result.exitCode);
  }

  const requiredFiles = ["index.html", "index.js", "index.wasm", "index.pck"];
  const missing = requiredFiles.filter((name) => !fs.existsSync(path.join(WEB_BUILD_DIR, name)));
  if (missing.length > 0) {
    throw errorWithExit(`Web export is incomplete; missing: ${missing.join(", ")}.`, 1);
  }

  return {
    ...result,
    logPath: resolvedLogPath,
    buildDir: WEB_BUILD_DIR,
    scan,
  };
}

async function main() {
  try {
    const result = await exportWeb();
    console.log(`\nWeb export: ${path.relative(ROOT_DIR, result.buildDir).split(path.sep).join("/")}`);
    console.log(`Log: ${path.relative(ROOT_DIR, result.logPath).split(path.sep).join("/")}`);
    process.exit(0);
  } catch (error) {
    console.error(`\n${error.message}`);
    process.exit(error.exitCode ?? 1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}