import path from "node:path";

function basicSanitize(text) {
  let value = String(text ?? "");
  const cwd = process.cwd();
  value = value.split(cwd).join("<repo>").split(cwd.replaceAll("\\", "/")).join("<repo>");
  value = value.replace(/[A-Za-z]:[\\/]Users[\\/][^\\/\r\n]+/g, "~");
  value = value.replace(/[A-Za-z]:[\\/][^\s"'<>]+/g, "<abs>");
  return value.replace(/\\\\[^\s"'<>]+/g, "<unc>").trim();
}

function relative(filePath) {
  return path.relative(process.cwd(), filePath).split(path.sep).join("/");
}

try {
  const { formatSummary, runVerification } = await import("./verify/orchestrator.mjs");
  const { report, runDir } = await runVerification();
  console.log(formatSummary(report));
  console.log(`Report: ${relative(path.join(runDir, "report.json"))}`);
  console.log(`Artifacts: ${relative(runDir)}/`);
  process.exitCode = report.exit_code;
} catch (error) {
  console.error(`verify could not complete: ${basicSanitize(error?.message ?? String(error))}`);
  process.exitCode = 2;
}
