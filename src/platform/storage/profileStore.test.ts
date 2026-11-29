import { describe, expect, it } from 'vitest';

import { createDefaultProfile, SCHEMA_VERSION } from './defaults';
import { openBackend } from './db';
import { createGameStorage, createProfileStorage, createSettingsStorage } from './namespace';
import { createProfileStore } from './profileStore';
import {
  createProfileStoreHarness,
  gameKeys,
  readPersistedProfile,
} from './profileStoreFixtures';

describe('first-boot seeding', () => {
  it('enables every discovered game once and persists seeded: true', async () => {
    const { profileStorage, store } = createProfileStoreHarness();

    await store.getState().seedEnabledGames(['volcano', 'teach-cog']);

    expect(store.getState().profile.seeded).toBe(true);
    expect(store.getState().profile.enabledGameIds).toEqual(['volcano', 'teach-cog']);
    expect(store.getState().isEnabled('volcano')).toBe(true);
    expect(store.getState().isEnabled('teach-cog')).toBe(true);
    expect(await profileStorage.get('seeded')).toBe(true);
    expect(await profileStorage.get('enabledGameIds')).toEqual(['volcano', 'teach-cog']);
    expect(await profileStorage.get('schemaVersion')).toBe(SCHEMA_VERSION);
  });

  it('records each discovered id once', async () => {
    const { store } = createProfileStoreHarness();

    await store.getState().seedEnabledGames(['volcano', 'volcano', 'teach-cog', '']);

    expect(store.getState().profile.enabledGameIds).toEqual(['volcano', 'teach-cog']);
  });

  it('leaves a later-added game disabled and never rewrites a seeded profile', async () => {
    const { backend, store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano', 'teach-cog']);
    const afterFirstSeed = backend.snapshot();

    await store.getState().seedEnabledGames(['volcano', 'teach-cog', 'later-game']);

    expect(store.getState().profile.enabledGameIds).toEqual(['volcano', 'teach-cog']);
    expect(store.getState().isEnabled('later-game')).toBe(false);
    expect(backend.snapshot()).toEqual(afterFirstSeed);
  });

  it('keeps an all-disabled profile empty across rehydration and reseeding', async () => {
    const { backend, profileStorage, store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano', 'teach-cog']);
    await store.getState().toggleGame('volcano');
    await store.getState().toggleGame('teach-cog');

    expect(store.getState().profile.enabledGameIds).toEqual([]);
    const persisted = await readPersistedProfile(profileStorage);
    expect(persisted.seeded).toBe(true);
    expect(persisted.enabledGameIds).toEqual([]);

    const reopened = createProfileStore({
      profileStorage: createProfileStorage(backend),
      settingsStorage: createSettingsStorage(backend),
    });
    reopened.getState().hydrate(persisted);
    await reopened.getState().seedEnabledGames(['volcano', 'teach-cog']);

    expect(reopened.getState().profile.enabledGameIds).toEqual([]);
    expect(reopened.getState().profile.seeded).toBe(true);
  });
});

describe('game toggles', () => {
  it('toggles only the enabled list and leaves stars and exposures untouched', async () => {
    const { backend, store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano', 'teach-cog']);
    await store.getState().awardStar('volcano', 3);
    await store.getState().recordExposure('lava', 'found', 100);

    const starsBefore = store.getState().profile.stars;
    const exposuresBefore = store.getState().profile.wordExposures;

    await store.getState().toggleGame('volcano');
    expect(store.getState().isEnabled('volcano')).toBe(false);
    expect(store.getState().profile.stars).toEqual(starsBefore);
    expect(store.getState().profile.wordExposures).toEqual(exposuresBefore);

    await store.getState().toggleGame('volcano');
    expect(store.getState().isEnabled('volcano')).toBe(true);
    expect(store.getState().profile.stars).toEqual(starsBefore);
    expect(store.getState().profile.wordExposures).toEqual(exposuresBefore);
    expect(gameKeys(backend)).toEqual({});
  });

  it('never deletes game-private data when a game is disabled', async () => {
    const { backend, store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano']);
    await createGameStorage(backend, 'volcano').set('progress', { stage: 2 });
    const before = gameKeys(backend);

    await store.getState().toggleGame('volcano');

    expect(gameKeys(backend)).toEqual(before);
  });

  it('leaves another game enabled when one is disabled', async () => {
    const { store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano', 'teach-cog']);

    await store.getState().toggleGame('volcano');

    expect(store.getState().isEnabled('volcano')).toBe(false);
    expect(store.getState().isEnabled('teach-cog')).toBe(true);
  });
});

describe('persistence over IndexedDB', () => {
  it('keeps an all-disabled profile and its word history across a reopen', async () => {
    const first = await openBackend();
    expect(first.kind).toBe('indexeddb');
    const store = createProfileStore({
      profileStorage: createProfileStorage(first.backend),
      settingsStorage: createSettingsStorage(first.backend),
    });
    store.getState().hydrate(createDefaultProfile());
    await store.getState().seedEnabledGames(['volcano', 'teach-cog']);
    await store.getState().toggleGame('volcano');
    await store.getState().toggleGame('teach-cog');
    await store.getState().recordExposure('lava', 'found', 7);

    // A second open of the same database behaves like a page reload.
    const reopened = await openBackend();
    const profileStorage = createProfileStorage(reopened.backend);
    const fresh = createProfileStore({
      profileStorage,
      settingsStorage: createSettingsStorage(reopened.backend),
    });
    fresh.getState().hydrate(await readPersistedProfile(profileStorage));
    await fresh.getState().seedEnabledGames(['volcano', 'teach-cog']);

    expect(fresh.getState().profile.enabledGameIds).toEqual([]);
    expect(fresh.getState().profile.seeded).toBe(true);
    expect(fresh.getState().getGarden()).toEqual(['lava']);
  });

  it('resets stars without losing word history over IndexedDB', async () => {
    const first = await openBackend();
    const store = createProfileStore({
      profileStorage: createProfileStorage(first.backend),
      settingsStorage: createSettingsStorage(first.backend),
    });
    store.getState().hydrate(createDefaultProfile());
    await store.getState().seedEnabledGames(['volcano']);
    await store.getState().awardStar('volcano', 3);
    await store.getState().recordExposure('lava', 'found', 7);
    await store.getState().resetStars();

    const reopened = await openBackend();
    const profileStorage = createProfileStorage(reopened.backend);
    const fresh = createProfileStore({
      profileStorage,
      settingsStorage: createSettingsStorage(reopened.backend),
    });
    fresh.getState().hydrate(await readPersistedProfile(profileStorage));

    expect(fresh.getState().profile.stars).toEqual({});
    expect(fresh.getState().getGarden()).toEqual(['lava']);
  });
});