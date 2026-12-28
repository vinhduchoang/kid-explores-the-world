import fs from "node:fs";
import path from "node:path";

export const BRIDGE_TOKENS = [
  "verification/",
  "__lanternVerify",
  "S0B_HARNESS_PILOT",
  "verify_bridge.gd",
  "verification/bridge",
  "verification/pilot",
];

function walkFiles(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, found);
    else if (entry.isFile()) found.push(full);
  }
  return found;
}

export function findBridgeTokens(filePath, tokens = BRIDGE_TOKENS) {
  const data = fs.readFileSync(filePath);
  const hits = [];
  for (const token of tokens) {
    if (data.includes(Buffer.from(token, "utf8"))) hits.push(token);
  }
  return hits;
}

export function scanReleaseArtifacts({ buildDir, tokens = BRIDGE_TOKENS }) {
  if (!buildDir || !fs.existsSync(buildDir)) {
    return {
      ok: false,
      scannedFiles: 0,
      findings: [],
      issues: [{ code: "MISSING_ARTIFACT", message: "release build directory is missing" }],
    };
  }
  const files = walkFiles(buildDir);
  if (files.length === 0) {
    return {
      ok: false,
      scannedFiles: 0,
      findings: [],
      issues: [{ code: "MISSING_ARTIFACT", message: "release build directory has no files" }],
    };
  }
  const findings = [];
  for (const file of files) {
    for (const token of findBridgeTokens(file, tokens)) {
      findings.push({ file: path.relative(buildDir, file).split(path.sep).join("/"), token });
    }
  }
  const issues = findings.map((finding) => ({
    code: "BRIDGE_PRESENT_IN_RELEASE",
    message: `${finding.file} contains forbidden debug token ${finding.token}`,
  }));
  return { ok: issues.length === 0, scannedFiles: files.length, findings, issues };
}
