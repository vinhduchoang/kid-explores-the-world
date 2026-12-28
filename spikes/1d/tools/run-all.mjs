import path from "node:path";
import { fileURLToPath } from "node:url";
import { openRun, parseRunArg } from "./evidence.mjs";
import { runS2 } from "./run-s2.mjs";
import { runS3 } from "./run-s3.mjs";
import { runS4 } from "./run-s4.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

async function main() {
  const run = openRun({ spike: "ALL", runDir: parseRunArg() });
  const results = {};
  for (const [key, fn] of [
    ["s2", runS2],
    ["s3", runS3],
    ["s4", runS4],
  ]) {
    const outcome = await fn({ run });
    results[key] = { dir: path.relative(run.dir, outcome.dir).replaceAll("\\", "/"), criteria: outcome.result.criteria };
    console.log(`Completed ${key.toUpperCase()}: ${outcome.result.criteria.map((item) => `${item.id}=${item.status}`).join(", ")}`);
  }
  const index = {
    runId: run.id,
    createdBy: "spikes/1d/tools/run-all.mjs",
    results,
    note: "Evidence only; no G4a or acceptance-criterion decision is made by this run.",
  };
  run.writeJson("index.json", index);
  console.log(`Combined index: ${path.relative(ROOT, path.join(run.dir, "index.json"))}`);
}

try {
  await main();
} catch (error) {
  console.error(`Phase 1D spike run failed: ${error.stack ?? error.message}`);
  process.exitCode = 1;
}
