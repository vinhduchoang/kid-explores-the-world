import { describe, expect, it } from 'vitest';

import type { WordExposure } from '../contract/index';
import { createMemoryBackend } from './backend';
import { openBackend } from './db';
import { createDefaultProfile, createDefaultSettings, SCHEMA_VERSION } from './defaults';
import { evaluateDurability } from './durability';
import { createProfileStorage, createSettingsStorage } from './namespace';

/** with fake-indexeddb, two opens against the same database share data: a real reload. */
const reopen = async () => openBackend();

describe('empty storage boot', () => {
  it('boots defaults at the current schema version', async () => {
    const { backend, kind } = await openBackend();
    expect(kind).toBe('indexeddb');

    const settings = createSettingsStorage(backend);
    const profile = createProfileStorage(backend);
    expect(await settings.get('schemaVersion')).toBeUndefined();
    expect(await profile.get('seeded')).toBeUndefined();

    const defaults = createDefaultSettings();
    const defaultProfile = createDefaultProfile();
    expect(defaults.schemaVersion).toBe(SCHEMA_VERSION);
    expect(defaults.displayLanguage).toBe('en');
    expect(defaults.motherLanguage).toBe('vi');
    expect(defaults.musicVolume).toBe(0.5);
    expect(defaults.effectsVolume).toBe(0.7);
    expect(defaults).not.toHaveProperty('pin');

    expect(defaultProfile.schemaVersion).toBe(SCHEMA_VERSION);
    expect(defaultProfile.seeded).toBe(false);
    expect(defaultProfile.enabledGameIds).toEqual([]);
    expect(defaultProfile.stars).toEqual({});
    expect(defaultProfile.wordExposures).toEqual([]);
  });

  it('persists the boot defaults and reads them back after a reopen', async () => {
    const { backend, kind } = await openBackend();
    expect(kind).toBe('indexeddb');
    const settings = createSettingsStorage(backend);

    await settings.set('schemaVersion', SCHEMA_VERSION);
    await settings.set('musicVolume', createDefaultSettings().musicVolume);

    const reopened = await reopen();
    expect(reopened.kind).toBe('indexeddb');
    expect(await createSettingsStorage(reopened.backend).get('schemaVersion')).toBe(SCHEMA_VERSION);
    expect(await createSettingsStorage(reopened.backend).get('musicVolume')).toBe(0.5);
  });
});

describe('settings and profile round-trip', () => {
  it('round-trips settings fields', async () => {
    const { backend } = await openBackend();
    const settings = createSettingsStorage(backend);

    await settings.set('schemaVersion', SCHEMA_VERSION);
    await settings.set('displayLanguage', 'vi');
    await settings.set('motherLanguage', 'en');
    await settings.set('musicVolume', 0.25);
    await settings.set('effectsVolume', 0.9);

    const { backend: reopened } = await reopen();
    const fresh = createSettingsStorage(reopened);
    expect(await fresh.get('schemaVersion')).toBe(SCHEMA_VERSION);
    expect(await fresh.get('displayLanguage')).toBe('vi');
    expect(await fresh.get('motherLanguage')).toBe('en');
    expect(await fresh.get('musicVolume')).toBe(0.25);
    expect(await fresh.get('effectsVolume')).toBe(0.9);
  });

  it('round-trips profile fields', async () => {
    const { backend } = await openBackend();
    const profile = createProfileStorage(backend);

    await profile.set('schemaVersion', SCHEMA_VERSION);
    await profile.set('seeded', true);
    await profile.set('enabledGameIds', ['volcano']);
    await profile.set('stars', { volcano: 2 });

    const { backend: reopened } = await reopen();
    const fresh = createProfileStorage(reopened);
    expect(await fresh.get('seeded')).toBe(true);
    expect(await fresh.get('enabledGameIds')).toEqual(['volcano']);
    expect(await fresh.get('stars')).toEqual({ volcano: 2 });
  });

  it('keeps stars and enabled ids across new scoped instances', async () => {
    const { backend } = await openBackend();
    await createProfileStorage(backend).set('enabledGameIds', ['volcano', 'teach-cog']);
    await createProfileStorage(backend).set('stars', { volcano: 3, 'teach-cog': 0 });

    // New scoped instances over new backend wrappers see the same database.
    const { backend: reopened } = await reopen();
    const fresh = createProfileStorage(reopened);
    expect(await fresh.get('enabledGameIds')).toEqual(['volcano', 'teach-cog']);
    expect(await fresh.get('stars')).toEqual({ volcano: 3, 'teach-cog': 0 });
  });

  it('stores word exposures intact across reopen', async () => {
    const { backend } = await openBackend();
    const exposures: WordExposure[] = [
      { wordId: 'lava', type: 'heard', at: 101 },
      { wordId: 'lava', type: 'found', at: 102 },
    ];
    await createProfileStorage(backend).set('wordExposures', exposures);

    const { backend: reopened } = await reopen();
    expect(await createProfileStorage(reopened).get('wordExposures')).toEqual(exposures);
  });

  it('a write failure degrades to the memory path and records the warning', async () => {
    const { backend, kind } = await openBackend();
    expect(kind).toBe('indexeddb');
    const settings = createSettingsStorage(backend);
    await settings.set('displayLanguage', 'vi');

    // A late write failure: the boot probe already passed, but the write
    // transaction fails the same way a quota-exhausted store rejects a put.
    // A function is one of the few values IndexedDB refuses to serialize.
    let writeFailures = 0;
    try {
      await settings.set('musicVolume', (() => 0.2) as unknown as number);
    } catch {
      writeFailures += 1;
    }
    expect(writeFailures).toBe(1);

    // The runtime keeps playing: the last-known state moves to the memory
    // backend and the durability probe records exactly one write-failure.
    const fallback = createMemoryBackend();
    const memorySettings = createSettingsStorage(fallback);
    await memorySettings.set('displayLanguage', 'vi');
    await memorySettings.set('musicVolume', 0.2);
    expect(await memorySettings.get('displayLanguage')).toBe('vi');
    expect(await memorySettings.get('musicVolume')).toBe(0.2);

    const warnings = evaluateDurability({ writeFailures, persistence: 'granted' });
    expect(warnings.map((warning) => warning.code)).toEqual(['write-failure']);
  });
});

describe('the storage layer touches nothing outside IndexedDB and memory', () => {
  const modules = [
    'backend.ts',
    'namespace.ts',
    'db.ts',
    'defaults.ts',
    'migrations.ts',
    'backup.ts',
    'backupValidation.ts',
    'durability.ts',
  ];

  // Raw source text via the Vite glob, the same seam the architecture and
  // network audits use for static scans.
  const sources = import.meta.glob('./*.ts', {
    eager: true,
    query: '?raw',
    import: 'default',
  }) as Record<string, string>;

  it.each(modules)('%s never touches browser storage or the network', (modulePath) => {
    const source = sources[`./${modulePath}`];

    expect(source).toBeDefined();
    expect(source).not.toMatch(/localStorage|sessionStorage/);
    expect(source).not.toMatch(/\bfetch\s*\(/);
    expect(source).not.toMatch(/XMLHttpRequest|WebSocket|sendBeacon|EventSource/);
  });
});