import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';

import { webcrypto } from 'node:crypto';

import { IDBFactory } from 'fake-indexeddb';
import { beforeEach } from 'vitest';

/**
 * jsdom implements `crypto.getRandomValues` but not `crypto.subtle`, which the
 * PIN hashing path needs. Node's WebCrypto implements the same interface.
 */
if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: webcrypto,
  });
}

/** Every test starts with an empty IndexedDB so records cannot leak between tests. */
beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});