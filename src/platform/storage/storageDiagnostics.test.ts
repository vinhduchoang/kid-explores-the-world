import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

import { openBackend } from './db';
import { readStorageEstimate, requestPersistence } from './durability';

/** A minimal stand-in for `navigator.storage`; jsdom does not implement it. */
type StorageStandIn = {
  persist?: () => Promise<boolean>;
  estimate?: () => Promise<{ usage?: number; quota?: number }>;
};

const setNavigatorStorage = (storage: StorageStandIn | undefined): void => {
  Object.defineProperty(navigator, 'storage', { configurable: true, value: storage });
};

/** Captures warnings so a test can assert both their presence and their silence. */
const spyOnWarnings = () => vi.spyOn(console, 'warn').mockImplementation(() => {});

beforeEach(() => {
  setNavigatorStorage(undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('openBackend development diagnostics', () => {
  it('warns with the probe error during development', async () => {
    const failure = new Error('This browser blocks IndexedDB.');
    globalThis.indexedDB = {
      open: () => {
        throw failure;
      },
    } as unknown as IDBFactory;
    const warning = spyOnWarnings();

    const opened = await openBackend();

    expect(opened.kind).toBe('memory');
    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[storage] IndexedDB probe failed; falling back to the in-memory backend.',
    );
    expect(warning.mock.calls[0][1]).toBe(failure);
  });

  it('stays silent in production while keeping the memory fallback', async () => {
    vi.stubEnv('DEV', false);
    globalThis.indexedDB = undefined as unknown as IDBFactory;
    const warning = spyOnWarnings();

    const opened = await openBackend();

    expect(opened.kind).toBe('memory');
    expect(warning).not.toHaveBeenCalled();
  });
});

describe('durability probe development diagnostics', () => {
  it('warns with the persist error during development', async () => {
    const failure = new Error('Not allowed in this mode.');
    setNavigatorStorage({
      persist: async () => {
        throw failure;
      },
    });
    const warning = spyOnWarnings();

    expect(await requestPersistence()).toBe('unsupported');
    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[storage] navigator.storage.persist() failed; treating persistence as unsupported.',
    );
    expect(warning.mock.calls[0][1]).toBe(failure);
  });

  it('warns with the estimate error during development', async () => {
    const failure = new Error('estimate unavailable');
    setNavigatorStorage({
      estimate: async () => {
        throw failure;
      },
    });
    const warning = spyOnWarnings();

    expect(await readStorageEstimate()).toBeNull();
    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[storage] navigator.storage.estimate() failed; returning no estimate.',
    );
    expect(warning.mock.calls[0][1]).toBe(failure);
  });

  it('stays silent in production while keeping the degraded results', async () => {
    vi.stubEnv('DEV', false);
    setNavigatorStorage({
      persist: async () => {
        throw new Error('Not allowed in this mode.');
      },
      estimate: async () => {
        throw new Error('estimate unavailable');
      },
    });
    const warning = spyOnWarnings();

    expect(await requestPersistence()).toBe('unsupported');
    expect(await readStorageEstimate()).toBeNull();
    expect(warning).not.toHaveBeenCalled();
  });
});