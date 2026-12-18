import { afterEach, describe, expect, it, vi } from 'vitest';

import type { StorageApi } from '../../platform/contract';
import { createIdbBackend, type IdbBackend } from '../../platform/storage/backend';
import { createGameStorage } from '../../platform/storage/namespace';
import { FULL_RUN, run } from './__fixtures__/storyFixtures';
import { createStoryState, restoreState } from './storyMachine';
import {
  STORY_SAVE_KEY,
  commit,
  loadStorySave,
  toSave,
  type StorySave,
} from './storySave';

/**
 * The Gate-2 storage-boundary suite (CK-10, CK-11): the real platform backend
 * (`idb-keyval` over fake-indexeddb, which the setup file provisions per test)
 * behind the real `game:volcano-rescue:` namespace.
 *
 * A committed action writes once, awaited, into the game namespace; a
 * simulated remount — a second backend instance against the same database,
 * the exact shape of a real reload — reads back the identical record. A
 * newer stored version is left intact while the run continues, and a failed
 * write logs in DEV and resolves without throwing to the host.
 */

/** The full real path: an idb backend wrapped in the game's namespace. */
const createHarness = (): { backend: IdbBackend; storage: StorageApi } => {
  const backend = createIdbBackend();
  return { backend, storage: createGameStorage(backend, 'volcano-rescue') };
};

/** A mid-story save from the real machine: chapter 2, the hose connected. */
const midStorySave = (): StorySave =>
  toSave(
    run(createStoryState(), FULL_RUN.slice(0, 14)).state,
    () => 7_000,
  );

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the storage boundary with fake-indexeddb', () => {
  it('writes a committed action into game:volcano-rescue:* exactly once', async () => {
    const { backend, storage } = createHarness();
    const save = midStorySave();

    expect(await commit(storage, save)).toBe('saved');
    // The physical key carries the game namespace; no other key was written.
    expect(await backend.keys()).toEqual(['game:volcano-rescue:story']);
    expect(await storage.keys()).toEqual([STORY_SAVE_KEY]);
  });

  it('reads back the identical state across a simulated remount', async () => {
    const first = createHarness();
    const save = midStorySave();
    await commit(first.storage, save);

    // A second backend instance against the same database is a real reload:
    // fresh module state, same durable store.
    const remounted = createHarness();
    expect(await loadStorySave(remounted.storage)).toEqual({ status: 'resume', save });
  });

  it('restores a resumed run with its run-only words reconstructed', async () => {
    const first = createHarness();
    const save = midStorySave();
    await commit(first.storage, save);

    const remounted = createHarness();
    const loaded = await loadStorySave(remounted.storage);
    if (loaded.status !== 'resume') throw new Error('expected a resume');

    const state = restoreState(loaded.save);
    expect(state).toMatchObject({ chapter: 2, zone: 'repair-station', beat: 'ch2-pump-test' });
    expect(state.wordsSpoken).toEqual(['lava', 'hose']);
  });

  it('leaves a newer stored version intact while the run continues', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { backend, storage } = createHarness();
    const newer = { v: 2, writtenBy: 'a newer app build' };
    await storage.set(STORY_SAVE_KEY, newer);

    expect(await commit(storage, midStorySave())).toBe('read-only');
    expect(await backend.get<unknown>('game:volcano-rescue:story')).toEqual(newer);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('not overwriting'));
  });

  it('logs a failed write in DEV and resolves without throwing to the host', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { storage } = createHarness();
    const failingWrite: StorageApi = {
      get: (key) => storage.get(key),
      set: async () => {
        throw new DOMException('The database is blocked', 'BlockedError');
      },
      remove: (key) => storage.remove(key),
      keys: () => storage.keys(),
    };

    await expect(commit(failingWrite, midStorySave())).resolves.toBe('failed');
    expect(warn).toHaveBeenCalledWith(
      '[volcano-rescue] save failed, continuing.',
      expect.any(DOMException),
    );
  });
});