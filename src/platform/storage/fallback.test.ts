import { describe, expect, it } from 'vitest';

import type { StorageBackend } from './backend';
import { createIdbBackend, createMemoryBackend } from './backend';
import { openBackend } from './db';
import { createScopedStorage } from './namespace';

/** One deterministic session of reads and writes to run against any backend. */
const exerciseBackend = async (backend: StorageBackend): Promise<{
  first: unknown;
  missing: unknown;
  overwritten: unknown;
  relativeKeys: string[];
  storedCloneIntact: unknown;
}> => {
  const scoped = createScopedStorage(backend, 'test:');
  await scoped.set('pair', { a: 1 });

  const mutated = { a: 1 };
  await scoped.set('clone', mutated);
  mutated.a = 999; // the backend must not see this

  await scoped.set('overwrite', 1);
  await scoped.set('overwrite', 2);
  await scoped.set('remove-me', 'x');
  await scoped.remove('remove-me');

  return {
    first: await scoped.get('pair'),
    missing: await scoped.get('never-written'),
    overwritten: await scoped.get('overwrite'),
    relativeKeys: await scoped.keys(),
    storedCloneIntact: await scoped.get('clone'),
  };
};

describe('openBackend fallback', () => {
  it('selects the memory backend when IndexedDB is missing or blocked', async () => {
    globalThis.indexedDB = undefined as unknown as IDBFactory;

    const opened = await openBackend();

    expect(opened.kind).toBe('memory');
    // The memory backend is fully usable, so boot and play continue.
    await opened.backend.set('settings:schemaVersion', 1);
    expect(await opened.backend.get('settings:schemaVersion')).toBe(1);
  });

  it('selects the memory backend when opening the database throws', async () => {
    globalThis.indexedDB = {
      open: () => {
        throw new Error('This browser blocks IndexedDB.');
      },
    } as unknown as IDBFactory;

    const opened = await openBackend();

    expect(opened.kind).toBe('memory');
  });

  it('never crashes boot: the failure is contained and reported, not thrown', async () => {
    globalThis.indexedDB = undefined as unknown as IDBFactory;

    await expect(openBackend()).resolves.toEqual(
      expect.objectContaining({ kind: 'memory' }),
    );
  });

  it('selects the indexable backend when the probe succeeds', async () => {
    const opened = await openBackend();
    expect(opened.kind).toBe('indexeddb');
  });
});

describe('the memory backend behaves like the idb backend', () => {
  it('produces identical results for the same session', async () => {
    const [memoryResult, idbResult] = await Promise.all([
      exerciseBackend(createMemoryBackend()),
      exerciseBackend(createIdbBackend()),
    ]);

    expect(memoryResult).toEqual(idbResult);
    expect(memoryResult.first).toEqual({ a: 1 });
    expect(memoryResult.missing).toBeUndefined();
    expect(memoryResult.overwritten).toBe(2);
    expect(memoryResult.relativeKeys.toSorted()).toEqual(['clone', 'overwrite', 'pair']);
    // Both backends clone on write, so a later mutation never leaks in.
    expect(memoryResult.storedCloneIntact).toEqual({ a: 1 });
  });
});

describe('backend extras', () => {
  it('the memory backend snapshot reflects stored values', async () => {
    const backend = createMemoryBackend({ 'prefix:seeded': true });
    await backend.set('prefix:stars', 2);

    expect(backend.snapshot()).toEqual({ 'prefix:seeded': true, 'prefix:stars': 2 });
  });

  it('a snapshot is a detached deep copy, so mutating it cannot corrupt the store', async () => {
    const backend = createMemoryBackend({
      'profile:progress': { stars: { volcano: 2 }, enabledGameIds: ['volcano'] },
    });

    const snapshot = backend.snapshot() as Record<
      string,
      { stars: Record<string, number>; enabledGameIds: string[] }
    >;
    snapshot['profile:progress'].stars.volcano = 999;
    snapshot['profile:progress'].enabledGameIds.push('teach-cog');

    expect(await backend.get('profile:progress')).toEqual({
      stars: { volcano: 2 },
      enabledGameIds: ['volcano'],
    });
  });

  it('the idb backend clear empties the store', async () => {
    const backend = createIdbBackend();
    await backend.set('settings:schemaVersion', 1);
    await backend.set('profile:seeded', true);

    await backend.clear();

    expect(await backend.keys()).toEqual([]);
    expect(await backend.get('profile:seeded')).toBeUndefined();
  });
});