import { createStore, get, set } from 'idb-keyval';
import { describe, expect, it } from 'vitest';

/**
 * Proves the unit-test harness is real: jsdom, fake-indexeddb, idb-keyval, and
 * the per-test IndexedDB reset from `src/test/setup.ts` work together.
 */
describe('Vitest harness', () => {
  it('writes and reads a value in the science-pups IndexedDB database', async () => {
    const store = createStore('science-pups', 'kv');

    await set('harness-smoke', { greeting: 'hello pups' }, store);

    await expect(get('harness-smoke', store)).resolves.toEqual({ greeting: 'hello pups' });
  });

  it('starts every test with an empty database', async () => {
    const store = createStore('science-pups', 'kv');

    await expect(get('harness-smoke', store)).resolves.toBeUndefined();
  });

  it('exposes SubtleCrypto for the PIN hashing path', () => {
    expect(globalThis.crypto.subtle).toBeDefined();
    expect(typeof globalThis.crypto.subtle.digest).toBe('function');
  });
});