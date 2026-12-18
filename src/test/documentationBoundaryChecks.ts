/**
 * Pure documentation-boundary checks shared by the release-readiness and
 * documentation-structure audits (`releaseReadiness.test.ts`,
 * `documentationStructure.test.ts`; CK-45–CK-49).
 *
 * No filesystem access: callers pass committed Markdown and, for link
 * resolution, an existence predicate.
 */

import { posix } from 'node:path';

/** Every documented game must own all four artifacts in its documentation folder. */
export const GAME_DOC_ARTIFACTS = [
  'design.md',
  'business-rules.md',
  'use-cases.md',
  'test-cases.md',
] as const;

/** The five artifacts the platform documentation folder must own. */
export const PLATFORM_DOC_ARTIFACTS = [...GAME_DOC_ARTIFACTS, 'asset-provenance.md'] as const;

/** The platform documentation folder, the only home for platform-only docs. */
export const PLATFORM_DOC_DIRECTORY = 'docs/features/science-pups-platform';

/**
 * The documented game slugs, each owning a `docs/game/<slug>/` folder.
 * `shadow-puppet` and `volcano-rescue` are the post-v1 Story Adventures; they
 * are documented and audited even though they are not part of the v1 launch pair.
 */
export const DOCUMENTED_GAME_SLUGS = [
  'volcano',
  'teach-cog',
  'shadow-puppet',
  'volcano-rescue',
] as const;

/** Stable codes the documentation-structure checker reports. */
export type DocumentationViolationCode =
  | 'missing-platform-artifact'
  | 'missing-game-artifact'
  | 'gameplay-heading'
  | 'misplaced-game-id'
  | 'platform-rule-sequence'
  | 'duplicate-definition'
  | 'broken-link'
  | 'missing-moved-id'
  | 'missing-traceability-link'
  | 'orphaned-test-case'
  | 'product-doc-in-specs'
  | 'missing-scope-rule';

/** One documentation-structure rule failure. */
export type DocumentationViolation = {
  code: DocumentationViolationCode;
  path: string;
  message: string;
};

/** Builds one violation record. */
export const documentationViolation = (
  code: DocumentationViolationCode,
  path: string,
  message: string,
): DocumentationViolation => ({ code, path, message });

const MARKDOWN_LINK = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

/** Returns the repository-relative targets of relative Markdown links. */
export const relativeMarkdownLinks = (markdown: string): string[] =>
  Array.from(markdown.matchAll(MARKDOWN_LINK), (match) => match[1])
    .filter((target) => !/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(target))
    .map((target) => target.split('#')[0])
    .filter((target) => target !== '');

/** Resolves each relative link under `baseDirectory`; returns the ones that miss. */
export const brokenRelativeLinks = (
  markdown: string,
  baseDirectory: string,
  fileExists: (repoRelativePath: string) => boolean,
): string[] =>
  relativeMarkdownLinks(markdown).filter(
    (target) => !fileExists(posix.normalize(posix.join(baseDirectory, target))),
  );

/** Game-scoped rule and test IDs that must only be defined in a game folder. */
export const GAME_SCOPED_ID =
  /\b(?:BR-VOL-\d+|BR-COG-\d+|BR-SHADOW-\d+|BR-RESCUE-\d+|TC-GAM-\d+|TC-MAN-\d+|TC-SHADOW-\d+|TC-RESCUE-\d+)\b/;

/**
 * Moved or game-owned IDs that may never appear in the platform documents.
 * Only `TC-MAN-03` moved; `TC-MAN-01`, `TC-MAN-02`, and `TC-MAN-04` stay in the
 * platform inventory. The game-owned `BR-SHADOW-*` rules belong only to
 * `docs/game/shadow-puppet/`, and `BR-RESCUE-*` only to
 * `docs/game/volcano-rescue/`.
 */
export const MISPLACED_PLATFORM_ID =
  /\b(?:BR-VOL-\d+|BR-COG-\d+|BR-SHADOW-\d+|BR-RESCUE-\d+|TC-GAM-\d+|TC-MAN-03)\b/;

/** A rule, use-case, or test ID used as a definition (table row, list item, heading). */
const DEFINED_PLATFORM_ID = /^(?:#{1,6}\s+|\|\s*|[-*]\s*)(?:BR-\d+|UC-[A-Z0-9-]+|TC-[A-Z0-9-]+)\b/im;

/**
 * Headings that would move game-specific gameplay into a platform document:
 * stage flow, scoring, game rules/scenarios, target words, word lists, game
 * test definitions, and host/guide usage.
 */
export const GAME_PLAY_HEADING =
  /^#{1,6}\s+.*\b(?:stage flow|scoring|game rules|game scenarios?|target words|word lists?|game test|host and guide)\b/im;

/**
 * Reports documentation-boundary violations introduced by a release or notices
 * edit: game-scoped IDs, platform ID definitions, and gameplay headings.
 */
export const findBoundaryViolations = (markdown: string): string[] => {
  const violations: string[] = [];
  if (GAME_SCOPED_ID.test(markdown)) violations.push('game-scoped rule or test ID');
  if (DEFINED_PLATFORM_ID.test(markdown)) violations.push('platform rule/use-case/test definition');
  if (GAME_PLAY_HEADING.test(markdown)) violations.push('game-specific gameplay heading');
  return violations;
};