/**
 * Pure runbook checks shared by the read-only release-readiness audit
 * (`src/platform/releaseReadiness.test.ts`; CK-53, CK-54; design §14.6–§14.7).
 *
 * No filesystem access: callers pass committed Markdown they already read.
 * Keeping the requirements here lets the audit prove a missing runbook item
 * fails while the real files pass.
 */

/** One runbook requirement: a stable ID plus prose that must appear. */
export type RequiredItem = { id: string; phrases: readonly string[] };

/** Shorthand so the requirement tables stay readable. */
const item = (id: string, ...phrases: string[]): RequiredItem => ({ id, phrases });

/** Collapses whitespace and lowercases prose, so a phrase check ignores wrapping. */
export const normalizeProse = (text: string): string =>
  text.replace(/\s+/g, ' ').trim().toLowerCase();

/** Escapes one literal string for use inside a regular expression. */
const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Returns the body of one Markdown section, excluding its heading.
 *
 * `level` is the heading depth (2 for `## Release`, 3 for a subsection). The
 * body ends at the next heading of the same or a shallower level.
 */
export const sectionBody = (markdown: string, heading: string, level = 2): string => {
  const headingPattern = new RegExp(`^#{${level}} ${escapeRegExp(heading)}\\s*$`, 'm');
  const headingMatch = headingPattern.exec(markdown);
  if (!headingMatch) {
    return '';
  }

  const rest = markdown.slice(headingMatch.index + headingMatch[0].length);
  const nextHeading = new RegExp(`^#{1,${level}} `, 'm').exec(rest);
  return nextHeading ? rest.slice(0, nextHeading.index) : rest;
};

/** Returns the required phrases that the prose does not contain. */
export const missingPhrases = (markdown: string, required: readonly string[]): string[] => {
  const prose = normalizeProse(markdown);
  return required.filter((phrase) => !prose.includes(normalizeProse(phrase)));
};

/** Returns the IDs of runbook requirements the prose does not satisfy. */
export const missingItems = (markdown: string, items: readonly RequiredItem[]): string[] =>
  items
    .filter((entry) => missingPhrases(markdown, entry.phrases).length > 0)
    .map((entry) => entry.id);

/**
 * The release checklist, one entry per ordered step (design §14.6).
 *
 * Code identifiers are matched with their surrounding Markdown intact because
 * the check is a substring test.
 */
export const RELEASE_CHECKLIST_ITEMS: readonly RequiredItem[] = [
  item('version-bump', 'bump the application version', 'whether `schemaversion` changes'),
  item(
    'provenance-sign-off',
    'signoff.releaseversion',
    'signoff.reviewedat',
    'assetprovenance.test.ts',
    'owner sign-off',
  ),
  item(
    'full-gate',
    'npm ci',
    'npm run typecheck',
    'npm run lint',
    'npm test',
    'npm run build',
    'npm run build:e2e',
    'npm run test:e2e',
  ),
  item('build-stamp', 'build-stamp verification', 'git sha', 'build time', 'schema version'),
  item('deploy-record', 'deployment or version id'),
  item('post-deploy-smoke', 'post-deploy smoke'),
  item('retention-tag-notes', 'previous production artifact', 'v<semver>', 'release notes'),
  item('rollback-decision', 'rollback decision', 'whether the release changed `schemaversion`'),
];

/** The post-deploy smoke list (design §14.6 step 6). */
export const POST_DEPLOY_SMOKE_ITEMS: readonly RequiredItem[] = [
  item('https-load', 'loads over https'),
  item('service-worker-scope', 'service worker is active with scope `/`'),
  item('offline-reload', 'offline', 'reload still opens the clubhouse'),
  item('installability-manifest', 'installable', 'application/manifest+json'),
  item('pin-gate', 'gear hold plus the pin gate'),
  item('both-games', 'both games open from the hub'),
  item('parent-confirmed-update', 'parent-confirmed update prompt'),
];

/** The rollback statements, rehearsal steps, and record fields (design §14.7). */
export const ROLLBACK_ITEMS: readonly RequiredItem[] = [
  item('host-vs-client', 'host rollback is not client rollback'),
  item(
    'cloudflare-window',
    'cloudflare rollback',
    'recent-version window',
    '100 most recent versions',
    '30 days',
  ),
  item('installed-clients', 'installed clients', 'parent-confirmed update'),
  item('forward-only-schema', 'schema is forward-only'),
  item('backup-before-schema-change', 'parent exports a backup', 'changes `schemaversion`'),
  item('newer-schema-non-mutation', 'must not migrate, overwrite, or delete'),
  item(
    'decision-order',
    'forward-fix first',
    'schema-compatible build',
    'restore from a backup',
    'never clear site data as a fix',
  ),
  item(
    'rehearsal',
    'deploy version a',
    'deploy a schema-compatible version b',
    'roll the host back to a',
    'newer-schema warning',
    'backup/restore path',
  ),
  item('record-template', 'rehearsal record', 'date', 'versions', 'outcome', 'schema change'),
  item('pre-v1-gate', 'pre-v1 gate'),
];

/** The authoritative release procedure that design §14.6 must still contain. */
export const DESIGN_RELEASE_PHRASES: readonly string[] = [
  'release checklist',
  'bump the application version',
  'provenance',
  'owner sign-off',
  'npm ci',
  'npm run typecheck',
  'npm test',
  'npm run build',
  'npm run build:e2e',
  'npm run test:e2e',
  'build stamp',
  'deployment or version id',
  'post-deploy smoke',
  'previous production version',
  'release notes',
  'rollback decision',
];

/** The authoritative rollback rules that design §14.7 must still contain. */
export const DESIGN_ROLLBACK_PHRASES: readonly string[] = [
  'host rollback is not client rollback',
  'recent-version window',
  'installed clients',
  'parent-confirmed update',
  'schema is forward-only',
  'parent exports a json backup',
  'rehearsal',
  'must not migrate, overwrite, or delete',
  'forward-fix first',
  'schema-compatible build',
  'restore from a backup',
  'never clear site data as a fix',
];