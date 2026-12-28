const TEST_ID_PATTERN = /\b(?:UT|IT|E2E|VIS|TGT|PERF|LINT|MAN)-[A-Z0-9]+(?:-[A-Z0-9]+)*-\d{3}\b/;

export function idFromName(name) {
  const normalized = String(name).replaceAll("_", "-");
  return normalized.match(TEST_ID_PATTERN)?.[0] ?? null;
}

export function countsFromResults(results) {
  const passed = results.filter((result) => result.status === "passed").length;
  const failed = results.filter((result) => result.status === "failed").length;
  const skipped = results.filter((result) => result.status === "skipped").length;
  return { executed: passed + failed, passed, failed, skipped };
}

function decodeXml(value) {
  return String(value)
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

export function parseJunitCases(xml) {
  const cases = [];
  const regex = /<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;
  let match;
  while ((match = regex.exec(xml))) {
    const attrs = match[1];
    const body = match[2] ?? "";
    const name = decodeXml(attrs.match(/\bname="([^"]*)"/)?.[1] ?? "unnamed");
    const statusAttr = attrs.match(/\bstatus="([^"]*)"/)?.[1] ?? null;
    const assertions = attrs.match(/\bassertions="(\d+)"/)?.[1];
    const failureMatch = body.match(/<(?:failure|error)\b[^>]*message="([^"]*)"/);
    const hasSkipped = /<skipped\b/.test(body) || ["skipped", "pending"].includes(statusAttr);
    const badStatus = statusAttr !== null && statusAttr !== "pass";
    const zeroAsserts = assertions !== undefined && Number(assertions) === 0;
    const failed = /<(?:failure|error)\b/.test(body) || (badStatus && !hasSkipped) || zeroAsserts;
    cases.push({
      name,
      id: idFromName(name),
      status: hasSkipped ? "skipped" : failed ? "failed" : "passed",
      message: failureMatch ? decodeXml(failureMatch[1]) : null,
    });
  }
  return cases;
}

function flattenSuites(suites, collected = []) {
  for (const suite of suites ?? []) {
    for (const spec of suite.specs ?? []) {
      const results = (spec.tests ?? []).flatMap((test) => test.results ?? []);
      const last = results.at(-1);
      const retries = Math.max(0, results.length - 1);
      let state = "failed";
      if (last?.status === "skipped") state = "skipped";
      else if (last?.status === "passed" && spec.ok && retries === 0) state = "passed";
      const retryError = retries > 0 ? `Test retried ${retries} time(s); retries are not allowed` : null;
      const error = results.map((result) => result.error?.message).filter(Boolean).at(-1) ?? retryError;
      collected.push({
        title: spec.title,
        id: idFromName(spec.title),
        status: state,
        retries,
        error,
      });
    }
    flattenSuites(suite.suites, collected);
  }
  return collected;
}

export function parsePlaywrightJson(document) {
  const specs = flattenSuites(document.suites);
  return { specs, stats: document.stats ?? {} };
}
