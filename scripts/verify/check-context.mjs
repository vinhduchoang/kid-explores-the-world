import fs from "node:fs";
import path from "node:path";
import { artifactRecord } from "./report.mjs";

export function createContext({ root, runDir, env = process.env, environment = {} }) {
  const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });

  return {
    root,
    runDir,
    env,
    environment,
    relative(absPath) {
      return path.relative(root, absPath).split(path.sep).join("/");
    },
    checkDir(id) {
      const dir = path.join(runDir, "checks", id);
      ensureDir(dir);
      return dir;
    },
    writeJson(absPath, value) {
      ensureDir(path.dirname(absPath));
      fs.writeFileSync(absPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
      return absPath;
    },
    artifact(absPath, kind) {
      if (!absPath || !fs.existsSync(absPath)) return null;
      return artifactRecord(runDir, absPath, kind);
    },
    artifacts(entries) {
      return entries
        .map(({ path: filePath, kind }) => this.artifact(filePath, kind))
        .filter(Boolean);
    },
    allArtifacts(dir) {
      const entries = [];
      const walk = (current) => {
        for (const item of fs.readdirSync(current, { withFileTypes: true })) {
          const full = path.join(current, item.name);
          if (item.isDirectory()) walk(full);
          else if (item.isFile() && item.name !== ".gdignore") {
            const ext = path.extname(item.name).toLowerCase();
            const kind = ext === ".json" ? "json" : ext === ".png" ? "screenshot" : ext === ".zip" ? "trace" : ext === ".log" ? "log" : "text";
            entries.push({ path: full, kind });
          }
        }
      };
      if (fs.existsSync(dir)) walk(dir);
      return this.artifacts(entries);
    },
    logScanSummary(scan) {
      return {
        status: scan.ok ? "pass" : "fail",
        blocking: scan.blocking.length,
        allowed: scan.allowed.length,
      };
    },
  };
}
