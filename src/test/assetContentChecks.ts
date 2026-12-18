/**
 * Asset-to-content checks for the provenance gate (`assetProvenance.test.ts`;
 * CK-26, CK-55).
 *
 * Step 04 covered asset filenames and SVG content; these checks close the
 * remaining originality surfaces (UI strings, manifests, game content) and
 * prove the shipped word-image set is exactly the lexicon word-ID set.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { TextDocument } from './assetProvenanceChecks';

/**
 * The word-card surface: every lexicon `image` must be
 * `/assets/words/<id>.svg`, ship, be listed in the manifest, and the shipped
 * word-image set must equal the lexicon word-ID set.
 */
export const findWordImageIssues = (
  words: readonly { id: string; image: string }[],
  shippedPaths: readonly string[],
  listedPaths: readonly string[],
): string[] => {
  const shipped = new Set(shippedPaths);
  const listed = new Set(listedPaths);
  const issues = words.flatMap((word) => {
    const expected = `/assets/words/${word.id}.svg`;
    const shippedPath = `public${expected}`;
    const problems: string[] = [];
    if (word.image !== expected) problems.push(`word image for ${word.id} is ${word.image}`);
    if (!shipped.has(shippedPath)) problems.push(`word image is not shipped: ${shippedPath}`);
    if (!listed.has(shippedPath)) problems.push(`word image is not listed: ${shippedPath}`);
    return problems;
  });

  const shippedWordIds = shippedPaths
    .filter((path) => path.startsWith('public/assets/words/') && path.endsWith('.svg'))
    .map((path) => path.slice('public/assets/words/'.length, -'.svg'.length))
    .toSorted();
  const lexiconIds = words.map((word) => word.id).toSorted();
  if (JSON.stringify(shippedWordIds) !== JSON.stringify(lexiconIds)) {
    issues.push('shipped word images do not equal the lexicon word IDs');
  }
  return issues;
};

/** Text surfaces the step-04-deferred franchise scan reads (CK-26, CK-55). */
export const FRANCHISE_SCAN_SOURCES = [
  'src/platform/content/ui-strings.ts',
  'src/platform/content/shellStrings.ts',
  'src/platform/content/parentAreaStrings.ts',
  'src/platform/content/runtimeStrings.ts',
  'src/platform/content/aboutStrings.ts',
  'src/platform/content/privacyStrings.ts',
  'src/platform/content/helpStrings.ts',
  'src/games/volcano/manifest.ts',
  'src/games/teach-cog/manifest.ts',
  'src/games/shadow-puppet/manifest.ts',
  'src/games/volcano/content/lines.ts',
  'src/games/volcano/content/steps.ts',
  'src/games/volcano/content/targets.ts',
  'src/games/teach-cog/content/lines.ts',
  'src/games/teach-cog/content/steps.ts',
  'src/games/teach-cog/content/targets.ts',
  'src/games/shadow-puppet/content/lines.ts',
  'src/games/shadow-puppet/content/steps.ts',
  'src/games/shadow-puppet/content/targets.ts',
  'src/games/volcano-rescue/content/words.ts',
  'src/games/volcano-rescue/content/lines.ts',
  'src/games/volcano-rescue/content/steps.ts',
  'src/games/volcano-rescue/content/targets.ts',
  'src/games/volcano-rescue/manifest.ts',
] as const;

/** Reads the UI-string, manifest, and game-content surfaces for the scan. */
export const readFranchiseScanDocuments = (repoRoot: string): TextDocument[] =>
  FRANCHISE_SCAN_SOURCES.map((path) => ({
    label: path,
    text: readFileSync(join(repoRoot, path), 'utf8'),
  }));