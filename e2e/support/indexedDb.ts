import type { Page } from '@playwright/test';

import { PROFILE_PREFIX, SETTINGS_PREFIX } from '../../src/platform/storage/namespace';

/**
 * The single browser-boundary owner for the app's IndexedDB store (CK-7, CK-8,
 * CK-56).
 *
 * Every helper that seeds, inspects, or waits on a persisted record goes
 * through this module. `page.evaluate` runs its callback inside the browser,
 * where this repository's modules are not loadable, so the database name,
 * store name, and operation are passed in as plain arguments. The two names
 * intentionally mirror the private constants in
 * `src/platform/storage/backend.ts`; keeping them here means drift has exactly
 * one place to fix.
 */

/** Intentional browser-boundary mirror of `DB_NAME` in `src/platform/storage/backend.ts`. */
const DATABASE_NAME = 'science-pups';

/** Intentional browser-boundary mirror of `STORE_NAME` in `src/platform/storage/backend.ts`. */
const STORE_NAME = 'kv';

/**
 * The scoped records the shared seeders write and the durable-write specs read
 * back. Prefixes come from the production namespace module, so a namespace
 * rename is followed automatically instead of silently seeding a dead key.
 */
export const STORAGE_KEYS = {
  profile: {
    schemaVersion: `${PROFILE_PREFIX}schemaVersion`,
    seeded: `${PROFILE_PREFIX}seeded`,
    enabledGameIds: `${PROFILE_PREFIX}enabledGameIds`,
    stars: `${PROFILE_PREFIX}stars`,
    wordExposures: `${PROFILE_PREFIX}wordExposures`,
  },
  settings: {
    schemaVersion: `${SETTINGS_PREFIX}schemaVersion`,
    displayLanguage: `${SETTINGS_PREFIX}displayLanguage`,
    motherLanguage: `${SETTINGS_PREFIX}motherLanguage`,
    musicVolume: `${SETTINGS_PREFIX}musicVolume`,
    effectsVolume: `${SETTINGS_PREFIX}effectsVolume`,
    pin: `${SETTINGS_PREFIX}pin`,
  },
} as const;

/** One operation the browser-side runner can perform. */
type IndexedDbOperation =
  | { kind: 'read'; key: string }
  | { kind: 'readAllKeys' }
  | { kind: 'write'; entries: Record<string, unknown> };

/** The page-side payload: the two mirrored names plus the requested operation. */
type IndexedDbRequest = {
  databaseName: string;
  storeName: string;
  operation: IndexedDbOperation;
};

/**
 * Runs one store operation inside the page.
 *
 * `page.evaluate` serializes only this function's source, so the IndexedDB
 * primitives stay nested inside it on purpose: a module-level helper would not
 * be reachable in the browser, and splitting the operations into separate page
 * functions would duplicate the open primitive this module exists to own.
 * The store is created on upgrade when absent, matching the app backend's lazy
 * `createStore`.
 */
const runIndexedDbOperation = async ({
  databaseName,
  storeName,
  operation,
}: IndexedDbRequest): Promise<unknown> => {
  /** Settles on one request's result, or rejects with its error. */
  const settle = <T>(request: IDBRequest<T>): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      request.addEventListener('success', () => resolve(request.result));
      request.addEventListener('error', () =>
        reject(request.error ?? new Error(`IndexedDB request failed on "${storeName}".`)),
      );
    });

  /** Settles when the transaction commits, or rejects with its error. */
  const committed = (transaction: IDBTransaction): Promise<void> =>
    new Promise<void>((resolve, reject) => {
      transaction.addEventListener('complete', () => resolve());
      transaction.addEventListener('error', () =>
        reject(
          transaction.error ?? new Error(`IndexedDB transaction failed on "${storeName}".`),
        ),
      );
    });

  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName);
    request.addEventListener('upgradeneeded', () => {
      if (!request.result.objectStoreNames.contains(storeName)) {
        request.result.createObjectStore(storeName);
      }
    });
    request.addEventListener('success', () => resolve(request.result));
    request.addEventListener('error', () =>
      reject(request.error ?? new Error('IndexedDB open failed.')),
    );
  });

  try {
    const mode = operation.kind === 'write' ? 'readwrite' : 'readonly';
    const store = database.transaction(storeName, mode).objectStore(storeName);
    if (operation.kind === 'read') {
      return await settle(store.get(operation.key));
    }
    if (operation.kind === 'readAllKeys') {
      return (await settle(store.getAllKeys())).map(String);
    }

    for (const [key, value] of Object.entries(operation.entries)) {
      store.put(value, key);
    }
    await committed(store.transaction);
    return undefined;
  } finally {
    database.close();
  }
};

/** Runs one operation against the app's persisted store and closes it afterwards. */
const operateOnStore = (page: Page, operation: IndexedDbOperation): Promise<unknown> =>
  page.evaluate(runIndexedDbOperation, {
    databaseName: DATABASE_NAME,
    storeName: STORE_NAME,
    operation,
  });

/** Reads one persisted key, or `undefined` when it is not written yet. */
export const readIndexedDbValue = async <T>(
  page: Page,
  key: string,
): Promise<T | undefined> => (await operateOnStore(page, { kind: 'read', key })) as T | undefined;

/** Every key currently stored, in IndexedDB's ascending key order. */
export const readIndexedDbKeys = async (page: Page): Promise<string[]> =>
  (await operateOnStore(page, { kind: 'readAllKeys' })) as string[];

/** Writes raw scoped records, exactly as the app's scoped storage would. */
export const writeIndexedDbRecords = async (
  page: Page,
  entries: Record<string, unknown>,
): Promise<void> => {
  await operateOnStore(page, { kind: 'write', entries });
};