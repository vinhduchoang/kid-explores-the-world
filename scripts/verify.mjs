import path from "node:path";
import { formatSummary, runVerification } from "./verify/orchestrator.mjs";
import { sanitizeMessage } from "./verify/report.mjs";

function relative(filePath) {
  return path.relative(process.cwd(), filePath).split(path.sep).join("/");
}

try {
  const { report, runDir } = await runVerification();
  console.log(formatSummary(report));
  console.log(`Report: ${relative(path.join(runDir, "report.json"))}`);
  console.log(`Artifacts: ${relative(runDir)}/`);
  process.exitCode = report.exit_code;
} catch (error) {
  console.error(`verify could not complete: ${sanitizeMessage(error?.message ?? String(error))}`);
  process.exitCode = 2;
}
