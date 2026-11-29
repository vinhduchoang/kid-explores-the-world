import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { GameManifest } from '../platform/contract';
import type { DiscoveryResult } from '../platform/registry/discovery';
import { createMemoryBackend } from '../platform/storage/backend';
import { createDefaultProfile, createDefaultSettings, SCHEMA_VERSION } from '../platform/storage/defaults';
import type { PersistenceRequest } from '../platform/storage/durability';
import { createProfileStorage } from '../platform/storage/namespace';
import { profileStore } from '../platform/storage/profileStore';
import { settingsStore } from '../platform/storage/settingsStore';
import { bootstrapShell } from './boot';
import { shellStore } from './store';

/**
 * Boot behavior (Key Decision #7; CK-7, CK-8, CK-34; BR-19, BR-24): seed once,
 * never reseed a stored profile, degrade to memory with a warning, record the
 * persistence probe without blocking readiness, and always land on splash.
 */

const manifestFor = (id: string): GameManifest => ({
  id,
  title: { display: id, mother: id },
  blurb: { display: id, mother: id },
  icon: `/assets/games/${id}/icon.svg`,
  accent: '#26547c',
  version: 1,
  targetWordIds: ['lava', 'rock', 'hot', 'magma', 'volcano', 'boom'],
});

const discoveryOf = (...ids: string[]): DiscoveryResult => ({
  games: ids.map((id) => ({
    folder: id,
    manifest: manifestFor(id),
    loader: async () => ({ mount: async () => undefined, unmount: async () => undefined }),
  })),
  quarantined: [],
});

/** A memory backend plus the `openStorage` probe that returns it. */
const openMemory = (kind: 'indexeddb' | 'memory' = 'indexeddb') => {
  const backend = createMemoryBackend();
  return { backend, open: async () => ({ backend, kind }) };
};

const baseOptions = {
  persistence: async (): Promise<PersistenceRequest> => 'granted',
  installBridge: (): void => undefined,
  runContentCheck: (): void => undefined,
};

/** A promise plus its settle function, so a test can hold boot mid-probe. */
const createDeferred = <T,>() => {
  const box: { settle?: (value: T) => void } = {};
  const promise = new Promise<T>((resolve) => {
    box.settle = resolve;
  });
  return { promise, settle: (value: T) => box.settle?.(value) };
};

beforeEach(() => {
  shellStore.setState(shellStore.getInitialState(), true);
  settingsStore.getState().hydrate(createDefaultSettings());
  settingsStore.getState().setStorageWarning(false);
  profileStore.getState().hydrate(createDefaultProfile());
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('first-boot seeding', () => {
  it('seeds every discovered game once and persists seeded true', async () => {
    const { backend, open } = openMemory();

    await bootstrapShell({
      ...baseOptions,
      openStorage: open,
      discovery: discoveryOf('teach-cog', 'volcano'),
    });

    expect(profileStore.getState().profile).toMatchObject({
      seeded: true,
      enabledGameIds: ['teach-cog', 'volcano'],
    });
    const persisted = createProfileStorage(backend);
    expect(await persisted.get('seeded')).toBe(true);
    expect(await persisted.get('enabledGameIds')).toEqual(['teach-cog', 'volcano']);
    expect(await persisted.get('schemaVersion')).toBe(SCHEMA_VERSION);
    expect(shellStore.getState().bootStatus).toBe('ready');
  });

  it('does not reseed a stored profile, so a later game stays disabled', async () => {
    const { backend, open } = openMemory();
    const stored = createProfileStorage(backend);
    await stored.set('schemaVersion', SCHEMA_VERSION);
    await stored.set('seeded', true);
    await stored.set('enabledGameIds', ['volcano']);
    await stored.set('stars', { volcano: 2 });

    await bootstrapShell({
      ...baseOptions,
      openStorage: open,
      discovery: discoveryOf('volcano', 'teach-cog'),
    });

    expect(profileStore.getState().profile.enabledGameIds).toEqual(['volcano']);
    expect(profileStore.getState().profile.stars).toEqual({ volcano: 2 });
    expect(await stored.get('enabledGameIds')).toEqual(['volcano']);
  });

  it('keeps an all-disabled stored profile empty instead of reseeding', async () => {
    const { backend, open } = openMemory();
    const stored = createProfileStorage(backend);
    await stored.set('schemaVersion', SCHEMA_VERSION);
    await stored.set('seeded', true);
    await stored.set('enabledGameIds', []);

    await bootstrapShell({
      ...baseOptions,
      openStorage: open,
      discovery: discoveryOf('volcano', 'teach-cog'),
    });

    expect(profileStore.getState().profile.enabledGameIds).toEqual([]);
    expect(await stored.get('enabledGameIds')).toEqual([]);
    expect(shellStore.getState().bootStatus).toBe('ready');
  });

  it('never seeds over a newer-schema stored profile', async () => {
    const { backend, open } = openMemory();
    const stored = createProfileStorage(backend);
    await stored.set('schemaVersion', SCHEMA_VERSION + 1);
    await stored.set('seeded', false);
    await stored.set('enabledGameIds', []);

    await bootstrapShell({
      ...baseOptions,
      openStorage: open,
      discovery: discoveryOf('volcano'),
    });

    expect(profileStore.getState().profile.enabledGameIds).toEqual([]);
    expect(await stored.get('seeded')).toBe(false);
    expect(shellStore.getState().bootWarning).toBe('storage');
  });
});
describe('storage degradation', () => {
  it('boots in memory with the storage warning, never a blank shell', async () => {
    const { open } = openMemory('memory');

    await bootstrapShell({
      ...baseOptions,
      openStorage: open,
      discovery: discoveryOf('volcano'),
    });

    expect(shellStore.getState().bootStatus).toBe('ready');
    expect(shellStore.getState().bootWarning).toBe('storage');
    expect(settingsStore.getState().storageWarning).toBe(true);
    expect(profileStore.getState().profile.seeded).toBe(true);
  });

  it.each(['granted', 'denied', 'unsupported'] as const)(
    'records %s persistence without blocking ready',
    async (result) => {
      const { promise, settle } = createDeferred<PersistenceRequest>();

      await bootstrapShell({
        ...baseOptions,
        openStorage: openMemory().open,
        persistence: () => promise,
        discovery: discoveryOf('volcano'),
      });

      expect(shellStore.getState().bootStatus).toBe('ready');
      expect(shellStore.getState().storagePersistence).toBeNull();
      settle(result);
      await vi.waitFor(() => expect(shellStore.getState().storagePersistence).toBe(result));
    },
  );

  it('warns in development when memory seeding fails during recovery', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const seedFailure = new Error('seed failed');
    vi.spyOn(profileStore.getState(), 'seedEnabledGames').mockRejectedValueOnce(seedFailure);

    await bootstrapShell({
      ...baseOptions,
      openStorage: () => Promise.reject(new Error('backend probe exploded')),
      discovery: discoveryOf('volcano'),
    });

    expect(warn).toHaveBeenCalledWith('[boot] memory seeding failed; the shell still renders and plays.', seedFailure);
    expect(shellStore.getState().bootWarning).toBe('storage');
  });
});
