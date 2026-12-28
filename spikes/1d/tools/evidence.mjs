import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ROOT_DIR, ensureDir, writeJsonFile } from "../../../scripts/lib/godot-cli.mjs";

export const EVIDENCE_KINDS = ["measured", "emulated", "proxy", "manual", "unverified"];
export const STATUSES = ["pass", "fail", "unknown"];
const DIRECT_ONLY_DEVICE_CLASSES = new Set(["mobile", "ios", "real-network"]);

export function sanitizeText(value, root = ROOT_DIR) {
  const replacements = [root, root.replaceAll("\\", "/"), os.homedir(), os.tmpdir()];
  let text = String(value);
  for (const item of replacements.filter(Boolean).sort((a, b) => b.length - a.length)) {
    const escaped = item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replaceAll("\\\\", "[\\\\/]");
    text = text.replace(new RegExp(escaped, process.platform === "win32" ? "gi" : "g"), "[redacted]");
  }
  return text;
}

export function makeCriterion({
  id,
  target,
  value,
  kind,
  status,
  samples = null,
  deviceClass = "desktop-chromium",
  reason,
  limitation = null,
}) {
  const criterion = {
    id,
    target,
    value,
    kind,
    status,
    samples,
    deviceClass,
    reason,
    limitation,
  };
  validateCriterion(criterion);
  return criterion;
}

export function validateCriterion(criterion) {
  for (const field of ["id", "target", "kind", "status", "deviceClass", "reason"]) {
    if (criterion[field] === undefined || criterion[field] === null || criterion[field] === "") {
      throw new Error(`Criterion ${criterion.id ?? "<missing id>"} is missing ${field}.`);
    }
  }
  if (criterion.value === undefined) {
    throw new Error(`Criterion ${criterion.id} is missing a value.`);
  }
  if (!EVIDENCE_KINDS.includes(criterion.kind)) {
    throw new Error(`Criterion ${criterion.id} has invalid evidence kind ${criterion.kind}.`);
  }
  if (!STATUSES.includes(criterion.status)) {
    throw new Error(`Criterion ${criterion.id} has invalid status ${criterion.status}.`);
  }
  if (criterion.kind === "unverified" && criterion.status !== "unknown") {
    throw new Error(`Criterion ${criterion.id}: unverified evidence cannot be ${criterion.status}.`);
  }
  if (criterion.status === "pass" && criterion.kind !== "measured") {
    throw new Error(`Criterion ${criterion.id}: only direct measurement can pass.`);
  }
  if (
    criterion.status === "pass" &&
    DIRECT_ONLY_DEVICE_CLASSES.has(criterion.deviceClass) &&
    criterion.kind !== "measured"
  ) {
    throw new Error(`Criterion ${criterion.id}: proxy evidence cannot pass ${criterion.deviceClass}.`);
  }
  if (criterion.samples !== null && (!Number.isInteger(criterion.samples) || criterion.samples < 0)) {
    throw new Error(`Criterion ${criterion.id} has invalid sample count.`);
  }
  if (criterion.samples === 0 && criterion.status !== "unknown") {
    throw new Error(`Criterion ${criterion.id}: zero samples cannot be ${criterion.status}.`);
  }
  return true;
}

export function describeSamples(values) {
  const samples = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (samples.length === 0) {
    return { count: 0, min: null, p50: null, p95: null, max: null, mean: null };
  }
  const at = (q) => samples[Math.min(samples.length - 1, Math.floor(q * (samples.length - 1)))];
  return {
    count: samples.length,
    min: samples[0],
    p50: at(0.5),
    p95: at(0.95),
    max: samples[samples.length - 1],
    mean: samples.reduce((a, b) => a + b, 0) / samples.length,
  };
}

export function sha256File(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

export function hashTree(dir) {
  const entries = [];
  const walk = (current) => {
    for (const name of fs.readdirSync(current).sort()) {
      const full = path.join(current, name);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        walk(full);
      } else if (stat.isFile()) {
        entries.push([path.relative(dir, full).replaceAll("\\", "/"), sha256File(full)]);
      }
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  const digest = crypto.createHash("sha256").update(JSON.stringify(entries)).digest("hex");
  return { digest, files: entries.length };
}

export function newRunId() {
  const stamp = new Date().toISOString().replace(/[-:.]/g, "");
  return `${stamp}-${crypto.randomBytes(2).toString("hex")}`;
}

export function parseRunArg(argv = process.argv.slice(2)) {
  const index = argv.indexOf("--run-dir");
  return index >= 0 ? path.resolve(argv[index + 1]) : null;
}

export function openRun({ spike, runDir = null, root = ROOT_DIR } = {}) {
  const base = path.join(root, "artifacts", "spikes", "1d");
  const resolved = runDir ?? path.join(base, newRunId());
  for (const dir of [path.join(root, "artifacts"), path.join(root, "artifacts", "spikes"), base, resolved]) {
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, ".gdignore"), "", "utf8");
  }
  const run = {
    spike,
    id: path.basename(resolved),
    root,
    dir: resolved,
    dirFor(name) {
      const target = path.join(resolved, name);
      ensureDir(target);
      return target;
    },
    writeJson(relativePath, value) {
      const target = path.join(resolved, relativePath);
      writeJsonFile(target, value);
      return target;
    },
    environment(extra = {}) {
      return {
        capturedAt: new Date().toISOString(),
        hostPlatform: process.platform,
        osRelease: os.release(),
        arch: process.arch,
        cpuModel: os.cpus()[0]?.model ?? "unknown",
        totalMemoryBytes: os.totalmem(),
        node: process.version,
        ...extra,
      };
    },
  };
  return run;
}

export function localOnly(requestUrl, origin) {
  try {
    return new URL(requestUrl, origin).origin === origin;
  } catch {
    return false;
  }
}
