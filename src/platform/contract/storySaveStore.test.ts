import { afterEach, describe, expect, it, vi } from 'vitest';

import { createStorySaveStore } from './storySaveStore';
import type { StorageApi } from './types';

/**
 * The parameterized story-save store (reuse-existing-helpers).
 *
 * Both story games compose this seam with their own tag, key, version, and
 * parser; the suite proves the store is zero-content — every behavior and
 * every development log is driven by the injected knobs, never by a game
 * literal — and that the version guards and failure degradations behave the
 * same for any game that composes it.
 */

type ProbeSave = { v: 1; beat: string };

const parseProbe = (value: unknown): ProbeSave | undefined => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  if (record.v !== 1 || typeof record.beat !== 'string') return undefined;
  return structuredClone({ v: 1, beat: record.beat });
};

const PROBE_OPTIONS = { tag: 'probe-game', key: 'story', version: 1, parse: parseProbe };

const validProbe = (overrides: Partial<ProbeSave> = {}): ProbeSave => ({
  v: 1,
  beat: 'probe-beat',
  ...overrides,
});

/** An in-memory storage double; `values()` reads the final stored record. */
const storageOf = (initial: Record<string, unknown> = {}): {
  storage: StorageApi;
  values: () => Record<string, unknown>;
} => {
  const data = new Map(Object.entries(initial));
  return {
    storage: {
      get: async <T>(key: string): Promise<T | undefined> => data.get(key) as T | undefined,
      set: async (key: string, value: unknown): Promise<void> => {
        data.set(key, value);
      },
      remove: async (key: string): Promise<void> => {
        data.delete(key);
      },
      keys: async (): Promise<string[]> => [...data.keys()],
    },
    values: () => Object.fromEntries(data),
  };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the parameterized store', () => {
  it('reads a stored record through the injected parse and version', () => {
    const store = createStorySaveStore(PROBE_OPTIONS);

    expect(store.read(undefined)).toEqual({ status: 'fresh' });
    expect(store.read(validProbe())).toEqual({ status: 'resume', save: validProbe() });
  });

  it('names the caller tag and never a game in every degradation log', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const store = createStorySaveStore(PROBE_OPTIONS);

    expect(store.read({ v: 2 })).toEqual({ status: 'read-only', storedVersion: 2 });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('[probe-game] story save v2'));
    expect(store.read({ v: 1 })).toEqual({ status: 'corrupt' });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('[probe-game]'));
  });

  it('loads through the injected key and starts fresh when the read throws', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const store = createStorySaveStore(PROBE_OPTIONS);
    const { storage } = storageOf({ story: validProbe() });

    expect(await store.load(storage)).toEqual({ status: 'resume', save: validProbe() });

    const failingRead: StorageApi = {
      ...storage,
      get: async () => {
        throw new Error('disk unavailable');
      },
    };
    expect(await store.load(failingRead)).toEqual({ status: 'fresh' });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[probe-game] story save could not be read'),
      expect.any(Error),
    );
  });

  it('commits a save under the injected key and awaits the write', async () => {
    const store = createStorySaveStore(PROBE_OPTIONS);
    const { storage, values } = storageOf();

    expect(await store.commit(storage, validProbe())).toBe('saved');
    expect(values()).toEqual({ story: validProbe() });
  });

  it('never overwrites a newer stored version and logs it', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const store = createStorySaveStore(PROBE_OPTIONS);
    const newer = { v: 2, writtenBy: 'a newer app' };
    const { storage, values } = storageOf({ story: newer });

    expect(await store.commit(storage, validProbe())).toBe('read-only');
    expect(values()).toEqual({ story: newer });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('not overwriting'));
  });

  it('logs a failed write in DEV and resolves so play continues', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const store = createStorySaveStore(PROBE_OPTIONS);
    const { storage } = storageOf();
    const failingWrite: StorageApi = {
      ...storage,
      set: async () => {
        throw new Error('QuotaExceededError');
      },
    };

    await expect(store.commit(failingWrite, validProbe())).resolves.toBe('failed');
    expect(warn).toHaveBeenCalledWith('[probe-game] save failed, continuing.', expect.any(Error));
  });

  it('still writes when the pre-write version check cannot read', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const store = createStorySaveStore(PROBE_OPTIONS);
    const { storage, values } = storageOf();
    const unreadableCheck: StorageApi = {
      ...storage,
      get: async () => {
        throw new Error('read blocked');
      },
    };

    expect(await store.commit(unreadableCheck, validProbe())).toBe('saved');
    expect(values()).toEqual({ story: validProbe() });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('could not check'), expect.any(Error));
  });
});