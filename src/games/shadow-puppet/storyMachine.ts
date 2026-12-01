/**
 * The Shadow Puppet Festival's story machine: the one pure seam the scene uses.
 *
 * The machine is a data-driven reducer — `advance(state, event)` returns a new
 * state plus typed effects (`say`, `word`, `awardStar`, `save`, `celebrate`)
 * that the story kit dispatches. It imports no Phaser, scene, or browser API,
 * so every story rule is unit-tested without a canvas (CK-14, CK-15) and a
 * future platform Story Director could replay the same beats.
 *
 * No-fail events (`wrongDrop`, a premature bell) return the same state with no
 * effects; the scene authors the wobble and guide re-prompt (BR-SHADOW-10).
 */

import type { ShadowWordId } from './content/words';
import { firstBeatOf, isBeatOfMission } from './storyBeats';
import type { StoryEvent } from './storyEffects';
import { advancePuppetLeftRack, advancePuppetPlaced, advanceLamp } from './storyPlacement';
import {
  advanceBell,
  advanceDetent,
  advanceReplay,
  advanceShowFinished,
} from './storySizes';
import { unchanged, type StoryAdvance, type StoryState } from './storyState';
import type { StorySave } from './storySave';

export { M1_BEATS, M2_BEATS, M3_BEATS, MISSION_BEATS, STORY_BEATS } from './storyBeats';
export type { StoryBeat, StoryBeatId } from './storyBeats';
export type { StoryEffect, StoryEvent } from './storyEffects';
export {
  createStoryState,
  DEFAULT_DETENT,
  HOME_RAILS,
  placementFor,
  replay,
  TARGET_DETENTS,
} from './storyState';
export type { StoryAdvance, StoryState } from './storyState';

/**
 * Applies one story event.
 *
 * Committing actions (lamp, placement, detent, mission done, badge/star
 * earned, replay) each end with exactly one `save` effect. An event outside its
 * beat changes nothing, which keeps every wrong action reversible.
 */
export const advance = (state: StoryState, event: StoryEvent): StoryAdvance => {
  switch (event.type) {
    case 'lampPlaced':
      return advanceLamp(state);
    case 'puppetLeftRack':
      return advancePuppetLeftRack(state, event.puppet);
    case 'puppetPlaced':
      return advancePuppetPlaced(state, event.puppet, event.rail);
    case 'detentChanged':
      return advanceDetent(state, event.puppet, event.detent);
    case 'bellTapped':
      return advanceBell(state);
    case 'showFinished':
      return advanceShowFinished(state);
    case 'replayStart':
      return advanceReplay(state);
    case 'wrongDrop':
      return unchanged(state);
  }
};

/**
 * Rebuilds the machine state from a validated save.
 *
 * A beat that does not belong to the saved mission (possible only in a
 * hand-edited record) falls back to that mission's first beat. Nested objects
 * are copied, so the restored state never shares references with the record
 * (`immutable-snapshots`).
 */
export const restoreState = (save: StorySave): StoryState => {
  const savedBeat = save.beat;
  const beat = isBeatOfMission(savedBeat, save.mission)
    ? savedBeat
    : firstBeatOf(save.mission);
  return {
    mission: save.mission,
    beat,
    lamp: save.lamp,
    placed: { ...save.placed },
    detents: { ...save.detents },
    missionsDone: [...save.missionsDone],
    badgeEarned: save.badgeEarned,
    wordsSpoken: wordsForRestoredProgress(save),
  };
};

/**
 * Reconstructs which word moments a saved run already showed.
 *
 * The record has no spoken-word field (the save shape is pinned), so the run's
 * progress implies its moments: mission 1 done means light and shadow, mission
 * 2 done means the rack trio, and a placed rack puppet means its own moment.
 */
const wordsForRestoredProgress = (save: StorySave): ShadowWordId[] => {
  const missionsDone = new Set(save.missionsDone);
  const words: ShadowWordId[] = [];

  if (save.lamp === 'stand' || missionsDone.has(1)) words.push('light');
  if (missionsDone.has(1)) words.push('shadow');
  if (missionsDone.has(2)) {
    words.push('puppet', 'block', 'screen');
  } else if (save.mission === 2) {
    if (save.placed.rabbit !== undefined || save.placed.bird !== undefined) words.push('puppet');
    if (save.placed.rabbit !== undefined) words.push('block');
    if (save.placed.bird !== undefined) words.push('screen');
  }
  if (missionsDone.has(3) || save.beat === 'show' || save.beat === 'complete') {
    words.push('stage');
  }
  return words;
};