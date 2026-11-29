import { describe, expect, it, vi } from 'vitest';

import { createMemoryBackend } from './backend';
import { planRestore } from './backup';
import { validDocument } from './backupFixtures';
import { createDefaultProfile, SCHEMA_VERSION } from './defaults';
import { openBackend } from './db';
import { createGameStorage, createProfileStorage, createSettingsStorage } from './namespace';
import { createProfileStore } from './profileStore';
import {
  createProfileStoreHarness,
  gameKeys,
  pinCredential,
  readPersistedProfile,
  validatedBackup,
} from './profileStoreFixtures';

describe('restore', () => {
  it('applies settings and profile, sets seeded: true, clears the PIN, and leaves game data untouched', async () => {
    const onSettingsRestored = vi.fn();
    const backend = createMemoryBackend();
    const settingsStorage = createSettingsStorage(backend);
    const profileStorage = createProfileStorage(backend);
    const store = createProfileStore({ profileStorage, settingsStorage, onSettingsRestored });
    store.getState().hydrate({
      ...createDefaultProfile(),
      seeded: true,
      enabledGameIds: ['teach-cog'],
      stars: { 'teach-cog': 1 },
    });
    await settingsStorage.set('pin', pinCredential);
    await settingsStorage.set('displayLanguage', 'vi');
    await createGameStorage(backend, 'volcano').set('progress', { stage: 2 });
    await createGameStorage(backend, 'teach-cog').set('progress', { stage: 1 });
    const gameDataBefore = gameKeys(backend);

    const plan = planRestore(validatedBackup(validDocument()));
    const applied = await store.getState().applyRestore(plan);

    expect(applied).toBe(true);
    expect(await settingsStorage.get('pin')).toBeUndefined();
    expect(await settingsStorage.get('displayLanguage')).toBe('en');
    expect(await settingsStorage.get('motherLanguage')).toBe('vi');
    expect(await settingsStorage.get('musicVolume')).toBe(0.4);
    expect(await settingsStorage.get('effectsVolume')).toBe(0.6);
    expect(await settingsStorage.get('schemaVersion')).toBe(SCHEMA_VERSION);

    expect(await profileStorage.get('seeded')).toBe(true);
    expect(await profileStorage.get('enabledGameIds')).toEqual(['volcano']);
    expect(await profileStorage.get('stars')).toEqual({ volcano: 2 });
    expect(await profileStorage.get('wordExposures')).toEqual([
      { wordId: 'lava', type: 'found', at: 1 },
    ]);

    expect(store.getState().profile.seeded).toBe(true);
    expect(store.getState().profile.enabledGameIds).toEqual(['volcano']);
    expect(onSettingsRestored).toHaveBeenCalledWith(
      expect.objectContaining({ displayLanguage: 'en', musicVolume: 0.4 }),
    );
    expect(gameKeys(backend)).toEqual(gameDataBefore);
    expect(Object.keys(gameKeys(backend))).toHaveLength(2);
  });

  it('rejects a newer-schema plan without writing anything', async () => {
    const onSettingsRestored = vi.fn();
    const { backend, settingsStorage, store } = createProfileStoreHarness(onSettingsRestored);
    await settingsStorage.set('pin', pinCredential);
    const newer = validDocument();
    newer['schemaVersion'] = SCHEMA_VERSION + 1;
    const plan = planRestore(validatedBackup(newer));
    const before = backend.snapshot();

    const applied = await store.getState().applyRestore(plan);

    expect(applied).toBe(false);
    expect(backend.snapshot()).toEqual(before);
    expect(onSettingsRestored).not.toHaveBeenCalled();
  });

  it('writes only the settings and profile namespaces', async () => {
    const { backend, store } = createProfileStoreHarness();
    const plan = planRestore(validatedBackup(validDocument()));

    await store.getState().applyRestore(plan);

    const namespaces = Object.keys(backend.snapshot()).map((key) => key.split(':')[0]);
    expect([...new Set(namespaces)].toSorted()).toEqual(['profile', 'settings']);
  });

  it('restores through IndexedDB and leaves game data in place', async () => {
    const first = await openBackend();
    await createGameStorage(first.backend, 'volcano').set('progress', { stage: 3 });
    const store = createProfileStore({
      profileStorage: createProfileStorage(first.backend),
      settingsStorage: createSettingsStorage(first.backend),
    });

    await store.getState().applyRestore(planRestore(validatedBackup(validDocument())));

    // A second open proves the restored record actually persisted.
    const reopened = await openBackend();
    const settingsStorage = createSettingsStorage(reopened.backend);
    const profileStorage = createProfileStorage(reopened.backend);
    const persisted = await readPersistedProfile(profileStorage);

    expect(persisted.seeded).toBe(true);
    expect(persisted.enabledGameIds).toEqual(['volcano']);
    expect(persisted.stars).toEqual({ volcano: 2 });
    expect(persisted.wordExposures).toEqual([{ wordId: 'lava', type: 'found', at: 1 }]);
    expect(await settingsStorage.get('pin')).toBeUndefined();
    expect(await settingsStorage.get('displayLanguage')).toBe('en');
    expect(await createGameStorage(reopened.backend, 'volcano').get('progress')).toEqual({
      stage: 3,
    });
  });
});

describe('last export timestamp', () => {
  it('persists under settings and round-trips through hydration', async () => {
    const { backend, settingsStorage, profileStorage, store } = createProfileStoreHarness();
    const iso = '2026-04-05T06:07:08.000Z';

    await store.getState().setLastExportAt(iso);

    expect(store.getState().lastExportAt).toBe(iso);
    expect(await settingsStorage.get('lastExportAt')).toBe(iso);

    const reopened = createProfileStore({
      profileStorage: createProfileStorage(backend),
      settingsStorage: createSettingsStorage(backend),
    });
    const persistedProfile = await readPersistedProfile(profileStorage);
    const persistedExportAt = await settingsStorage.get<string>('lastExportAt');
    reopened.getState().hydrate(persistedProfile, persistedExportAt);

    expect(reopened.getState().lastExportAt).toBe(iso);
    expect(reopened.getState().profile).toEqual(persistedProfile);
  });

  it('hydrates a copy so later mutation of the input cannot corrupt store state', () => {
    const { store } = createProfileStoreHarness();
    const profile = createDefaultProfile();
    profile.enabledGameIds.push('volcano');

    store.getState().hydrate(profile);
    profile.enabledGameIds.push('teach-cog');

    expect(store.getState().profile.enabledGameIds).toEqual(['volcano']);
  });
});