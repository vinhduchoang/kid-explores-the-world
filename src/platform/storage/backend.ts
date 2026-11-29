import {
  clear as idbClear,
  createStore,
  del as idbDel,
  get as idbGet,
  keys as idbKeys,
  set as idbSet,
  type UseStore,
} from 'idb-keyval';

/**
 * The lowest storage seam.
 *
 * Every backend stores serializable values under string keys and exposes the
 * same four operations, so the scoped namespaces (`namespace.ts`) and the boot
 * probe (`db.ts`) never know which implementation they sit on. IndexedDB is the
 * durable implementation; the in-memory one keeps the child playing with a
 * parent-visible warning when IndexedDB is unavailable (BR-16). Neither backend
 * reads any other browser-storage area, and none of them reaches outside the
 * device.
 */
export type StorageBackend = {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
};

/** `StorageBackend` plus a whole-store wipe, the IndexedDB implementation. */
export type IdbBackend = StorageBackend & {
  clear(): Promise<void>;
};

/**
 * `StorageBackend` plus a detached snapshot of every stored value, used by
 * tests and fallback copies. Mutating the returned record at any depth cannot
 * reach stored state.
 */
export type MemoryBackend = StorageBackend & {
  snapshot(): Record<string, unknown>;
};

const DB_NAME = 'science-pups';
const STORE_NAME = 'kv';

/** IndexedDB stores structured clones; the memory backend mirrors that isolation. */
const cloneValue = <T>(value: T): T => structuredClone(value);

/**
 * A Map-backed backend with IndexedDB-equivalent semantics.
 *
 * Values are cloned on write, on read, and in `snapshot()` (exactly like
 * IndexedDB's structured clone), so a caller that mutates a stored object
 * cannot corrupt the stored state, and a caller that mutates a read result or
 * a snapshot cannot corrupt the store.
 */
export const createMemoryBackend = (initial: Record<string, unknown> = {}): MemoryBackend => {
  const data = new Map(
    Object.entries(initial).map(([key, value]) => [key, cloneValue(value)]),
  );

  return {
    get: async <T>(key: string): Promise<T | undefined> => {
      const value = data.get(key);
      return value === undefined ? undefined : cloneValue(value as T);
    },
    set: async <T>(key: string, value: T): Promise<void> => {
      data.set(key, cloneValue(value));
    },
    remove: async (key: string): Promise<void> => {
      data.delete(key);
    },
    // Sorted so the result order matches IndexedDB's key-ascending cursor order.
    keys: async (): Promise<string[]> => [...data.keys()].toSorted(),
    // A snapshot is a detached deep copy for the same reason reads and writes
    // clone: a caller that mutates it must not corrupt the store.
    snapshot: (): Record<string, unknown> => cloneValue(Object.fromEntries(data.entries())),
  };
};

/**
 * An `idb-keyval` backend over the `science-pups` / `kv` object store.
 *
 * The store is created lazily per backend instance, which keeps the boot probe
 * in `db.ts` able to detect a missing or blocked IndexedDB with a single
 * `get`. Keys are always plain strings, so `keys()` filters the (version
 * dependent) `idb-keyval` key union back down to strings.
 */
export const createIdbBackend = (store: UseStore = createStore(DB_NAME, STORE_NAME)): IdbBackend => ({
  get: <T>(key: string): Promise<T | undefined> => idbGet<T>(key, store),
  set: <T>(key: string, value: T): Promise<void> => idbSet(key, value, store),
  remove: (key: string): Promise<void> => idbDel(key, store),
  keys: async (): Promise<string[]> => {
    const stored = await idbKeys(store);
    return stored.filter((key): key is string => typeof key === 'string');
  },
  clear: (): Promise<void> => idbClear(store),
});