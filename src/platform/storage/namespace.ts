import type { StorageApi } from '../contract/index';
import type { StorageBackend } from './backend';

/**
 * The three storage namespaces (BR-17). Every persisted key starts with one of
 * these; a scoped `StorageApi` owns exactly one namespace and rejects any
 * relative key that could address another one.
 */
export const SETTINGS_PREFIX = 'settings:';
export const PROFILE_PREFIX = 'profile:';
export const GAME_PREFIX = 'game:';

/**
 * The `game:<id>:` prefix for one game. The ID is applied here, by the
 * factory, so a game's own code can never choose which namespace it lands in.
 */
export const gameStoragePrefix = (gameId: string): string => `${GAME_PREFIX}${gameId}:`;

/**
 * Rejects keys that escape a scoped namespace (CK-38, BR-17).
 *
 * Scoped storage accepts only *relative* keys: short names that live inside the
 * one namespace the scope owns. Any key containing `:` could only be an
 * absolute key or an address into another namespace, so it is rejected before
 * it can reach a backend. An empty key is rejected for the same reason: it
 * cannot address a distinct value.
 */
export const assertRelativeStorageKey = (key: string): void => {
  if (key.length === 0) {
    throw new Error('Storage keys must not be empty.');
  }
  if (key.includes(':')) {
    throw new Error(
      `Storage key "${key}" is not allowed: scoped keys are relative to one namespace and must not contain ':'.`,
    );
  }
};

/**
 * Wraps a backend in one namespace: every relative key is prefixed on the way
 * in, and `keys()` strips the prefix again, so callers only ever see their own
 * short keys.
 */
export const createScopedStorage = (backend: StorageBackend, prefix: string): StorageApi => ({
  get: async <T>(key: string): Promise<T | undefined> => {
    assertRelativeStorageKey(key);
    return backend.get<T>(prefix + key);
  },
  set: async <T>(key: string, value: T): Promise<void> => {
    assertRelativeStorageKey(key);
    return backend.set(prefix + key, value);
  },
  remove: async (key: string): Promise<void> => {
    assertRelativeStorageKey(key);
    return backend.remove(prefix + key);
  },
  keys: async (): Promise<string[]> => {
    const stored = await backend.keys();
    return stored
      .filter((key) => key.startsWith(prefix))
      .map((key) => key.slice(prefix.length));
  },
});

/** The `settings:*` scope: languages, volumes, the PIN, and the schema version. */
export const createSettingsStorage = (backend: StorageBackend): StorageApi =>
  createScopedStorage(backend, SETTINGS_PREFIX);

/** The `profile:*` scope: seed marker, enabled games, stars, and word exposures. */
export const createProfileStorage = (backend: StorageBackend): StorageApi =>
  createScopedStorage(backend, PROFILE_PREFIX);

/**
 * The `game:<id>:` scope. A game receives exactly this API and cannot see or
 * write any other namespace, including another game's.
 */
export const createGameStorage = (backend: StorageBackend, gameId: string): StorageApi => {
  if (gameId.length === 0) {
    throw new Error('A game storage namespace needs a non-empty game id.');
  }
  if (gameId.includes(':')) {
    throw new Error(`Game id "${gameId}" is invalid: game ids must not contain ':'.`);
  }
  return createScopedStorage(backend, gameStoragePrefix(gameId));
};