/**
 * The story machine's run state and the geometry rule that decides a drop.
 *
 * The state is the save source plus the run-only spoken-word bookkeeping, so
 * the persisted record can never drift from what the machine tracks. Every
 * helper returns new objects; the reducer never writes through its input.
 */

import type { ShadowWordId } from './content/words';
import type { DetentId, PuppetId, RailId } from './projection';
import type { StoryBeatId } from './storyBeats';
import { wordMomentEffects, type StoryEffect } from './storyEffects';
import type { StorySaveSource } from './storySave';

/** Everything the machine tracks while the story runs. */
export type StoryState = StorySaveSource & {
  beat: StoryBeatId;
  /** Run-only: a word card is never opened twice in one run. */
  wordsSpoken: ShadowWordId[];
};

/** One transition's new state plus the effects to dispatch. */
export type StoryAdvance = { state: StoryState; effects: StoryEffect[] };

/** Each puppet's authored rail (BR-SHADOW-02). */
export const HOME_RAILS: Readonly<Record<PuppetId, RailId>> = {
  moon: 'top',
  bird: 'middle',
  rabbit: 'bottom',
};

/** Puppets land at the middle depth until mission 3's size match. */
export const DEFAULT_DETENT: DetentId = 'middle';

/** The mission 3 target composition: moon big, bird medium, rabbit small. */
export const TARGET_DETENTS: Readonly<Record<PuppetId, DetentId>> = {
  moon: 'near-lamp',
  bird: 'middle',
  rabbit: 'near-screen',
};

/** True when the rail is the puppet's authored home, so the scene snaps. */
export const placementFor = (puppet: PuppetId, rail: RailId): boolean =>
  HOME_RAILS[puppet] === rail;

/** The start of a run: mission 1, the lamp on the floor, nothing placed. */
export const createStoryState = (): StoryState => ({
  mission: 1,
  beat: 'ready',
  lamp: 'floor',
  placed: {},
  detents: {},
  missionsDone: [],
  badgeEarned: false,
  wordsSpoken: [],
});

/**
 * Clears the run while keeping the earned badge.
 *
 * Stars live in the platform profile, outside this machine, so a replay can
 * never erase them; the badge is the one story-memory the replay keeps.
 */
export const replay = (state: StoryState): StoryState => ({
  ...createStoryState(),
  badgeEarned: state.badgeEarned,
});

/** A transition that changed nothing; the scene authors the no-fail feedback. */
export const unchanged = (state: StoryState): StoryAdvance => ({ state, effects: [] });

/** Speaks one word moment once and reports the extended spoken list. */
export const speak = (
  state: StoryState,
  wordId: ShadowWordId,
): { wordsSpoken: ShadowWordId[]; effects: StoryEffect[] } => {
  const moment = wordMomentEffects(state.wordsSpoken, wordId);
  return { wordsSpoken: moment.spoken, effects: moment.effects };
};