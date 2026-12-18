import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { GameHost, GameModule } from '../contract';
import { discoverGames, type DiscoveryResult } from './discovery';

/**
 * The real `_fixtures-*` folders under `src/games/` (step 20; CK-3, CK-4).
 *
 * Both globs are the same ones `glob.ts` uses in the E2E build, pointed at the
 * checked-in fixture folders. They prove the fixture folder is never accepted
 * by production discovery, is accepted as its unprefixed ID only in fixture
 * mode, and that the invalid fixture is quarantined while the broken fixture's
 * valid manifest still reaches its deliberately rejecting mount.
 */

const fixtureManifests = import.meta.glob('../../games/_*/manifest.ts', {
  eager: true,
  import: 'default',
});

const fixtureLoaders = import.meta.glob('../../games/_*/index.ts', {
  import: 'default',
});

const discoverFixtures = (fixtureMode: boolean): DiscoveryResult =>
  discoverGames({ manifests: fixtureManifests, loaders: fixtureLoaders, fixtureMode });

const reasonsByFolder = (result: DiscoveryResult): Record<string, string> =>
  Object.fromEntries(result.quarantined.map((entry) => [entry.folder, entry.reason]));

beforeEach(() => {
  // Every quarantine logs its reason during development; silence the reports.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('E2E fixture folders', () => {
  it('finds exactly the broken and invalid fixture folders', () => {
    expect(Object.keys(fixtureManifests).toSorted()).toEqual([
      '../../games/_fixtures-broken/manifest.ts',
      '../../games/_fixtures-invalid/manifest.ts',
    ]);
  });

  it('discovers the broken fixture as `fixtures-broken` in fixture mode', () => {
    const result = discoverFixtures(true);

    expect(result.games.map((game) => game.manifest.id)).toEqual(['fixtures-broken']);
    expect(result.games[0].folder).toBe('_fixtures-broken');
    expect(result.games[0].loader).toBeTypeOf('function');
  });

  it('quarantines the invalid fixture in fixture mode while the valid one stays', () => {
    const result = discoverFixtures(true);

    expect(reasonsByFolder(result)).toEqual({ '_fixtures-invalid': 'invalid-manifest' });
    const failure = result.quarantined[0];
    expect(failure.issues.map((issue) => issue.field)).toContain('targetWordIds');
  });

  it('accepts neither fixture folder outside fixture mode', () => {
    const result = discoverFixtures(false);

    expect(result.games).toEqual([]);
    expect(reasonsByFolder(result)).toEqual({
      '_fixtures-broken': 'folder-id-mismatch',
      '_fixtures-invalid': 'invalid-manifest',
    });
  });

  it('keeps both fixtures out of the production glob adapter', async () => {
    // Import after the console spy so the quarantine log from `glob.ts` is quiet.
    vi.resetModules();
    const { discoveredGames } = await import('./glob');

    expect(discoveredGames.games.map((game) => game.manifest.id)).toEqual([
      'shadow-puppet',
      'teach-cog',
      'volcano',
      'volcano-rescue',
    ]);
    expect(discoveredGames.quarantined).toEqual([]);
  });

  it('mounts the broken fixture into a rejection while its manifest stays valid', async () => {
    const broken = discoverFixtures(true).games.find(
      (game) => game.manifest.id === 'fixtures-broken',
    );
    expect(broken).toBeDefined();

    const module = (await broken!.loader()) as GameModule;
    await expect(module.mount({} as GameHost)).rejects.toThrow('fixture mount failure');
    await expect(module.unmount()).resolves.toBeUndefined();
  });
});