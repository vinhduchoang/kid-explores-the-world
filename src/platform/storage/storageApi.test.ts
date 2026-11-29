import { describe, expect, it } from 'vitest';

import type { StorageApi } from '../contract/index';
import { createMemoryBackend, type MemoryBackend } from './backend';
import {
  GAME_PREFIX,
  PROFILE_PREFIX,
  SETTINGS_PREFIX,
  assertRelativeStorageKey,
  createGameStorage,
  createProfileStorage,
  createScopedStorage,
  createSettingsStorage,
} from './namespace';

/** All keys a backend stores, including ones outside any factory-built scope. */
const storedKeys = (backend: MemoryBackend): string[] => Object.keys(backend.snapshot());

const scoped = (): { backend: MemoryBackend; settings: StorageApi; profile: StorageApi; volcano: StorageApi; cog: StorageApi } => {
  const backend = createMemoryBackend();
  return {
    backend,
    settings: createSettingsStorage(backend),
    profile: createProfileStorage(backend),
    volcano: createGameStorage(backend, 'volcano'),
    cog: createGameStorage(backend, 'teach-cog'),
  };
};

describe('assertRelativeStorageKey', () => {
  it('accepts plain relative keys', () => {
    expect(() => assertRelativeStorageKey('stars')).not.toThrow();
    expect(() => assertRelativeStorageKey('schemaVersion')).not.toThrow();
  });

  it('rejects an empty key', () => {
    expect(() => assertRelativeStorageKey('')).toThrow();
  });

  it('rejects any key containing a namespace separator', () => {
    expect(() => assertRelativeStorageKey('profile:stars')).toThrow();
    expect(() => assertRelativeStorageKey('settings:musicVolume')).toThrow();
    expect(() => assertRelativeStorageKey('game:volcano:stars')).toThrow();
    expect(() => assertRelativeStorageKey('a:b')).toThrow();
    expect(() => assertRelativeStorageKey(':')).toThrow();
  });
});

describe('game storage namespace isolation', () => {
  it('writes only game:<id>:* keys', async () => {
    const { backend, volcano } = scoped();
    await volcano.set('stars', 2);
    await volcano.set('visited', true);

    expect(storedKeys(backend)).toEqual(['game:volcano:stars', 'game:volcano:visited']);
  });

  it('reads only its own game namespace', async () => {
    const { backend, volcano, cog } = scoped();
    await backend.set('game:volcano:stars', 3);
    await backend.set('game:teach-cog:stars', 1);

    expect(await volcano.get('stars')).toBe(3);
    expect(await cog.get('stars')).toBe(1);
    await expect(volcano.get('teach-cog:stars')).rejects.toThrow();
  });

  it('cannot read or write another game, settings, or profile namespace', async () => {
    const { volcano } = scoped();
    await volcano.set('stars', 2);

    await expect(volcano.get('teach-cog:stars')).rejects.toThrow();
    await expect(volcano.get('cog:stars')).rejects.toThrow();
    await expect(volcano.get('settings:musicVolume')).rejects.toThrow();
    await expect(volcano.get('profile:seeded')).rejects.toThrow();
    await expect(volcano.set('profile:stars', 5)).rejects.toThrow();
    await expect(volcano.set('settings:musicVolume', 0.1)).rejects.toThrow();
    await expect(volcano.remove('teach-cog:stars')).rejects.toThrow();
    await expect(volcano.get('')).rejects.toThrow();
  });
});

describe('settings and profile namespace isolation', () => {
  it('settings writes only its own prefix', async () => {
    const { backend, settings } = scoped();
    await settings.set('musicVolume', 0.3);
    await settings.set('displayLanguage', 'vi');

    expect(storedKeys(backend)).toEqual(['settings:musicVolume', 'settings:displayLanguage']);
  });

  it('profile writes only its own prefix', async () => {
    const { backend, profile } = scoped();
    await profile.set('seeded', true);
    await profile.set('stars', { volcano: 1 });

    expect(storedKeys(backend)).toEqual(['profile:seeded', 'profile:stars']);
  });

  it('settings cannot reach profile or game namespaces', async () => {
    const { settings } = scoped();
    await settings.set('schemaVersion', 1);

    await expect(settings.get('profile:seeded')).rejects.toThrow();
    await expect(settings.set('game:volcano:stars', 1)).rejects.toThrow();
    await expect(settings.remove('profile:stars')).rejects.toThrow();
  });

  it('profile cannot reach settings or game namespaces', async () => {
    const { profile } = scoped();
    await profile.set('seeded', false);

    await expect(profile.get('settings:musicVolume')).rejects.toThrow();
    await expect(profile.set('settings:musicVolume', 0.4)).rejects.toThrow();
    await expect(profile.remove('game:teach-cog:state')).rejects.toThrow();
  });
});

describe('keys() returns relative keys', () => {
  it('lists only the scope, with its prefix stripped', async () => {
    const { backend } = scoped();
    await createSettingsStorage(backend).set('schemaVersion', 1);
    await createProfileStorage(backend).set('seeded', true);
    await createGameStorage(backend, 'volcano').set('stars', 2);
    await createGameStorage(backend, 'teach-cog').set('stars', 1);

    expect(await createSettingsStorage(backend).keys()).toEqual(['schemaVersion']);
    expect(await createProfileStorage(backend).keys()).toEqual(['seeded']);
    expect(await createGameStorage(backend, 'volcano').keys()).toEqual(['stars']);
    expect(await createGameStorage(backend, 'teach-cog').keys()).toEqual(['stars']);
  });

  it('is empty for a scope that has never been written', async () => {
    expect(await createGameStorage(createMemoryBackend(), 'volcano').keys()).toEqual([]);
  });

  it('never leaks a foreign namespace key', async () => {
    const backend = createMemoryBackend();
    // Hand-placed keys outside any of the three factory prefixes never surface.
    await createScopedStorage(backend, 'settings:').set('musicVolume', 0.5);
    await createScopedStorage(backend, 'other:').set('secret', 'x');

    expect(await createSettingsStorage(backend).keys()).toEqual(['musicVolume']);
    expect(storedKeys(backend)).toContain('other:secret');
  });
});

describe('namespace constants', () => {
  it('expose the three documented prefixes', () => {
    expect(SETTINGS_PREFIX).toBe('settings:');
    expect(PROFILE_PREFIX).toBe('profile:');
    expect(GAME_PREFIX).toBe('game:');
  });
});