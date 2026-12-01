/**
 * The Shadow Puppet Festival's story save: the one persisted game-state record.
 *
 * The record lives under the game's own `game:shadow-puppet:*` namespace at the
 * relative key `story` (BR-SHADOW-06). This module owns the load/commit
 * behavior and the version guards the brief pins (BR-SHADOW-07):
 *
 * - a stored version newer than this build is never overwritten: the run goes
 *   on without saving and the stored value stays intact;
 * - a corrupt value reads as fresh and is overwritten on the next save;
 * - a failed write is logged in development and play continues
 *   (`log-before-swallowing`);
 * - written values are detached copies of the live state (`immutable-snapshots`).
 */

import type { StorageApi } from '../../platform/contract';
import {
  isStoryRecord,
  parseStorySave,
  STORY_SAVE_VERSION,
  type StorySave,
  type StorySaveSource,
} from './storySaveSchema';

export {
  parseStorySave,
  STORY_SAVE_VERSION,
  type LampPosition,
  type StoryMission,
  type StorySave,
  type StorySaveSource,
} from './storySaveSchema';

/** The relative key inside the game's scoped `game:shadow-puppet:` storage. */
export const STORY_SAVE_KEY = 'story';

/** What loading the stored story found. */
export type StorySaveLoad =
  | { status: 'fresh' }
  | { status: 'resume'; save: StorySave }
  | { status: 'corrupt' }
  | { status: 'read-only'; storedVersion: number };

/** What one awaited write did; a failure never throws to the caller. */
export type StoryCommitOutcome = 'saved' | 'failed' | 'read-only';

/** The stored schema version when the raw value carries a finite number. */
const storedVersionOf = (value: unknown): number | undefined => {
  if (!isStoryRecord(value)) return undefined;
  return typeof value.v === 'number' && Number.isFinite(value.v) ? value.v : undefined;
};

/**
 * Reads a raw stored value: a newer version stays read-only, a valid v1 record
 * resumes, and anything else is corrupt. Both degradations log in development.
 */
export const readStorySave = (value: unknown): StorySaveLoad => {
  if (value === undefined) {
    return { status: 'fresh' };
  }
  const storedVersion = storedVersionOf(value);
  if (storedVersion !== undefined && storedVersion > STORY_SAVE_VERSION) {
    if (import.meta.env.DEV) {
      console.warn(
        `[shadow-puppet] story save v${storedVersion} is newer than v${STORY_SAVE_VERSION}; continuing without saving.`,
      );
    }
    return { status: 'read-only', storedVersion };
  }
  const save = parseStorySave(value);
  if (save === undefined) {
    if (import.meta.env.DEV) {
      console.warn('[shadow-puppet] story save is unreadable; starting fresh.');
    }
    return { status: 'corrupt' };
  }
  return { status: 'resume', save };
};

/** Loads the story through the game-scoped storage; a failed read starts fresh. */
export const loadStorySave = async (storage: StorageApi): Promise<StorySaveLoad> => {
  try {
    return readStorySave(await storage.get<unknown>(STORY_SAVE_KEY));
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[shadow-puppet] story save could not be read; starting fresh.', error);
    }
    return { status: 'fresh' };
  }
};

/**
 * Builds the v1 record for the given story state.
 *
 * The clock is injected so tests pin `updatedAt`; the nested records and the
 * missions array are copied, so later state changes cannot edit a save that is
 * already being written.
 */
export const toSave = (state: StorySaveSource, now: () => number = Date.now): StorySave => ({
  v: STORY_SAVE_VERSION,
  mission: state.mission,
  beat: state.beat,
  lamp: state.lamp,
  placed: structuredClone(state.placed),
  detents: structuredClone(state.detents),
  missionsDone: structuredClone(state.missionsDone),
  badgeEarned: state.badgeEarned,
  updatedAt: now(),
});

/**
 * Refuses to write over a stored version newer than this build.
 *
 * Returns `true` when the write must be skipped; the value is left untouched
 * and the skip is logged in development.
 */
const hasNewerStoredSave = async (storage: StorageApi, version: number): Promise<boolean> => {
  let storedVersion: number | undefined;
  try {
    storedVersion = storedVersionOf(await storage.get<unknown>(STORY_SAVE_KEY));
  } catch (error) {
    // A failed pre-write check must not block a save attempt; the write's own
    // failure path logs if storage is truly unavailable.
    if (import.meta.env.DEV) {
      console.warn('[shadow-puppet] could not check the stored story save before writing.', error);
    }
    return false;
  }
  if (storedVersion === undefined || storedVersion <= version) {
    return false;
  }
  if (import.meta.env.DEV) {
    console.warn(
      `[shadow-puppet] story save v${storedVersion} is newer than v${version}; not overwriting.`,
    );
  }
  return true;
};

/**
 * Writes one save after its committed action, awaiting the write.
 *
 * The scene reaches this only through a machine `save` effect, never from raw
 * input. Failures resolve as `'failed'` so play continues.
 */
export const commit = async (
  storage: StorageApi,
  save: StorySave,
): Promise<StoryCommitOutcome> => {
  if (await hasNewerStoredSave(storage, save.v)) {
    return 'read-only';
  }
  try {
    await storage.set(STORY_SAVE_KEY, save);
    return 'saved';
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[shadow-puppet] save failed, continuing.', error);
    }
    return 'failed';
  }
};