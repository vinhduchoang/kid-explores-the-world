import { createIdbBackend, createMemoryBackend, type StorageBackend } from './backend';
import { SETTINGS_PREFIX } from './namespace';

/** Which backend boot selected; the caller surfaces `memory` as a parent warning. */
export type BackendKind = 'indexeddb' | 'memory';

export type OpenedBackend = {
  backend: StorageBackend;
  kind: BackendKind;
};

/**
 * Opens the durable backend behind a readiness probe (Key Decision #6, BR-16).
 *
 * A single `get` of the settings schema version proves IndexedDB exists, can
 * be opened, and can be read. On any failure — private mode, blocked storage,
 * quota limits that surface on open — boot falls back to the in-memory backend
 * and reports `kind: 'memory'`, which the parent About area uses to warn.
 * Boot never crashes and play always continues, in memory. The failure cause
 * is logged during development only; production stays silent because `kind`
 * already carries the degradation.
 */
export const openBackend = async (): Promise<OpenedBackend> => {
  const backend = createIdbBackend();
  try {
    await backend.get(SETTINGS_PREFIX + 'schemaVersion');
    return { backend, kind: 'indexeddb' };
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[storage] IndexedDB probe failed; falling back to the in-memory backend.', error);
    }
    return { backend: createMemoryBackend(), kind: 'memory' };
  }
};