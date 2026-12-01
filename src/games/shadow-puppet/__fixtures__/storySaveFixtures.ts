/**
 * Shared story-save fixtures for the game's save suites.
 *
 * The harness is the platform's real scoped game storage over an in-memory
 * backend, so the namespaced key and the awaited write are exercised without
 * IndexedDB. One valid record keeps every guard case minimal.
 */

import type { StorageApi } from '../../../platform/contract';
import { createMemoryBackend, type MemoryBackend } from '../../../platform/storage/backend';
import { createGameStorage } from '../../../platform/storage/namespace';
import type { StorySave } from '../storySave';

/** The fully namespaced key the save must land under. */
export const STORED_KEY = 'game:shadow-puppet:story';

/** One valid v1 save. */
export const validSave = (overrides: Partial<StorySave> = {}): StorySave => ({
  v: 1,
  mission: 2,
  beat: 'm2-rack',
  lamp: 'stand',
  placed: { moon: 'top' },
  detents: { moon: 'middle' },
  missionsDone: [1],
  badgeEarned: false,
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
  return { backend, storage: createGameStorage(backend, 'shadow-puppet') };
};