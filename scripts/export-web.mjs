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

function assertSafeBuildDir(root, buildDir) {
  const allowedRoots = [path.join(root, "build"), path.join(root, "artifacts", "verify")];
  const safe = allowedRoots.some((base) => buildDir.startsWith(`${base}${path.sep}`));
  if (!safe) {
    throw errorWithExit("Refusing to export into an unsafe build directory (must be under build/ or artifacts/verify/).", 1);
  }
}

export async function exportWeb({
  logPath,
  echo = true,
  preset = "Web",
  buildDir = WEB_BUILD_DIR,
  mode = "release",
  root = ROOT_DIR,
  env = process.env,
} = {}) {
  if (preset === "WebVerify" && mode !== "debug") {
    throw errorWithExit("WebVerify is a debug-only verification preset; never export it in release mode.", 1);
  }
  const resolvedRoot = path.resolve(root);
  const resolvedLogPath = logPath ?? path.join(ARTIFACTS_DIR, "export.log");
  const resolvedBuildDir = path.resolve(buildDir);
  assertSafeBuildDir(resolvedRoot, resolvedBuildDir);
  ensureDir(path.dirname(resolvedLogPath));
  fs.rmSync(resolvedBuildDir, { recursive: true, force: true });
  ensureDir(resolvedBuildDir);
  markGodotIgnored(path.dirname(resolvedBuildDir));

  const relativeOutput = path
    .relative(resolvedRoot, path.join(resolvedBuildDir, "index.html"))
    .split(path.sep)
    .join("/");
  const exportFlag = mode === "debug" ? "--export-debug" : "--export-release";
  const args = ["--headless", "--path", resolvedRoot, exportFlag, preset, relativeOutput];

  const result = await runProcess(resolveGodotBin(env), args, {
    logPath: resolvedLogPath,
    echo,
    env,
    cwd: resolvedRoot,
  });
  const scan = scanLogFile(resolvedLogPath);

  if (!scan.ok) {
    throw errorWithExit(`Godot log scan failed during web export:\n${formatLogScanFailures(scan)}`, 1);
  }
  if (result.exitCode !== 0) {
    throw errorWithExit(`Web export failed with exit code ${result.exitCode}.`, result.exitCode);
  }

  const requiredFiles = [
    "index.html",
    "index.js",
    "index.wasm",
    "index.pck",
    "index.audio.worklet.js",
    "index.audio.position.worklet.js",
    "index.png",
    "index.icon.png",
    "index.apple-touch-icon.png",
  ];
  const missing = requiredFiles.filter((name) => !fs.existsSync(path.join(resolvedBuildDir, name)));
  if (missing.length > 0) {
    throw errorWithExit(`Web export is incomplete; missing: ${missing.join(", ")}.`, 1);
  }

  return {
    ...result,
    logPath: resolvedLogPath,
    buildDir: resolvedBuildDir,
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