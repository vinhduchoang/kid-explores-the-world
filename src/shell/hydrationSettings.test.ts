import { describe, expect, it } from 'vitest';

import { createMemoryBackend } from '../platform/storage/backend';
import { createDefaultSettings, SCHEMA_VERSION } from '../platform/storage/defaults';
import { createSettingsStorage } from '../platform/storage/namespace';
import { pinCredential } from '../platform/storage/profileStoreFixtures';
import { createSettingsStore } from '../platform/storage/settingsStore';
import { readStoredSettings } from './hydration';

/**
 * Stored settings reading (BR-10, BR-19, BR-22; CK-7, CK-12, CK-17).
 *
 * A versionless record is real parent data, not absent storage: languages,
 * volumes, and the hashed PIN must survive the next reload. A newer-schema
 * record is reported without being rewritten.
 */

describe('readStoredSettings', () => {
  it('returns current defaults when storage holds no settings record', async () => {
    const result = await readStoredSettings(createSettingsStorage(createMemoryBackend()));

    expect(result.warning).toBeNull();
    expect(result.state).toEqual(createDefaultSettings());
  });

  it('migrates v0 settings forward while preserving languages, volumes, and PIN', async () => {
    const storage = createSettingsStorage(createMemoryBackend());
    await storage.set('schemaVersion', 0);
    await storage.set('displayLanguage', 'vi');
    await storage.set('motherLanguage', 'en');
    await storage.set('musicVolume', 0.2);
    await storage.set('effectsVolume', 0.8);
    await storage.set('pin', pinCredential);

    const result = await readStoredSettings(storage);

    expect(result.warning).toBeNull();
    expect(result.state).toMatchObject({
      schemaVersion: SCHEMA_VERSION,
      displayLanguage: 'vi',
      motherLanguage: 'en',
      musicVolume: 0.2,
      effectsVolume: 0.8,
      pin: pinCredential,
    });
  });

  it('keeps a stored settings record that has no version key', async () => {
    // Field-by-field settings writes exist without a version stamp (the shape
    // shipped before the stamp was paired with every write). Languages and the
    // PIN are real parent data, so a reload must migrate them forward instead
    // of discarding them for defaults.
    const storage = createSettingsStorage(createMemoryBackend());
    await storage.set('displayLanguage', 'vi');
    await storage.set('motherLanguage', 'en');
    await storage.set('musicVolume', 0.2);
    await storage.set('effectsVolume', 0.8);
    await storage.set('pin', pinCredential);

    const result = await readStoredSettings(storage);

    expect(result.warning).toBeNull();
    expect(result.state).toMatchObject({
      schemaVersion: SCHEMA_VERSION,
      displayLanguage: 'vi',
      motherLanguage: 'en',
      musicVolume: 0.2,
      effectsVolume: 0.8,
      pin: pinCredential,
    });
  });

  it('hydrates settings and the PIN written by the setters after a reload', async () => {
    const backend = createMemoryBackend();
    const store = createSettingsStore(createSettingsStorage(backend));
    await store.getState().setDisplayLanguage('vi');
    await store.getState().setMusicVolume(0.2);
    await store.getState().setPinCredential(pinCredential);

    // A new scoped API over the same backend is the next page load.
    const result = await readStoredSettings(createSettingsStorage(backend));

    expect(result.warning).toBeNull();
    expect(result.state).toMatchObject({
      schemaVersion: SCHEMA_VERSION,
      displayLanguage: 'vi',
      musicVolume: 0.2,
      pin: pinCredential,
    });
  });

  it('ignores boot metadata alone and yields current defaults', async () => {
    const storage = createSettingsStorage(createMemoryBackend());
    await storage.set('lastUpdateCheckAt', '2026-03-04T05:06:07.000Z');

    const result = await readStoredSettings(storage);

    expect(result.warning).toBeNull();
    expect(result.state).toEqual(createDefaultSettings());
  });

  it('reports a newer-schema settings record without downgrading it', async () => {
    const storage = createSettingsStorage(createMemoryBackend());
    await storage.set('schemaVersion', SCHEMA_VERSION + 1);
    await storage.set('displayLanguage', 'vi');

    const result = await readStoredSettings(storage);

    expect(result.warning).toBe('newer-schema');
    expect(result.state.schemaVersion).toBe(SCHEMA_VERSION + 1);
    expect(result.state.displayLanguage).toBe('vi');
  });
});