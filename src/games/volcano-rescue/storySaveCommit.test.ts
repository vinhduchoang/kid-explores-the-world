import { afterEach, describe, expect, it, vi } from 'vitest';

import type { StorageApi } from '../../platform/contract';
import { run } from './__fixtures__/storyFixtures';
import { createHarness, STORED_KEY, validSave } from './__fixtures__/storySaveFixtures';
import { createStoryState, restoreState } from './storyMachine';
import { STORY_SAVE_KEY, commit, loadStorySave, parseStorySave, toSave } from './storySave';

/**
 * Writing the story save (CK-10, CK-11; BR-RESCUE-08, BR-RESCUE-09).
 *
 * The write lands under the game namespace, is awaited, never overwrites a
 * newer version, overwrites a corrupt one, and resolves a failure after a
 * development log so play continues.
 */

afterEach(() => {
  vi.restoreAllMocks();
});

describe('commit', () => {
  it('writes the save under game:volcano-rescue:story', async () => {
    const { backend, storage } = createHarness();

    expect(await commit(storage, validSave())).toBe('saved');
    expect(backend.snapshot()[STORED_KEY]).toEqual(validSave());
    expect(Object.keys(backend.snapshot())).toEqual([STORED_KEY]);
  });

  it('awaits the write before resolving', async () => {
    const { backend, storage } = createHarness();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    let setCalls = 0;
    const slowStorage: StorageApi = {
      get: (key) => storage.get(key),
      set: async (key, value) => {
        setCalls += 1;
        await gate;
        await storage.set(key, value);
      },
      remove: (key) => storage.remove(key),
      keys: () => storage.keys(),
    };
    let settled = false;
    const write = commit(slowStorage, validSave()).then((outcome) => {
      settled = true;
      return outcome;
    });

    await vi.waitFor(() => expect(setCalls).toBe(1));
    expect(settled).toBe(false);

    release();
    await expect(write).resolves.toBe('saved');
    expect(settled).toBe(true);
    expect(backend.snapshot()[STORED_KEY]).toEqual(validSave());
  });

  it('never overwrites a newer stored version and logs in DEV', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { backend, storage } = createHarness();
    const newer = { v: 2, writtenBy: 'a newer app' };
    await storage.set(STORY_SAVE_KEY, newer);

    expect(await commit(storage, validSave())).toBe('read-only');
    expect(backend.snapshot()[STORED_KEY]).toEqual(newer);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('not overwriting'));
  });

  it('overwrites a corrupt value on the next save', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { backend, storage } = createHarness();
    await storage.set(STORY_SAVE_KEY, { v: 1, chapter: 'moon' });

    expect(await loadStorySave(storage)).toEqual({ status: 'corrupt' });
    expect(await commit(storage, validSave())).toBe('saved');
    expect(backend.snapshot()[STORED_KEY]).toEqual(validSave());
    expect(warn).toHaveBeenCalled();
  });

  it('logs a failed write in DEV and keeps play going', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { storage } = createHarness();
    const failingWrite: StorageApi = {
      get: (key) => storage.get(key),
      set: async () => {
        throw new Error('QuotaExceededError');
      },
      remove: (key) => storage.remove(key),
      keys: () => storage.keys(),
    };

    await expect(commit(failingWrite, validSave())).resolves.toBe('failed');
    expect(warn).toHaveBeenCalledWith(
      '[volcano-rescue] save failed, continuing.',
      expect.any(Error),
    );
  });

  it('still writes when the pre-write version check cannot read', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { backend, storage } = createHarness();
    const unreadableCheck: StorageApi = {
      get: async () => {
        throw new Error('read blocked');
      },
      set: (key, value) => storage.set(key, value),
      remove: (key) => storage.remove(key),
      keys: () => storage.keys(),
    };

    expect(await commit(unreadableCheck, validSave())).toBe('saved');
    expect(backend.snapshot()[STORED_KEY]).toEqual(validSave());
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('could not check'), expect.any(Error));
  });
});

describe('the machine and save seam', () => {
  it('round-trips a chapter-3 run through toSave, parse, and restoreState', () => {
    const { state } = run(createStoryState(), [
      { type: 'ongTamTalked' },
      { type: 'mountainTapped' },
      { type: 'lavaSeen' },
      { type: 'crossingComplete' },
      { type: 'cartRideStarted' },
    ]);
    const save = toSave(state, () => 99);

    expect(parseStorySave(save)).toEqual(save);
    expect(toSave(restoreState(save), () => 99)).toEqual(save);
  });
});