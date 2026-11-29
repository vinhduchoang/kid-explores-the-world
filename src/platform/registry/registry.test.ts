import { describe, expect, it } from 'vitest';

import {
  BAD_MODULE,
  NON_OBJECT_MODULE,
  VALID_MODULE,
  createLoader,
  createValidLoader,
  type LoaderCalls,
} from './__fixtures__/loaderFixtures';
import { SECOND_MANIFEST, VALID_MANIFEST } from './__fixtures__/manifestFixtures';
import { discoverGames, type DiscoveryResult, type Quarantine } from './discovery';
import { RegistryError, createRegistry } from './registry';

/** A discovery result with two valid games and one loader per game. */
const discoverTwo = (
  firstLoader: () => Promise<unknown> = createValidLoader(),
  secondLoader: () => Promise<unknown> = createValidLoader(),
): DiscoveryResult =>
  discoverGames({
    manifests: {
      '../../games/fixtures-valid/manifest.ts': VALID_MANIFEST,
      '../../games/fixtures-second/manifest.ts': SECOND_MANIFEST,
    },
    loaders: {
      '../../games/fixtures-valid/index.ts': firstLoader,
      '../../games/fixtures-second/index.ts': secondLoader,
    },
  });

/** Resolves the rejection reason, failing loudly when the promise resolves. */
const catchError = async (promise: Promise<unknown>): Promise<unknown> => {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Expected the promise to reject.');
};

const catalogueIds = (registry: ReturnType<typeof createRegistry>, enabledIds?: string[]): string[] =>
  registry.catalogue(enabledIds).map((manifest) => manifest.id);

describe('catalogue', () => {
  it('lists every game in stable id order', () => {
    const registry = createRegistry(discoverTwo());

    expect(catalogueIds(registry)).toEqual(['fixtures-second', 'fixtures-valid']);
    expect(catalogueIds(registry)).toEqual(catalogueIds(registry));
  });

  it('filters to enabled ids while preserving the deterministic order', () => {
    const registry = createRegistry(discoverTwo());

    expect(catalogueIds(registry, ['fixtures-valid', 'fixtures-second']))
      .toEqual(['fixtures-second', 'fixtures-valid']);
    expect(catalogueIds(registry, ['fixtures-valid'])).toEqual(['fixtures-valid']);
    expect(catalogueIds(registry, ['fixtures-valid', 'not-installed'])).toEqual(['fixtures-valid']);
    expect(catalogueIds(registry, [])).toEqual([]);
  });
});

describe('loadGame', () => {
  it('loads an enabled game and pairs its manifest with the loaded module', async () => {
    const calls: LoaderCalls = { count: 0 };
    const registry = createRegistry(discoverTwo(createValidLoader(calls)));

    const game = await registry.loadGame('fixtures-valid', ['fixtures-valid']);

    expect(game.manifest.id).toBe('fixtures-valid');
    expect(game.module).toBe(VALID_MODULE);
    expect(calls.count).toBe(1);
  });

  it('refuses a disabled game without invoking its loader', async () => {
    const calls: LoaderCalls = { count: 0 };
    const registry = createRegistry(discoverTwo(createValidLoader(calls)));

    const error = await catchError(registry.loadGame('fixtures-valid', ['fixtures-second']));

    expect(error).toBeInstanceOf(RegistryError);
    expect(error).toMatchObject({ code: 'disabled-game', gameId: 'fixtures-valid' });
    expect(calls.count).toBe(0);
  });

  it('refuses an unknown id with a typed error and no loader call', async () => {
    const calls: LoaderCalls = { count: 0 };
    const registry = createRegistry(discoverTwo(createValidLoader(calls)));

    const error = await catchError(registry.loadGame('missing-game'));

    expect(error).toBeInstanceOf(RegistryError);
    expect(error).toMatchObject({ code: 'unknown-game', gameId: 'missing-game' });
    expect(calls.count).toBe(0);
  });

  it.each([
    ['a module without unmount', BAD_MODULE],
    ['a non-object export', NON_OBJECT_MODULE],
  ])('rejects %s', async (_label, exported) => {
    const registry = createRegistry(discoverTwo(createLoader(exported)));

    const error = await catchError(registry.loadGame('fixtures-valid'));

    expect(error).toBeInstanceOf(RegistryError);
    expect(error).toMatchObject({ code: 'invalid-module', gameId: 'fixtures-valid' });
  });

  it('exposes the discovery quarantine report unchanged', () => {
    const quarantined: Quarantine[] = [
      { folder: 'fixtures-bad', reason: 'invalid-manifest', issues: [{ field: 'icon', message: 'Missing icon.' }] },
    ];
    const registry = createRegistry({ games: [], quarantined });

    expect(registry.quarantined).toEqual(quarantined);
    expect(registry.catalogue()).toEqual([]);
  });
});