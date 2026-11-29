import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createValidLoader } from './__fixtures__/loaderFixtures';
import {
  DUPLICATE_WORD_MANIFEST,
  FIVE_WORD_MANIFEST,
  FIXTURE_FOLDER_MANIFEST,
  ID_MISMATCH_MANIFEST,
  INVALID_ACCENT_MANIFEST,
  MISSING_FIELD_MANIFEST,
  NINE_WORD_MANIFEST,
  NON_BILINGUAL_TITLE_MANIFEST,
  SECOND_MANIFEST,
  UNKNOWN_WORD_MANIFEST,
  VALID_MANIFEST,
} from './__fixtures__/manifestFixtures';
import { discoverGames, folderOf, type DiscoveryResult, type QuarantineReason } from './discovery';

const manifestPath = (folder: string): string => `../../games/${folder}/manifest.ts`;
const modulePath = (folder: string): string => `../../games/${folder}/index.ts`;

/** Runs discovery with one loader per named folder and synthetic glob keys. */
const discover = (
  folders: Record<string, unknown>,
  loaderFolders: readonly string[] = Object.keys(folders),
  fixtureMode = false,
): DiscoveryResult =>
  discoverGames({
    manifests: Object.fromEntries(
      Object.entries(folders).map(([folder, manifest]) => [manifestPath(folder), manifest]),
    ),
    loaders: Object.fromEntries(
      loaderFolders.map((folder) => [modulePath(folder), createValidLoader()]),
    ),
    fixtureMode,
  });

const idsOf = (result: DiscoveryResult): string[] =>
  result.games.map((game) => game.manifest.id);

type QuarantineCase = {
  label: string;
  folder: string;
  manifest: Record<string, unknown>;
  reason: QuarantineReason;
  field: string;
};

const QUARANTINE_CASES: readonly QuarantineCase[] = [
  { label: 'a missing field', folder: 'fixtures-valid', manifest: MISSING_FIELD_MANIFEST, reason: 'invalid-manifest', field: 'icon' },
  { label: 'a duplicated word block', folder: 'fixtures-valid', manifest: DUPLICATE_WORD_MANIFEST, reason: 'invalid-manifest', field: 'targetWordIds' },
  { label: 'five target words', folder: 'fixtures-valid', manifest: FIVE_WORD_MANIFEST, reason: 'invalid-manifest', field: 'targetWordIds' },
  { label: 'nine target words', folder: 'fixtures-valid', manifest: NINE_WORD_MANIFEST, reason: 'invalid-manifest', field: 'targetWordIds' },
  { label: 'an invalid accent', folder: 'fixtures-valid', manifest: INVALID_ACCENT_MANIFEST, reason: 'invalid-manifest', field: 'accent' },
  { label: 'a non-bilingual title', folder: 'fixtures-valid', manifest: NON_BILINGUAL_TITLE_MANIFEST, reason: 'invalid-manifest', field: 'title' },
  { label: 'an unknown word ID', folder: 'fixtures-valid', manifest: UNKNOWN_WORD_MANIFEST, reason: 'unknown-target-word', field: 'targetWordIds' },
  { label: 'an id/folder mismatch', folder: 'fixtures-mismatch', manifest: ID_MISMATCH_MANIFEST, reason: 'folder-id-mismatch', field: 'id' },
];

beforeEach(() => {
  // Every quarantine logs during development; tests assert that separately.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('folderOf', () => {
  it('takes the second-to-last path segment', () => {
    expect(folderOf('../../games/volcano/manifest.ts')).toBe('volcano');
    expect(folderOf('manifest.ts')).toBe('');
  });
});

