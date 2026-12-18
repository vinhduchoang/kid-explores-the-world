import { afterEach, describe, expect, it, vi } from 'vitest';

import type { StorageApi } from '../../platform/contract';
import { createHarness, validSave } from './__fixtures__/storySaveFixtures';
import { STORY_SAVE_KEY, loadStorySave, readStorySave } from './storySave';

/**
 * Loading the story save (CK-11; BR-RESCUE-09).
 *
 * A newer version stays read-only, a corrupt value starts fresh, and a failed
 * read degrades to a fresh run with a development log instead of a crash.
 */

afterEach(() => {
  vi.restoreAllMocks();
});

describe('readStorySave', () => {
  it('starts fresh when nothing is stored', () => {
    expect(readStorySave(undefined)).toEqual({ status: 'fresh' });
  });

  it('resumes a valid v1 record', () => {
    expect(readStorySave(validSave())).toEqual({ status: 'resume', save: validSave() });
  });

  it('leaves a newer stored version intact and logs in DEV', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(readStorySave({ v: 2 })).toEqual({ status: 'read-only', storedVersion: 2 });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('continuing without saving'));
  });

  it('reports a corrupt v1 value as corrupt and logs in DEV', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(readStorySave({ v: 1, chapter: 'moon' })).toEqual({ status: 'corrupt' });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('unreadable'));
  });
});

describe('loadStorySave', () => {
  it('reads through the game-scoped storage', async () => {
    const { storage } = createHarness();

    expect(await loadStorySave(storage)).toEqual({ status: 'fresh' });

    await storage.set(STORY_SAVE_KEY, validSave());
    expect(await loadStorySave(storage)).toEqual({ status: 'resume', save: validSave() });
  });

  it('starts fresh and logs in DEV when the read throws', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { storage } = createHarness();
    const failingRead: StorageApi = {
      get: async () => {
        throw new Error('disk unavailable');
      },
      set: (key, value) => storage.set(key, value),
      remove: (key) => storage.remove(key),
      keys: () => storage.keys(),
    };

    expect(await loadStorySave(failingRead)).toEqual({ status: 'fresh' });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('could not be read'),
      expect.any(Error),
    );
  });
});