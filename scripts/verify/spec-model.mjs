import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

const EXCLUDED_DIRS = new Set(["gate-records", "roadmap-plans", "researchs", "retros", "templates"]);

function toPosix(filePath) {
  return filePath.split(path.sep).join("/");
}

function walkMarkdown(dir, found = []) {
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRS.has(entry.name)) walkMarkdown(full, found);
    } else if (entry.name.endsWith(".md")) {
      found.push(full);
    }
  }
  return found;
}

export function splitFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { frontmatter: null, body: text, bodyStartLine: 1, error: "missing frontmatter" };
  try {
    const frontmatter = YAML.parse(match[1]);
    if (!frontmatter || typeof frontmatter !== "object" || Array.isArray(frontmatter)) {
      return { frontmatter: null, body: text, bodyStartLine: 1, error: "frontmatter is not a mapping" };
    }
    return {
      frontmatter,
      body: text.slice(match[0].length),
      bodyStartLine: match[0].split(/\r?\n/).length,
    };
  } catch (error) {
    return {
      frontmatter: null,
      body: text,
      bodyStartLine: 1,
      error: `invalid YAML: ${error.message}`,
    };
  }
}

export function loadSpecDocuments(root) {
  const docsDir = path.join(root, "docs");
  const documents = [];
  for (const absPath of walkMarkdown(docsDir)) {
    const relative = toPosix(path.relative(root, absPath));
    const text = fs.readFileSync(absPath, "utf8");
    const parsed = splitFrontmatter(text);
    const isAdr = relative.includes("/adr/");
    documents.push({
      file: relative,
      absPath,
      isAdr,
      isFeatureSpec: /^docs\/specs\/features\/[^/]+\/spec\.md$/.test(relative),
      ...parsed,
    });
  }

  const schemaDir = path.join(docsDir, "specs", "schemas");
  const schemas = [];
  if (fs.existsSync(schemaDir)) {
    for (const name of fs.readdirSync(schemaDir).sort()) {
      if (!name.endsWith(".json")) continue;
      const absPath = path.join(schemaDir, name);
      try {
        const schema = JSON.parse(fs.readFileSync(absPath, "utf8"));
        schemas.push({ file: toPosix(path.relative(root, absPath)), id: schema.$id ?? null });
      } catch {
        schemas.push({ file: toPosix(path.relative(root, absPath)), id: null, parseError: true });
      }
    }
  }

  const featuresDir = path.join(docsDir, "specs", "features");
  const featureDirs = fs.existsSync(featuresDir)
    ? fs.readdirSync(featuresDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()
    : [];

  return { documents, schemas, featureDirs };
}

export function extractIds(text) {
  const matches = String(text).match(/\b[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\d{3}\b/g) ?? [];
  return [...new Set(matches)];
}

export function parseAcceptanceMatrix(body) {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((line) => /^##\s+Acceptance criteria\b/.test(line));
  const rows = new Map();
  if (start === -1) return rows;
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^##\s+/.test(line)) break;
    if (!line.trim().startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 3 || !/^AC-\d{3}$/.test(cells[0])) continue;
    rows.set(cells[0], extractIds(cells[2]));
  }
  return rows;
}

export function parseTraceabilityIndex(body) {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((line) => /^##\s+Traceability matrix\b/i.test(line));
  const rows = [];
  if (start === -1) return rows;
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^##\s+/.test(line)) break;
    if (!line.trim().startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 4 || !/^FEAT-\d+$/.test(cells[0])) continue;
    rows.push({
      feature: cells[0],
      requirements: extractIds(cells[1]),
      acceptance: extractIds(cells[2]),
      tests: extractIds(cells[3]),
    });
  }
  return rows;
}

export function extractCodePaths(body) {
  const paths = [];
  const regex = /`(docs\/[^`\s*]+\.(?:md|json))`/g;
  let match;
  while ((match = regex.exec(body))) paths.push(match[1]);
  return paths;
}

export function extractLocalLinks(body) {
  const links = [];
  const regex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(body))) {
    let target = match[1].trim();
    if (target.startsWith("<") && target.includes(">")) {
      target = target.slice(1, target.indexOf(">"));
    } else {
      target = target.split(/\s+/)[0];
    }
    if (!target || /^(?:[a-z][a-z0-9+.-]*:|#)/i.test(target)) continue;
    const pathPart = target.split("#")[0].split("?")[0];
    if (!pathPart) continue;
    let decoded = pathPart;
    try {
      decoded = decodeURIComponent(pathPart);
    } catch {
      // Keep the literal target so the missing-file check reports it.
    }
    links.push({ target, pathPart: decoded, line: match.index });
  }
  return links;
}
