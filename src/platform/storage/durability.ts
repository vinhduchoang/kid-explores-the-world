/**
 * Storage-durability probes for the parent About tab (BR-24, CK-56).
 *
 * Everything here is edge-safe: the browser APIs it reads are optional, every
 * call degrades to a defined result (`unsupported`, `null`, or no warning)
 * instead of throwing, and nothing touches the network. A failed probe is
 * reported during development only; production stays silent because the
 * degraded result already reaches the parent UI. The snapshot-based
 * `evaluateDurability` stays a pure function so tests can feed it exact
 * boundary values without a browser.
 */

export type PersistenceRequest = 'granted' | 'denied' | 'unsupported';

export type StorageEstimate = {
  usage: number;
  quota: number;
};

export type DurabilityWarningCode =
  | 'not-persistent'
  | 'quota-pressure'
  | 'write-failure'
  | 'memory-fallback';

/** A stable label so the UI renders exactly one parent line per condition. */
export type DurabilityWarning = {
  code: DurabilityWarningCode;
};

/** Everything the About tab observes about storage health in one place. */
export type DurabilitySnapshot = {
  persistence?: PersistenceRequest;
  estimate?: StorageEstimate | null;
  writeFailures?: number;
  memoryFallback?: boolean;
};

/**
 * Warn once the usage-to-quota ratio reaches this value. At 80% the browser
 * may start evicting data, which is exactly when the parent should export a
 * backup (design §9). The estimate is read when the About tab opens, never
 * per frame, so the constant trade off stays quiet until it matters.
 */
export const QUOTA_PRESSURE_RATIO = 0.8;

/**
 * Asks the browser to protect this origin's data from automatic eviction.
 * Returns `unsupported` when the API is missing or cannot answer; play
 * continues either way. A failed request is reported during development only.
 */
export const requestPersistence = async (): Promise<PersistenceRequest> => {
  const persist = navigator.storage?.persist;
  if (typeof persist !== 'function') {
    return 'unsupported';
  }
  try {
    const granted = await persist.call(navigator.storage);
    return granted ? 'granted' : 'denied';
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[storage] navigator.storage.persist() failed; treating persistence as unsupported.', error);
    }
    return 'unsupported';
  }
};

/**
 * Reads the browser's current persistence truth (`navigator.storage.persisted()`),
 * or `null` when the API is missing or refuses to answer. The boot probe's
 * result records what the `persist()` request answered; this read records what
 * the browser actually does, which is what the About tab reports (design §14.9).
 */
export const readStoragePersisted = async (): Promise<boolean | null> => {
  const storage = navigator.storage;
  const persisted = storage?.persisted;
  if (!storage || typeof persisted !== 'function') {
    return null;
  }
  try {
    return await persisted.call(storage);
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[storage] navigator.storage.persisted() failed; treating persistence as unknown.', error);
    }
    return null;
  }
};

/**
 * Reads current usage and quota, or `null` when the API is missing, refuses,
 * or returns something non-numeric. A failed read is reported during
 * development only.
 */
export const readStorageEstimate = async (): Promise<StorageEstimate | null> => {
  const storage = navigator.storage;
  const estimate = storage?.estimate;
  if (!storage || typeof estimate !== 'function') {
    return null;
  }
  try {
    const result = await estimate.call(storage);
    const usage = result?.usage;
    const quota = result?.quota;
    if (
      typeof usage === 'number' && Number.isFinite(usage) &&
      typeof quota === 'number' && Number.isFinite(quota)
    ) {
      return { usage, quota };
    }
    return null;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[storage] navigator.storage.estimate() failed; returning no estimate.', error);
    }
    return null;
  }
};

/**
 * Maps an observed snapshot to distinct, non-duplicated warning codes.
 *
 * - `denied` or `unsupported` persistence means the browser may evict data.
 * - usage at or above `QUOTA_PRESSURE_RATIO` of quota means eviction is near.
 * - one or more writes already failed; recent progress may not have persisted.
 * - the runtime is on the in-memory fallback, so nothing persists at all.
 *
 * Each condition is added at most once, so the About tab can render exactly
 * one line per code without deduplicating on its side.
 */
export const evaluateDurability = (snapshot: DurabilitySnapshot): DurabilityWarning[] => {
  const warnings: DurabilityWarning[] = [];

  if (snapshot.persistence === 'denied' || snapshot.persistence === 'unsupported') {
    warnings.push({ code: 'not-persistent' });
  }

  const estimate = snapshot.estimate;
  if (
    estimate &&
    estimate.quota > 0 &&
    estimate.usage / estimate.quota >= QUOTA_PRESSURE_RATIO
  ) {
    warnings.push({ code: 'quota-pressure' });
  }

  if ((snapshot.writeFailures ?? 0) > 0) {
    warnings.push({ code: 'write-failure' });
  }

  if (snapshot.memoryFallback) {
    warnings.push({ code: 'memory-fallback' });
  }

  return warnings;
};