import fs from "node:fs";
import path from "node:path";
import {
  ensureDir,
  formatLogScanFailures,
  readGodotVersion,
  resolveGodotBin,
  runProcess,
  scanLogFile,
} from "../../../scripts/lib/godot-cli.mjs";
import { hashTree } from "./evidence.mjs";

export async function exportSpikeWeb({ projectDir, outDir, preset = "Web", logDir, label = "export", importFirst = true }) {
  const godot = resolveGodotBin();
  const version = await readGodotVersion({ echo: false });
  const project = path.resolve(projectDir);
  const output = path.resolve(outDir);
  ensureDir(logDir);
  fs.rmSync(output, { recursive: true, force: true });
  ensureDir(output);

  if (importFirst) {
    const importLog = path.join(logDir, `${label}-import.log`);
    const imported = await runProcess(godot, ["--headless", "--path", project, "--import"], {
      logPath: importLog,
      echo: false,
    });
    const scan = scanLogFile(importLog);
    if (imported.exitCode !== 0 || !scan.ok) {
      throw new Error(
        `Godot import failed (exit ${imported.exitCode}): ${scan.ok ? "" : formatLogScanFailures(scan)} See ${importLog}.`,
      );
    }
  }

  const exportLog = path.join(logDir, `${label}-export.log`);
  const target = path.join(output, "index.html");
  const result = await runProcess(godot, ["--headless", "--path", project, "--export-release", preset, target], {
    logPath: exportLog,
    echo: false,
  });
  const scan = scanLogFile(exportLog);
  if (result.exitCode !== 0 || !scan.ok) {
    throw new Error(
      `Godot web export failed (exit ${result.exitCode}): ${scan.ok ? "" : formatLogScanFailures(scan)} See ${exportLog}.`,
    );
  }
  for (const file of ["index.html", "index.js", "index.wasm", "index.pck"]) {
    if (!fs.existsSync(path.join(output, file))) throw new Error(`Export is missing ${file}.`);
  }
  return {
    output,
    log: exportLog,
    godotVersion: version.versionLine,
    build: hashTree(output),
  };
}
