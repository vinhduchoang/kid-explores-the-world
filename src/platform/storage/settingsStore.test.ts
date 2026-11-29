import { describe, expect, it } from 'vitest';

import type { LanguageCode, Settings, StorageApi } from '../contract';
import { readStoredSettings } from '../../shell/hydration';
import { createMemoryBackend, type MemoryBackend } from './backend';
import { createDefaultSettings, SCHEMA_VERSION } from './defaults';
import { createSettingsStorage } from './namespace';
import { pinCredential } from './profileStoreFixtures';
import { createSettingsStore, type SettingsStoreApi } from './settingsStore';

const createHarness = (): { backend: MemoryBackend; storage: StorageApi; store: SettingsStoreApi } => {
  const backend = createMemoryBackend();
  const storage = createSettingsStorage(backend);
  return { backend, storage, store: createSettingsStore(storage) };
};

/** All backend keys, sorted, so a test can prove the exact namespace writes. */
const storedKeys = (backend: MemoryBackend): string[] => Object.keys(backend.snapshot()).toSorted();

describe('settings store defaults', () => {
  it('starts with English display over Vietnamese mother and no warnings', () => {
    const { store } = createHarness();

    expect(store.getState().settings).toEqual(createDefaultSettings());
    expect(store.getState().settings.displayLanguage).toBe('en');
    expect(store.getState().settings.motherLanguage).toBe('vi');
    expect(store.getState().settings.schemaVersion).toBe(SCHEMA_VERSION);
    expect(store.getState().storageWarning).toBe(false);
    expect(store.getState().voiceWarning).toBeNull();
  });
});

describe('persisted settings setters', () => {
  it('persists every setter immediately and a fresh store hydrates the record', async () => {
    const { backend, storage, store } = createHarness();

    await store.getState().setDisplayLanguage('vi');
    await store.getState().setMotherLanguage('en');
    await store.getState().setMusicVolume(0.2);
    await store.getState().setEffectsVolume(0.9);

    expect(store.getState().settings).toEqual({
      ...createDefaultSettings(),
      displayLanguage: 'vi',
      motherLanguage: 'en',
      musicVolume: 0.2,
      effectsVolume: 0.9,
    });
    // Every settings write also stamps the schema version, so the persisted
    // record carries its migration marker from the first change.
    expect(storedKeys(backend)).toEqual([
      'settings:displayLanguage',
      'settings:effectsVolume',
      'settings:motherLanguage',
      'settings:musicVolume',
      'settings:schemaVersion',
    ]);
    expect(await storage.get<number>('schemaVersion')).toBe(SCHEMA_VERSION);

    const persisted: Settings = {
      schemaVersion: SCHEMA_VERSION,
      displayLanguage: (await storage.get<LanguageCode>('displayLanguage')) ?? 'en',
      motherLanguage: (await storage.get<LanguageCode>('motherLanguage')) ?? 'vi',
      musicVolume: (await storage.get<number>('musicVolume')) ?? 0.5,
      effectsVolume: (await storage.get<number>('effectsVolume')) ?? 0.7,
    };

    const fresh = createSettingsStore(storage);
    fresh.getState().hydrate(persisted);

    expect(fresh.getState().settings).toEqual(persisted);
  });

  it('hydrates a copy so later mutation of the input cannot corrupt store state', () => {
    const { store } = createHarness();
    const settings = createDefaultSettings();

    store.getState().hydrate(settings);
    settings.displayLanguage = 'vi';

    expect(store.getState().settings.displayLanguage).toBe('en');
  });

  it('persists the PIN credential with its version and removes only the PIN when cleared', async () => {
    const { backend, storage, store } = createHarness();

    await store.getState().setPinCredential(pinCredential);
    expect(store.getState().settings.pin).toEqual(pinCredential);
    expect(await storage.get<Settings['pin']>('pin')).toEqual(pinCredential);
    expect(storedKeys(backend)).toEqual(['settings:pin', 'settings:schemaVersion']);

    // Clearing the credential removes only the PIN; the version stamp and any
    // language or volume values must survive for the next boot.
    await store.getState().setPinCredential(undefined);
    expect(store.getState().settings).not.toHaveProperty('pin');
    expect(await storage.get<Settings['pin']>('pin')).toBeUndefined();
    expect(storedKeys(backend)).toEqual(['settings:schemaVersion']);
  });

  it('persists the last update check timestamp and hydrates it', async () => {
    const { storage, store } = createHarness();
    const iso = '2026-03-04T05:06:07.000Z';

    await store.getState().setLastUpdateCheckAt(iso);
    expect(store.getState().lastUpdateCheckAt).toBe(iso);
    expect(await storage.get<string>('lastUpdateCheckAt')).toBe(iso);

    const fresh = createSettingsStore(storage);
    fresh.getState().hydrate(createDefaultSettings(), iso);

    expect(fresh.getState().lastUpdateCheckAt).toBe(iso);
  });
});

describe('settings write ordering', () => {
  it('keeps the value and lets the next read migrate it when the version stamp fails', async () => {
    const backend = createMemoryBackend();
    const scoped = createSettingsStorage(backend);
    const stampFailingStorage: StorageApi = {
      ...scoped,
      set: async (key, value) => {
        if (key === 'schemaVersion') {
          throw new Error('QuotaExceededError');
        }
        await scoped.set(key, value);
      },
    };
    const store = createSettingsStore(stampFailingStorage);

    await expect(store.getState().setDisplayLanguage('vi')).rejects.toThrow('QuotaExceededError');

    // The value lands before the stamp, so the parent's change is still stored
    // even though its schema marker is missing.
    expect(await scoped.get<LanguageCode>('displayLanguage')).toBe('vi');
    expect(await scoped.get<number>('schemaVersion')).toBeUndefined();

    // The next boot reads the versionless record as v0 and migrates it forward.
    const reloaded = await readStoredSettings(createSettingsStorage(backend));
    expect(reloaded.warning).toBeNull();
    expect(reloaded.state.schemaVersion).toBe(SCHEMA_VERSION);
    expect(reloaded.state.displayLanguage).toBe('vi');
  });
});

describe('runtime warnings stay in memory', () => {
  it('holds exactly one voice-warning language at a time', () => {
    const { backend, store } = createHarness();

    store.getState().setVoiceWarning('vi');
    expect(store.getState().voiceWarning).toBe('vi');

    store.getState().setVoiceWarning('en');
    expect(store.getState().voiceWarning).toBe('en');

    store.getState().setVoiceWarning(null);
    expect(store.getState().voiceWarning).toBeNull();
    expect(storedKeys(backend)).toEqual([]);
  });

  it('tracks the storage warning without persisting it', () => {
    const { backend, storage, store } = createHarness();

    store.getState().setStorageWarning(true);
    expect(store.getState().storageWarning).toBe(true);

    const fresh = createSettingsStore(storage);
    expect(fresh.getState().storageWarning).toBe(false);
    expect(storedKeys(backend)).toEqual([]);
  });

  it('never writes a key outside the settings namespace', async () => {
    const { backend, store } = createHarness();

    await store.getState().setDisplayLanguage('vi');
    await store.getState().setPinCredential(pinCredential);

    expect(storedKeys(backend).every((key) => key.startsWith('settings:'))).toBe(true);
  });
});