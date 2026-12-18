/**
 * Volcano Rescue's story machine: the one pure seam the scene uses.
 *
 * The machine is a data-driven reducer — `advance(state, event)` returns a new
 * state plus typed effects (`say`, `word`, `awardStar`, `save`, `celebrate`)
 * that the story kit dispatches. It imports no Phaser, scene, or browser API,
 * so every story rule is unit-tested without a canvas (CK-2, CK-6, CK-7).
 *
 * The chapters open in the blueprint order through explicit travel commits:
 * chapter 2 only after the chapter-1 closing beat, chapter 3 only after the
 * assembled truck and the connected hose (CK-2). No-fail events (a wrong part
 * drop, a spray with an empty tank) return the same state; the scene authors
 * the wobble and the guide re-prompt (BR-RESCUE-15).
 */

import type { RescueWordId } from './content/words';
import { firstBeatOf, isBeatAtOrAfter, isBeatOfChapter } from './storyBeats';
import type { StoryEvent } from './storyEffects';
import { advanceJourney } from './storyJourney';
import { advanceRepair } from './storyRepair';
import { advanceSpray } from './storySpray';
import type { StorySave } from './storySaveSchema';
import type { StoryAdvance, StoryState } from './storyState';

export { CH1_BEATS, CH2_BEATS, CH3_BEATS, CHAPTER_BEATS, STORY_BEATS } from './storyBeats';
export type { StoryBeat, StoryBeatId } from './storyBeats';
export type { StoryEffect, StoryEvent } from './storyEffects';
export { createStoryState, replay } from './storyState';
export type { StoryAdvance, StorySaveSource, StoryState } from './storyState';

/**
 * Applies one story event.
 *
 * Committing actions each end with exactly one `save` effect; an event outside
 * its authored beat changes nothing, which keeps every wrong action
 * reversible. The dispatch groups events into the three chapter modules, so
 * each module stays small and chapter-scoped.
 */
export const advance = (state: StoryState, event: StoryEvent): StoryAdvance => {
  switch (event.type) {
    case 'ongTamTalked':
    case 'mountainTapped':
    case 'lavaSeen':
    case 'crossingComplete':
    case 'cartRideStarted':
      return advanceJourney(state, event);
    case 'partCollected':
    case 'wrongPartDrop':
    case 'wrenchFound':
    case 'partPlaced':
    case 'hoseConnected':
    case 'tankFilled':
    case 'pumpCycled':
    case 'truckDriveStarted':
      return advanceRepair(state, event);
    case 'lavaAimTapped':
    case 'sprayCompleted':
    case 'pumpTapped':
    case 'celebrationBeatDone':
    case 'replayStart':
      return advanceSpray(state, event);
  }
};

/**
 * Rebuilds the machine state from a validated save.
 *
 * A beat that does not belong to the saved chapter (possible only in a
 * hand-edited record) falls back to that chapter's first beat. Nested objects
 * are copied, so the restored state never shares references with the record
 * (`immutable-snapshots`).
 */
export const restoreState = (save: StorySave): StoryState => {
  const beat = isBeatOfChapter(save.beat, save.chapter)
    ? save.beat
    : firstBeatOf(save.chapter);
  return {
    chapter: save.chapter,
    zone: save.zone,
    beat,
    parts: [...save.parts],
    placedParts: { ...save.placedParts },
    hoseConnected: save.hoseConnected,
    tankFull: save.tankFull,
    roundsDone: save.roundsDone,
    pumpTaps: save.pumpTaps,
    chaptersDone: [...save.chaptersDone],
    badgeEarned: save.badgeEarned,
    stickerEarned: save.stickerEarned,
    wordsSpoken: wordsForRestoredProgress(save),
  };
};

/**
 * Reconstructs which word moments a saved run already showed.
 *
 * The record has no spoken-word field (the save shape is pinned), so the run's
 * progress implies its moments: lava once the flow appeared, hose once the
 * connection was made, pump once the pump test closed, wheel once the truck
 * rolled, and steam plus cool once any spray round completed.
 */
const wordsForRestoredProgress = (save: StorySave): RescueWordId[] => {
  const words: RescueWordId[] = [];
  if (save.chapter > 1 || isBeatAtOrAfter(1, save.beat, 'ch1-lava')) words.push('lava');
  if (save.hoseConnected) words.push('hose');
  if (save.chapter > 2 || (save.chapter === 2 && isBeatAtOrAfter(2, save.beat, 'ch2-truck-drive'))) {
    words.push('pump');
  }
  if (save.chapter > 2) words.push('wheel');
  if (save.roundsDone >= 1) words.push('steam', 'cool');
  return words;
};