describe('discoverGames', () => {
  it('accepts a valid manifest paired with its loader', () => {
    const result = discover({ 'fixtures-valid': VALID_MANIFEST });

    expect(result.quarantined).toEqual([]);
    expect(result.games).toHaveLength(1);
    expect(result.games[0].folder).toBe('fixtures-valid');
    expect(result.games[0].manifest).toEqual(VALID_MANIFEST);
    expect(result.games[0].loader).toBeTypeOf('function');
  });

  it('quarantines a manifest without a matching loader', () => {
    const result = discover({ 'fixtures-valid': VALID_MANIFEST }, []);

    expect(result.games).toEqual([]);
    expect(result.quarantined).toHaveLength(1);
    expect(result.quarantined[0]).toMatchObject({ folder: 'fixtures-valid', reason: 'loader-missing' });
  });

  it.each(QUARANTINE_CASES)('quarantines $label with a reason', ({ folder, manifest, reason, field }) => {
    const result = discover({ [folder]: manifest });

    expect(result.games).toEqual([]);
    expect(result.quarantined).toHaveLength(1);
    expect(result.quarantined[0]).toMatchObject({ folder, reason });
    expect(result.quarantined[0].issues.map((issue) => issue.field)).toContain(field);
  });

  it('keeps valid games while invalid folders are quarantined', () => {
    const result = discover({
      'fixtures-valid': VALID_MANIFEST,
      'fixtures-second': SECOND_MANIFEST,
      'fixtures-broken': MISSING_FIELD_MANIFEST,
    });

    expect(idsOf(result)).toEqual(['fixtures-second', 'fixtures-valid']);
    expect(result.quarantined.map((entry) => entry.folder)).toEqual(['fixtures-broken']);
  });

  it('orders accepted games by manifest id regardless of record order', () => {
    const forward = discover({ 'fixtures-valid': VALID_MANIFEST, 'fixtures-second': SECOND_MANIFEST });
    const reversed = discover({ 'fixtures-second': SECOND_MANIFEST, 'fixtures-valid': VALID_MANIFEST });

    expect(idsOf(forward)).toEqual(['fixtures-second', 'fixtures-valid']);
    expect(idsOf(reversed)).toEqual(['fixtures-second', 'fixtures-valid']);
  });

  it('rejects a `_` fixture folder outside fixture mode', () => {
    const result = discover({ '_fixtures-broken': FIXTURE_FOLDER_MANIFEST });

    expect(result.games).toEqual([]);
    expect(result.quarantined[0].reason).toBe('folder-id-mismatch');
  });

  it('accepts a `_` fixture folder in fixture mode with the prefix stripped', () => {
    const result = discover({ '_fixtures-broken': FIXTURE_FOLDER_MANIFEST }, ['_fixtures-broken'], true);

    expect(result.games).toHaveLength(1);
    expect(result.games[0].folder).toBe('_fixtures-broken');
    expect(result.games[0].manifest.id).toBe('fixtures-broken');
  });

  it('quarantines the later duplicate effective id deterministically', () => {
    // In fixture mode a plain folder and its `_` twin both resolve to the same
    // effective ID, so the duplicate rule has to pick one independent of order.
    const plain = { 'fixtures-valid': VALID_MANIFEST };
    const twin = { '_fixtures-valid': VALID_MANIFEST };

    const forward = discover({ ...plain, ...twin }, ['fixtures-valid', '_fixtures-valid'], true);
    const reversed = discover({ ...twin, ...plain }, ['_fixtures-valid', 'fixtures-valid'], true);

    expect(forward.games.map((game) => game.folder)).toEqual(['fixtures-valid']);
    expect(forward.quarantined).toHaveLength(1);
    expect(forward.quarantined[0]).toMatchObject({ folder: '_fixtures-valid', reason: 'duplicate-game-id' });

    expect(reversed.games.map((game) => game.folder)).toEqual(['fixtures-valid']);
    expect(reversed.quarantined.map((entry) => entry.folder)).toEqual(['_fixtures-valid']);
  });

  it('logs each quarantine during development and is silent otherwise', () => {
    discover({ 'fixtures-valid': MISSING_FIELD_MANIFEST });
    const log = vi.mocked(console.error);
    expect(log).toHaveBeenCalledTimes(1);
    expect(log.mock.calls[0][0]).toContain('[registry] Quarantined "fixtures-valid"');
    expect(log.mock.calls[0][0]).toContain('invalid-manifest');

    log.mockClear();
    vi.stubEnv('DEV', false);
    discover({ 'fixtures-valid': MISSING_FIELD_MANIFEST });
    expect(log).not.toHaveBeenCalled();
  });
});