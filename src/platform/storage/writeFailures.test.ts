import { beforeEach, describe, expect, it } from 'vitest';

import type { StorageApi } from '../contract/index';
import { createMemoryBackend } from './backend';
import { createDefaultSettings } from './defaults';
import { bindStorage } from '../../shell/hydration';
import { settingsStore } from './settingsStore';
import {
  readWriteFailures,
  recordWriteFailure,
  resetWriteFailures,
  trackStorageWrites,
} from './writeFailures';

/**
 * The runtime producer for the About durability signal (CK-56). Rejected
 * writes through a tracked scope raise the counter that `evaluateDurability`
 * turns into the parent warning; reads never count, and the caller still sees
 * the original rejection.
 */

/** A scope whose writes reject with a quota-style error, reads succeed. */
const failingWrites = (): StorageApi => {
  const backend = createMemoryBackend();
  return {
    get: (key) => backend.get(key),
    keys: () => backend.keys(),
    set: async () => {
      throw new Error('QuotaExceededError');
    },
    remove: async () => {
      throw new Error('QuotaExceededError');
    },
  };
};

beforeEach(() => {
  resetWriteFailures();
});

describe('the session counter', () => {
  it('starts at zero and counts every recorded failure', () => {
    expect(readWriteFailures()).toBe(0);
    recordWriteFailure();
    recordWriteFailure();
    expect(readWriteFailures()).toBe(2);
  });

  it('reset restores the pristine count', () => {
    recordWriteFailure();
    resetWriteFailures();
    expect(readWriteFailures()).toBe(0);
  });
});

describe('trackStorageWrites', () => {
  it('counts a rejected set and rethrows to the caller', async () => {
    const tracked = trackStorageWrites(failingWrites());

    await expect(tracked.set('stars', 3)).rejects.toThrow('QuotaExceededError');
    expect(readWriteFailures()).toBe(1);
  });

  it('counts a rejected remove and rethrows to the caller', async () => {
    const tracked = trackStorageWrites(failingWrites());

    await expect(tracked.remove('pin')).rejects.toThrow('QuotaExceededError');
    expect(readWriteFailures()).toBe(1);
  });

  it('keeps reads and successful writes untracked and passing through', async () => {
    const backend = createMemoryBackend({ 'settings:volume': 0.5 });
    const storage: StorageApi = {
      get: (key) => backend.get(key),
      keys: () => backend.keys(),
      set: (key, value) => backend.set(key, value),
      remove: (key) => backend.remove(key),
    };
    const tracked = trackStorageWrites(storage);

    await tracked.set('settings:volume', 0.8);
    expect(await tracked.get('settings:volume')).toBe(0.8);
    await tracked.remove('settings:volume');
    expect(await tracked.get('settings:volume')).toBeUndefined();
    expect(readWriteFailures()).toBe(0);
  });
});

describe('boot wiring', () => {
  it('a rejected settings write through the bound scope raises the counter', async () => {
    const failingBackend = {
      ...createMemoryBackend(),
      // A scope-level override: the backend itself rejects every write, as a
      // quota-exhausted IndexedDB would.
      set: async () => {
        throw new Error('QuotaExceededError');
      },
    };
    bindStorage({ backend: failingBackend, kind: 'indexeddb' });
    settingsStore.getState().hydrate(createDefaultSettings());

    await expect(settingsStore.getState().setDisplayLanguage('vi')).rejects.toThrow(
      'QuotaExceededError',
    );
    expect(readWriteFailures()).toBe(1);
  });
});