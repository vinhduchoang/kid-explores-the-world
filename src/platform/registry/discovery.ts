/**
 * Pure extension discovery (BR-1, BR-3, CK-1, CK-3).
 *
 * `glob.ts` owns Vite's `import.meta.glob` and passes its records in, so this
 * module stays unit-testable with synthetic data. Every manifest is parsed,
 * paired with its lazy loader, checked against the folder name and the shared
 * lexicon, and either accepted or quarantined with a reason. Accepted games are
 * returned in stable ID order so the hub never reshuffles between boots.
 */

import { getWord } from '../content/lexicon/index';
import { compareStrings } from '../content/wordRules';
import type { GameManifest } from '../contract';
import { parseManifest, type ManifestIssue } from './manifestSchema';
import { compareQuarantine, logQuarantine, type Quarantine, type QuarantineReason } from './quarantine';

export type { Quarantine, QuarantineReason } from './quarantine';

/** One accepted extension: its eager manifest and lazy module loader. */
export type DiscoveredGame = {
  folder: string;
  manifest: GameManifest;
  loader: () => Promise<unknown>;
};

/** What the registry needs: accepted games plus the quarantine report. */
export type DiscoveryResult = {
  games: DiscoveredGame[];
  quarantined: Quarantine[];
};

/** The records Vite's glob adapter produces, without any Vite dependency. */
export type DiscoveryInput = {
  /** `import.meta.glob('.../manifest.ts', { eager: true, import: 'default' })`. */
  manifests: Record<string, unknown>;
  /** `import.meta.glob('.../index.ts', { import: 'default' })`. */
  loaders: Record<string, () => Promise<unknown>>;
  /** E2E builds only: accept `_fixture-*` folders as their unprefixed ID. */
  fixtureMode?: boolean;
};

/** Returns the folder segment of a glob path: `.../my-game/manifest.ts` → `my-game`. */
export const folderOf = (path: string): string => path.split('/').at(-2) ?? '';

/**
 * The ID a folder is allowed to declare. Production folders are plain IDs;
 * E2E fixture folders carry one `_` prefix so production globs skip them.
 */
const expectedFolderId = (folder: string, fixtureMode: boolean): string =>
  fixtureMode && folder.startsWith('_') ? folder.slice(1) : folder;

/** Every unknown word ID, reported against the manifest's target list. */
const findUnknownWordIssues = (manifest: GameManifest): ManifestIssue[] =>
  manifest.targetWordIds
    .filter((wordId) => getWord(wordId) === undefined)
    .map((wordId) => ({
      field: 'targetWordIds',
      message: `Unknown lexicon word ID "${wordId}".`,
    }));

type EntryCheck = { accepted: DiscoveredGame } | { rejected: Quarantine };

const isAccepted = (check: EntryCheck): check is { accepted: DiscoveredGame } =>
  'accepted' in check;

const isRejected = (check: EntryCheck): check is { rejected: Quarantine } =>
  'rejected' in check;

const reject = (
  folder: string,
  reason: QuarantineReason,
  issues: ManifestIssue[],
): EntryCheck => ({ rejected: { folder, reason, issues } });

/** Validates one glob entry in the order a folder author can act on. */
const inspectEntry = (
  folder: string,
  manifestValue: unknown,
  loader: (() => Promise<unknown>) | undefined,
  fixtureMode: boolean,
): EntryCheck => {
  const parsed = parseManifest(manifestValue);
  if (!parsed.ok) {
    return reject(folder, 'invalid-manifest', parsed.issues);
  }

  if (loader === undefined) {
    return reject(folder, 'loader-missing', [
      { field: 'module', message: `No lazy loader found for folder "${folder}".` },
    ]);
  }

  const expectedId = expectedFolderId(folder, fixtureMode);
  if (parsed.manifest.id !== expectedId) {
    return reject(folder, 'folder-id-mismatch', [
      {
        field: 'id',
        message: `Manifest id "${parsed.manifest.id}" must match folder id "${expectedId}".`,
      },
    ]);
  }

  const wordIssues = findUnknownWordIssues(parsed.manifest);
  if (wordIssues.length > 0) {
    return reject(folder, 'unknown-target-word', wordIssues);
  }

  return { accepted: { folder, manifest: parsed.manifest, loader } };
};

/** Ranks a plain folder ahead of an `_`-prefixed E2E fixture with the same ID. */
const fixtureRank = (folder: string): number => (folder.startsWith('_') ? 1 : 0);

/**
 * Orders by game ID, then puts a plain folder before its `_` E2E twin, then by
 * folder name. The tie-breaks make the duplicate winner independent of glob
 * enumeration order while keeping real games ahead of fixtures.
 */
const compareGames = (left: DiscoveredGame, right: DiscoveredGame): number =>
  compareStrings(left.manifest.id, right.manifest.id) ||
  fixtureRank(left.folder) - fixtureRank(right.folder) ||
  compareStrings(left.folder, right.folder);

/**
 * Keeps the first folder per game ID (already sorted by `compareGames`) and
 * quarantines every later duplicate.
 */
const quarantineDuplicateIds = (
  sortedGames: readonly DiscoveredGame[],
): { games: DiscoveredGame[]; duplicates: Quarantine[] } => {
  const games: DiscoveredGame[] = [];
  const duplicates: Quarantine[] = [];
  const seen = new Set<string>();

  for (const game of sortedGames) {
    if (seen.has(game.manifest.id)) {
      duplicates.push({
        folder: game.folder,
        reason: 'duplicate-game-id',
        issues: [
          {
            field: 'id',
            message: `Game id "${game.manifest.id}" is already declared by another folder.`,
          },
        ],
      });
      continue;
    }
    seen.add(game.manifest.id);
    games.push(game);
  }

  return { games, duplicates };
};

/** Indexes lazy loaders by their folder, the key both glob records share. */
const indexLoadersByFolder = (
  loaders: DiscoveryInput['loaders'],
): Map<string, () => Promise<unknown>> =>
  new Map(Object.entries(loaders).map(([path, loader]) => [folderOf(path), loader]));

/**
 * Discovers every valid extension from the glob records.
 *
 * Invalid manifests never throw: each failed folder is quarantined and logged
 * in development while every valid game remains in the catalogue.
 */
export const discoverGames = (input: DiscoveryInput): DiscoveryResult => {
  const fixtureMode = input.fixtureMode === true;
  const loadersByFolder = indexLoadersByFolder(input.loaders);
  const checks = Object.entries(input.manifests).map(([path, manifestValue]) => {
    const folder = folderOf(path);
    return inspectEntry(folder, manifestValue, loadersByFolder.get(folder), fixtureMode);
  });

  const sortedGames = checks
    .filter(isAccepted)
    .map((check) => check.accepted)
    .toSorted(compareGames);

  const { games, duplicates } = quarantineDuplicateIds(sortedGames);
  const quarantined = [
    ...checks.filter(isRejected).map((check) => check.rejected),
    ...duplicates,
  ].toSorted(compareQuarantine);

  for (const entry of quarantined) {
    logQuarantine(entry);
  }

  return { games, quarantined };
};