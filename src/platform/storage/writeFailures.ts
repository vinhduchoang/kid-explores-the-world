import type { StorageApi } from '../contract/index';

/**
 * The in-memory counter behind the storage write-failure warning (CK-56).
 *
 * `evaluateDurability` in `durability.ts` has consumed a `writeFailures` signal
 * since step 07, but no runtime producer existed, so the counter stayed at zero
 * however many writes were rejected. Boot now wraps each bound scope with
 * `trackStorageWrites` (`hydration.ts` for `settings:*` and `profile:*`,
 * `gameHost.ts` for `game:<id>:*`), so a quota-exhausted write raises the
 * parent-visible warning in About. The counter is session-only by design: a
 * write that failed in an earlier run is visible through the data it failed to
 * save, never through a stale flag.
 */

let writeFailures = 0;

/** Counts one rejected write; called only by `trackStorageWrites`. */
export const recordWriteFailure = (): void => {
  writeFailures += 1;
};

/** The current session count, read when the About tab builds its snapshot. */
export const readWriteFailures = (): number => writeFailures;

/** Test seam: restores the pristine counter between scenarios. */
export const resetWriteFailures = (): void => {
  writeFailures = 0;
};

/** Awaits one write and counts a rejection without hiding it from the caller. */
const trackOperation = async (operation: Promise<unknown>): Promise<void> => {
  try {
    await operation;
  } catch (error) {
    recordWriteFailure();
    throw error;
  }
};

/**
 * Wraps one storage scope so every rejected `set` or `remove` counts as a write
 * failure and still propagates to the caller, which keeps every caller's error
 * handling unchanged. Reads are never counted: a failed read is a data-access
 * problem, not evidence that a save was lost.
 */
export const trackStorageWrites = (storage: StorageApi): StorageApi => ({
  get: <T>(key: string): Promise<T | undefined> => storage.get<T>(key),
  keys: (): Promise<string[]> => storage.keys(),
  set: <T>(key: string, value: T): Promise<void> => trackOperation(storage.set(key, value)),
  remove: (key: string): Promise<void> => trackOperation(storage.remove(key)),
});