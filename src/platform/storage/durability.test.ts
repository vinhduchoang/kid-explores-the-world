import { beforeEach, describe, expect, it } from 'vitest';

import {
  QUOTA_PRESSURE_RATIO,
  evaluateDurability,
  readStorageEstimate,
  readStoragePersisted,
  requestPersistence,
  type DurabilityWarning,
} from './durability';

/** A minimal stand-in for `navigator.storage`; jsdom does not implement it. */
type StorageStandIn = {
  persist?: () => Promise<boolean>;
  estimate?: () => Promise<{ usage?: number; quota?: number }>;
  persisted?: () => Promise<boolean>;
};

const setNavigatorStorage = (storage: StorageStandIn | undefined): void => {
  Object.defineProperty(navigator, 'storage', { configurable: true, value: storage });
};

beforeEach(() => {
  setNavigatorStorage(undefined);
});

describe('requestPersistence', () => {
  it('returns granted when the browser accepts', async () => {
    setNavigatorStorage({ persist: async () => true });
    expect(await requestPersistence()).toBe('granted');
  });

  it('returns denied when the browser refuses', async () => {
    setNavigatorStorage({ persist: async () => false });
    expect(await requestPersistence()).toBe('denied');
  });

  it('returns unsupported when the API is missing', async () => {
    expect(await requestPersistence()).toBe('unsupported');
  });

  it('returns unsupported when the API throws', async () => {
    setNavigatorStorage({
      persist: async () => {
        throw new Error('Not allowed in this mode.');
      },
    });
    expect(await requestPersistence()).toBe('unsupported');
  });
});

describe('readStorageEstimate', () => {
  it('returns usage and quota', async () => {
    setNavigatorStorage({ estimate: async () => ({ usage: 790, quota: 1000 }) });
    expect(await readStorageEstimate()).toEqual({ usage: 790, quota: 1000 });
  });

  it('returns null when the API is missing', async () => {
    expect(await readStorageEstimate()).toBeNull();
  });

  it('returns null when the API throws', async () => {
    setNavigatorStorage({
      estimate: async () => {
        throw new Error('estimate unavailable');
      },
    });
    expect(await readStorageEstimate()).toBeNull();
  });

  it('returns null when the API answers with non-numeric fields', async () => {
    setNavigatorStorage({ estimate: async () => ({}) });
    expect(await readStorageEstimate()).toBeNull();
  });
});

describe('readStoragePersisted', () => {
  it('reads the browser truth when it answers', async () => {
    setNavigatorStorage({ persisted: async () => true });
    expect(await readStoragePersisted()).toBe(true);

    setNavigatorStorage({ persisted: async () => false });
    expect(await readStoragePersisted()).toBe(false);
  });

  it('returns null when the API is missing or throws', async () => {
    expect(await readStoragePersisted()).toBeNull();

    setNavigatorStorage({
      persisted: async () => {
        throw new Error('unavailable');
      },
    });
    expect(await readStoragePersisted()).toBeNull();
  });
});

describe('evaluateDurability: quota-pressure thresholds (boundary value analysis)', () => {
  const quota = 1000;

  it('does not warn at 79% usage', () => {
    const usage = quota * 0.79;
    expect(codes(evaluateDurability({ estimate: { usage, quota } }))).toEqual([]);
  });

  it('warns at exactly 80% usage, the documented threshold', () => {
    const usage = quota * QUOTA_PRESSURE_RATIO;
    expect(QUOTA_PRESSURE_RATIO).toBe(0.8);
    expect(codes(evaluateDurability({ estimate: { usage, quota } }))).toEqual(['quota-pressure']);
  });

  it('warns at 81% usage', () => {
    const usage = quota * 0.81;
    expect(codes(evaluateDurability({ estimate: { usage, quota } }))).toEqual(['quota-pressure']);
  });

  it('never divides by zero: a zero quota produces no warning', () => {
    expect(evaluateDurability({ estimate: { usage: 1, quota: 0 } })).toEqual([]);
  });

  it('a missing estimate produces no quota warning', () => {
    expect(evaluateDurability({ estimate: null })).toEqual([]);
  });
});

describe('evaluateDurability: distinct warning codes', () => {
  it('grants pass silently', () => {
    expect(evaluateDurability({ persistence: 'granted', estimate: { usage: 10, quota: 1000 } })).toEqual([]);
  });

  it('denied persistence produces not-persistent', () => {
    expect(codes(evaluateDurability({ persistence: 'denied' }))).toEqual(['not-persistent']);
  });

  it('unsupported persistence produces one warning', () => {
    expect(codes(evaluateDurability({ persistence: 'unsupported' }))).toEqual(['not-persistent']);
  });

  it('a write failure produces write-failure', () => {
    expect(codes(evaluateDurability({ writeFailures: 1 }))).toEqual(['write-failure']);
  });

  it('zero write failures produce no warning', () => {
    expect(evaluateDurability({ writeFailures: 0 })).toEqual([]);
  });

  it('the memory fallback produces memory-fallback', () => {
    expect(codes(evaluateDurability({ memoryFallback: true }))).toEqual(['memory-fallback']);
  });

  it('emits each code exactly once when every condition applies', () => {
    const warnings = evaluateDurability({
      persistence: 'denied',
      estimate: { usage: 950, quota: 1000 },
      writeFailures: 3,
      memoryFallback: true,
    });

    const codesSeen = codes(warnings);
    expect(codesSeen).toEqual([
      'not-persistent',
      'quota-pressure',
      'write-failure',
      'memory-fallback',
    ]);
    expect(new Set(codesSeen).size).toBe(codesSeen.length);
  });
});

/** Just the codes, for readable assertions. */
const codes = (warnings: DurabilityWarning[]): string[] => warnings.map((warning) => warning.code);