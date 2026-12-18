/**
 * Shared story-save fixtures for the game's save suites.
 *
 * The unit harness is the platform's real scoped game storage over an
 * in-memory backend, so the namespaced key and the awaited write are exercised
 * without IndexedDB; the integration suite builds the same scope over the real
 * idb-keyval backend with fake-indexeddb. One valid record keeps every guard
 * case minimal.
 */

import type { StorageApi } from '../../../platform/contract';
import { createMemoryBackend, type MemoryBackend } from '../../../platform/storage/backend';
import { createGameStorage } from '../../../platform/storage/namespace';
import type { StorySave } from '../storySave';

/** The fully namespaced key the save must land under. */
export const STORED_KEY = 'game:volcano-rescue:story';

/** One valid mid-run v1 save: chapter 2, mid-assembly. */
export const validSave = (overrides: Partial<StorySave> = {}): StorySave => ({
  v: 1,
  chapter: 2,
  zone: 'repair-station',
  beat: 'ch2-assembly',
  parts: ['wheels', 'hose', 'tank', 'pump'],
  placedParts: { wheels: true },
  hoseConnected: false,
  tankFull: false,
  roundsDone: 0,
  pumpTaps: 0,
  chaptersDone: [1],
  badgeEarned: false,
  stickerEarned: false,
  updatedAt: 123,
  ...overrides,
});

/** The same record with one field removed, for the corrupt-value table. */
export const without = (save: StorySave, key: keyof StorySave): Record<string, unknown> => {
  const copy: Record<string, unknown> = { ...save };
  delete copy[key];
  return copy;
};

/** The platform's game-scoped storage over a fresh in-memory backend. */
export const createHarness = (): { backend: MemoryBackend; storage: StorageApi } => {
  const backend = createMemoryBackend();
  return { backend, storage: createGameStorage(backend, 'volcano-rescue') };
};