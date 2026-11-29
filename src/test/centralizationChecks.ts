/**
 * Pure ownership scans for the centralization audit
 * (`src/platform/centralization.test.ts`; CK-35, CK-55).
 *
 * Each shared concern must have one definition owner. These scans report the
 * files that define a concern so the audit can assert the owner list is exactly
 * one path, and can prove a synthetic second copy is detected.
 */

import type { RepoTextFile } from './repoFile';

/** Files whose text matches the definition pattern, sorted by path. */
export const findDefinitionOwners = (
  files: readonly RepoTextFile[],
  pattern: RegExp,
): string[] =>
  files
    .filter((file) => pattern.test(file.text))
    .map((file) => file.path)
    .toSorted();

/** Files that define word-card records with a shipped word image. */
export const findWordRecordOwners = (files: readonly RepoTextFile[]): string[] =>
  findDefinitionOwners(files, /image:\s*['"]\/assets\/words\//);

/** Files that render the display/mother class pair directly (outside the component). */
export const findBilingualRendererOwners = (files: readonly RepoTextFile[]): string[] =>
  findDefinitionOwners(files, /bilingual__display|bilingual__mother/);

/** Source files eligible for ownership scans: shipped code, never tests or fixtures. */
export const shippedSourceFiles = (files: readonly RepoTextFile[]): RepoTextFile[] =>
  files.filter(
    (file) =>
      /\.tsx?$/.test(file.path) &&
      !/\.test\./.test(file.path) &&
      !file.path.includes('/__fixtures__/') &&
      !file.path.startsWith('src/test/'),
  );

/** The one asset-provenance test; a second copy would split the release gate. */
export const findAssetProvenanceTests = (paths: readonly string[]): string[] =>
  paths.filter((path) => /(^|\/)assetProvenance\.test\.ts$/.test(path)).toSorted();

/**
 * The one documentation-structure checker definition, wherever it lives.
 *
 * This scanner's own source contains the searched literal, so it excludes
 * itself; the test file that calls it is already outside the non-test scan.
 */
export const findDocumentationStructureCheckers = (files: readonly RepoTextFile[]): string[] =>
  findDefinitionOwners(
    files.filter((file) => file.path !== 'src/test/centralizationChecks.ts'),
    /export const checkDocumentationStructure\b/,
  );