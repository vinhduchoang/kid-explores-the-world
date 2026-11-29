import { beforeEach, describe, expect, it } from 'vitest';

import type { WordExposure } from '../platform/contract';
import { createMemoryBackend } from '../platform/storage/backend';
import { createDefaultProfile, createDefaultSettings, SCHEMA_VERSION } from '../platform/storage/defaults';
import { createProfileStorage, createSettingsStorage } from '../platform/storage/namespace';
import { profileStore } from '../platform/storage/profileStore';
import { settingsStore } from '../platform/storage/settingsStore';
import { bindStorage, hydrateStores, readStoredProfile } from './hydration';

/**
 * Stored profile reading and both-store hydration (BR-19, BR-22; CK-7):
 * absent storage is unseeded, every stored profile migrates with
 * `seeded: true`, an all-disabled choice survives, and a newer-schema record
 * is reported without being rewritten. Settings reading lives in
 * `hydrationSettings.test.ts`.
 */

const EXPOSURE: WordExposure = { wordId: 'lava', type: 'found', at: 101 };

beforeEach(() => {
  settingsStore.getState().hydrate(createDefaultSettings());
  settingsStore.getState().setStorageWarning(false);
  profileStore.getState().hydrate(createDefaultProfile());
});

describe('readStoredProfile', () => {
  it('returns unseeded defaults when storage holds no profile at all', async () => {
    const result = await readStoredProfile(createProfileStorage(createMemoryBackend()));

    expect(result.warning).toBeNull();
    expect(result.state).toMatchObject({ seeded: false, enabledGameIds: [] });
  });

  it('migrates a v0 profile to seeded true and preserves every child record', async () => {
    const storage = createProfileStorage(createMemoryBackend());
    await storage.set('schemaVersion', 0);
    await storage.set('enabledGameIds', []);
    await storage.set('stars', { volcano: 2 });
    await storage.set('wordExposures', [EXPOSURE]);

    const result = await readStoredProfile(storage);

    expect(result.warning).toBeNull();
    expect(result.state.schemaVersion).toBe(SCHEMA_VERSION);
    expect(result.state.seeded).toBe(true);
    expect(result.state.enabledGameIds).toEqual([]);
    expect(result.state.stars).toEqual({ volcano: 2 });
    expect(result.state.wordExposures).toEqual([EXPOSURE]);
  });

  it('keeps an all-disabled stored profile empty instead of inferring a first boot', async () => {
    const storage = createProfileStorage(createMemoryBackend());
    await storage.set('schemaVersion', SCHEMA_VERSION);
    await storage.set('seeded', true);
    await storage.set('enabledGameIds', []);

    const result = await readStoredProfile(storage);

    expect(result.state.seeded).toBe(true);
    expect(result.state.enabledGameIds).toEqual([]);
  });

  it('reports a newer-schema profile without downgrading or rewriting it', async () => {
    const storage = createProfileStorage(createMemoryBackend());
    await storage.set('schemaVersion', SCHEMA_VERSION + 1);
    await storage.set('seeded', false);
    await storage.set('enabledGameIds', ['volcano']);

    const result = await readStoredProfile(storage);

    expect(result.warning).toBe('newer-schema');
    expect(result.state.enabledGameIds).toEqual(['volcano']);
    // The unknown marker is taken as stored; boot must not reseed over it.
    expect(result.state.seeded).toBe(false);
  });
});

describe('hydrateStores', () => {
  it('hydrates both stores and reports the profile warning separately', async () => {
    const backend = createMemoryBackend();
    const stored = createProfileStorage(backend);
    await stored.set('schemaVersion', SCHEMA_VERSION + 1);
    await stored.set('seeded', true);
    await stored.set('enabledGameIds', ['volcano']);
    bindStorage({ backend, kind: 'indexeddb' });

    const result = await hydrateStores();

    expect(result.settingsWarning).toBeNull();
    expect(result.profileWarning).toBe('newer-schema');
    expect(profileStore.getState().profile.enabledGameIds).toEqual(['volcano']);
    expect(settingsStore.getState().settings.displayLanguage).toBe('en');
    // A clean IndexedDB open clears the fallback warning for this session.
    expect(settingsStore.getState().storageWarning).toBe(false);
  });

  it('restores the persisted last update check time into the settings store', async () => {
    const backend = createMemoryBackend();
    const iso = '2026-03-04T05:06:07.000Z';
    await createSettingsStorage(backend).set('lastUpdateCheckAt', iso);
    bindStorage({ backend, kind: 'indexeddb' });

    await hydrateStores();

    expect(settingsStore.getState().lastUpdateCheckAt).toBe(iso);
  });

  it('clears a stale update check time when none is stored', async () => {
    settingsStore.getState().hydrate(createDefaultSettings(), '2026-01-01T00:00:00.000Z');
    bindStorage({ backend: createMemoryBackend(), kind: 'indexeddb' });

    await hydrateStores();

    expect(settingsStore.getState().lastUpdateCheckAt).toBeNull();
  });
});