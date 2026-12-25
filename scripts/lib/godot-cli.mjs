import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const ARTIFACTS_DIR = path.join(ROOT_DIR, "artifacts", "s0a");
export const WEB_BUILD_DIR = path.join(ROOT_DIR, "build", "web");

export const GODOT_VERSION_PIN = "4.7.2";
export const GODOT_VERSION_PREFIX = "4.7.2.stable.official";

// Exact warning/error substrings that have been reviewed and documented as benign.
// Reason: GUT 9.7.1 GUI theme/font resources were authored with different UIDs
// than Godot generates for the vendored font imports; Godot falls back to the
// text path and loads the fonts successfully. See docs/development-environment.md.
export const ALLOWED_GODOT_LOG_LINES = [
  "WARNING: res://addons/gut/gui/GutSceneTheme.tres:3 - ext_resource, invalid UID: uid://c6c7gnx36opr0 - using text path instead: res://addons/gut/fonts/AnonymousPro-Regular.ttf",
  "WARNING: res://addons/gut/gui/NormalGui.tscn:5 - ext_resource, invalid UID: uid://bnh0lslf4yh87 - using text path instead: res://addons/gut/fonts/CourierPrime-Regular.ttf",
  "WARNING: res://addons/gut/gui/MinGui.tscn:4 - ext_resource, invalid UID: uid://bnh0lslf4yh87 - using text path instead: res://addons/gut/fonts/CourierPrime-Regular.ttf",
];

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

export function markGodotIgnored(dir) {
  ensureDir(dir);
  fs.writeFileSync(path.join(dir, ".gdignore"), "", "utf8");
}

export function normalizeBinPath(value) {
  let result = value.trim().replace(/^"(.*)"$/, "$1");
  if (process.platform === "win32" && /^\/[a-zA-Z]\//.test(result)) {
    result = `${result[1].toUpperCase()}:/${result.slice(3)}`;
  }
  return result;
}

export function resolveGodotBin(env = process.env) {
  const configured = env.GODOT_BIN?.trim();
  if (!configured) {
    return "godot";
  }
  const resolved = normalizeBinPath(configured);
  if (!fs.existsSync(resolved)) {
    throw new Error(
      `GODOT_BIN does not exist: ${resolved}. Set it to the pinned Godot ${GODOT_VERSION_PIN}-stable executable.`,
    );
  }
  return resolved;
}

export function runProcess(command, args, { cwd = ROOT_DIR, env = process.env, logPath, echo = true } = {}) {
  if (logPath) {
    ensureDir(path.dirname(logPath));
  }

  return new Promise((resolve, reject) => {
    const stdoutChunks = [];
    const stderrChunks = [];
    let logStream = null;

    if (logPath) {
      logStream = fs.createWriteStream(logPath, { encoding: "utf8" });
      logStream.on("error", reject);
    }

    let child;
    try {
      child = spawn(command, args, {
        cwd,
        env,
        shell: false,
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      });
    } catch (error) {
      logStream?.end();
      reject(new Error(`Could not start ${command}: ${error.message}`));
      return;
    }

    const handleOutput = (chunk, stream, chunks) => {
      chunks.push(chunk);
      if (echo) {
        stream.write(chunk);
      }
      logStream?.write(chunk);
    };

    child.stdout.on("data", (chunk) => handleOutput(chunk, process.stdout, stdoutChunks));
    child.stderr.on("data", (chunk) => handleOutput(chunk, process.stderr, stderrChunks));

    child.on("error", (error) => {
      logStream?.end();
      if (error.code === "ENOENT") {
        reject(
          new Error(
            `Godot executable not found (${command}). Install Godot ${GODOT_VERSION_PIN}-stable and set GODOT_BIN.`,
          ),
        );
        return;
      }
      reject(new Error(`Could not run ${command}: ${error.message}`));
    });

    child.on("close", (exitCode, signal) => {
      const finish = () =>
        resolve({
          command,
          args,
          exitCode: exitCode ?? 1,
          signal,
          stdout: Buffer.concat(stdoutChunks).toString("utf8"),
          stderr: Buffer.concat(stderrChunks).toString("utf8"),
          logPath,
        });
      if (logStream) {
        logStream.end(finish);
      } else {
        finish();
      }
    });
  });
}

export async function readGodotVersion({ logPath, echo = true } = {}) {
  const godotBin = resolveGodotBin();
  const result = await runProcess(godotBin, ["--version"], { logPath, echo });
  const output = `${result.stdout}\n${result.stderr}`;
  const versionLine = output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0);

  if (result.exitCode !== 0 || !versionLine) {
    const error = new Error(`Could not read the Godot version (exit ${result.exitCode}).`);
    error.exitCode = result.exitCode || 1;
    throw error;
  }

  if (!versionLine.startsWith(GODOT_VERSION_PREFIX)) {
    const error = new Error(
      `Godot version mismatch: expected a version starting with "${GODOT_VERSION_PREFIX}", got "${versionLine}".`,
    );
    error.exitCode = 1;
    throw error;
  }

  return { ...result, versionLine };
}

export function scanGodotLog(text, allowlist = ALLOWED_GODOT_LOG_LINES) {
  const blocking = [];
  const allowed = [];
  const lines = text.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const isScriptError = /SCRIPT ERROR:/.test(line);
    const isEngineDiagnostic = /^\s*(?:ERROR|WARNING):\s*/.test(line);
    const isParseFailure = /(?:Parse Error:|Failed to load script)/.test(line);
    if (!isScriptError && !isEngineDiagnostic && !isParseFailure) {
      continue;
    }

    const entry = { line: index + 1, text: line.trim() };
    if (allowlist.some((allowedText) => line.includes(allowedText))) {
      allowed.push(entry);
    } else {
      blocking.push(entry);
    }
  }

  return { ok: blocking.length === 0, blocking, allowed };
}

export function scanLogFile(filePath, allowlist = ALLOWED_GODOT_LOG_LINES) {
  if (!fs.existsSync(filePath)) {
    return { ok: false, blocking: [{ line: 0, text: `Log file missing: ${filePath}` }], allowed: [] };
  }
  return scanGodotLog(fs.readFileSync(filePath, "utf8"), allowlist);
}

export function formatLogScanFailures(scan) {
  return scan.blocking.map((entry) => `  line ${entry.line}: ${entry.text}`).join("\n");
}

export function writeJsonFile(filePath, value) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}