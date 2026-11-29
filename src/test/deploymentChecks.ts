/**
 * Pure checks shared by the read-only deployment audits
 * (`deploymentConfig.test.ts`, `buildOutput.test.ts`; CK-50, CK-52).
 *
 * No filesystem access: callers pass the committed text or the emitted build
 * output they have already read.
 */

/** The final CSP baseline from design §14.4, committed for `/*` in `public/_headers`. */
export const CSP_BASELINE = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join('; ');

/** Paths that must revalidate on every load: service worker, Workbox, and entry documents. */
export const NO_CACHE_PATHS = ['/sw.js', '/workbox-*', '/index.html', '/'] as const;

/** Cache policy for content-hashed files under `/assets/`. */
export const IMMUTABLE_ASSET_CACHE = 'public, max-age=31536000, immutable';

/**
 * Matches an absolute URL bound to a hosted deployment origin. The real origin
 * is assigned by Cloudflare, so such a literal in shipped source or build output
 * would bind the artifact to a second origin. `w3c.github.io` is excluded: it is
 * a specification link inside Workbox's licence notices, never a request target.
 */
export const DEPLOYMENT_ORIGIN_PATTERN =
  /(?:https?:)?\/\/(?!w3c\.github\.io\/)[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:workers\.dev|pages\.dev|vercel\.app|netlify\.app|web\.app|firebaseapp\.com|github\.io)\b/i;

/**
 * True only for the site-root base/scope. A subpath (`/app/`) or relative
 * (`./`) value breaks service-worker scope, `start_url`, and install identity,
 * so every other value is rejected.
 */
export const isRootOriginPath = (path: string): boolean => path === '/';

/** One repository text surface the deployment scans read. */
export type DeploymentText = { path: string; text: string };

/**
 * Every `base` declaration that is not the site root. A second `base` (or a
 * relative/subpath value) breaks service-worker scope and install identity.
 */
export const findNonRootBaseDeclarations = (documents: readonly DeploymentText[]): string[] =>
  documents.flatMap(({ path, text }) => {
    const values = [
      ...Array.from(text.matchAll(/\bbase\s*:\s*['"]([^'"]*)['"]/g), (match) => match[1]),
      ...Array.from(text.matchAll(/"base"\s*:\s*"([^"]*)"/g), (match) => match[1]),
    ];
    return values
      .filter((value) => !isRootOriginPath(value))
      .map((value) => `${path}: base "${value}"`);
  });

/** Every line bound to a hosted deployment origin in the supplied surfaces. */
export const findDeploymentOriginMatches = (documents: readonly DeploymentText[]): string[] =>
  documents.flatMap(({ path, text }) =>
    text
      .split('\n')
      .filter((line) => DEPLOYMENT_ORIGIN_PATTERN.test(line))
      .map((line) => `${path}: ${line.trim()}`),
  );

/** Removes `//` line comments outside string literals so JSONC parses as plain JSON. */
export const stripJsonComments = (source: string): string => {
  let stripped = '';
  let insideString = false;
  let escaped = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (insideString) {
      stripped += character;
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') insideString = false;
    } else if (character === '"') {
      insideString = true;
      stripped += character;
    } else if (character === '/' && source[index + 1] === '/') {
      while (index < source.length && source[index] !== '\n') index += 1;
      stripped += '\n';
    } else {
      stripped += character;
    }
  }
  return stripped;
};

/** The committed Wrangler fields the deployment audit reads. */
export type WranglerConfig = {
  name?: string;
  compatibility_date?: string;
  preview_urls?: boolean;
  main?: unknown;
  bindings?: unknown;
  routes?: unknown;
  assets?: { directory?: string; not_found_handling?: string; binding?: unknown };
};

/** Parses `wrangler.jsonc` after its line comments are stripped. */
export const parseWranglerConfig = (source: string): WranglerConfig =>
  JSON.parse(stripJsonComments(source)) as WranglerConfig;

/** One path rule parsed from a Cloudflare `_headers` file. */
export type HeaderRule = { path: string; headers: Map<string, string> };

/** Returns the one rule for a path, throwing when it is missing or repeated. */
export const requireHeaderRule = (rules: readonly HeaderRule[], path: string): Map<string, string> => {
  const matching = rules.filter((rule) => rule.path === path);
  if (matching.length !== 1) {
    throw new Error(`${path} must be declared exactly once`);
  }
  return matching[0].headers;
};

/** Parses Cloudflare `_headers`: unindented path rules, indented `Name: value` lines. */
export const parseHeaderRules = (source: string): HeaderRule[] => {
  const rules: HeaderRule[] = [];
  let current: HeaderRule | undefined;

  for (const rawLine of source.split('\n')) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#')) continue;

    if (rawLine === line) {
      current = { path: line, headers: new Map() };
      rules.push(current);
      continue;
    }
    if (!current) throw new Error(`header line before any path rule: ${line}`);

    const separator = line.indexOf(':');
    if (separator <= 0) throw new Error(`malformed header line: ${line}`);
    const name = line.slice(0, separator).trim();
    if (current.headers.has(name)) throw new Error(`duplicate ${name} for ${current.path}`);
    current.headers.set(name, line.slice(separator + 1).trim());
  }
  return rules;
};