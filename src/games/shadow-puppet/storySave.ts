/**
 * The Shadow Puppet Festival's story save: the one persisted game-state record.
 *
 * The record lives under the game's own `game:shadow-puppet:*` namespace at the
 * relative key `story` (BR-SHADOW-06). The version-guarded load/commit
 * discipline (BR-SHADOW-07) is composed from the contract's parameterized
 * save-store seam (`createStorySaveStore`); this module owns only the game-
 * specific record builder and the injected constants:
 *
 * - a stored version newer than this build is never overwritten: the run goes
 *   on without saving and the stored value stays intact;
 * - a corrupt value reads as fresh and is overwritten on the next save;
 * - a failed write is logged in development and play continues
 *   (`log-before-swallowing`);
 * - written values are detached copies of the live state (`immutable-snapshots`).
 */

import {
  createStorySaveStore,
  type StoryCommitOutcome as SaveCommitOutcome,
  type StorySaveLoad as SaveLoad,
} from '../../platform/contract';

import {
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
export type StorySaveLoad = SaveLoad<StorySave>;

/** What one awaited write did; a failure never throws to the caller. */
export type StoryCommitOutcome = SaveCommitOutcome;

const store = createStorySaveStore<StorySave>({
  tag: 'shadow-puppet',
  key: STORY_SAVE_KEY,
  version: STORY_SAVE_VERSION,
  parse: parseStorySave,
});

/** Reads a raw stored value; a newer version stays read-only, the rest parse. */
export const readStorySave = store.read;

/** Loads the story through the game-scoped storage; a failed read starts fresh. */
export const loadStorySave = store.load;

/** Writes one save after its committed action, awaiting the write. */
export const commit = store.commit;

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