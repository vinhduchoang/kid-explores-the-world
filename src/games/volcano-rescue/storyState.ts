/**
 * The story machine's run state and its saved source record.
 *
 * The state is the save source plus the run-only spoken-word bookkeeping and
 * the narrowed beat union, so the persisted record can never drift from what
 * the machine tracks. Every helper returns new objects; the reducer never
 * writes through its input. The scalar unions (chapter, zone, round, pump
 * taps) live here because the save schema, the beats, and every rule module
 * read them from one owner.
 */

import type { RescueWordId } from './content/words';
import type { PartKind } from './assemblyRules';
import type { StoryBeatId } from './storyBeats';
import { wordMomentEffects, type StoryEffect } from './storyEffects';

/** The three story chapters, in play order (BR-RESCUE-02). */
export type Chapter = 1 | 2 | 3;

/** Every chapter number, in order; the save schema reads this for validation. */
export const CHAPTERS: readonly Chapter[] = [1, 2, 3];

/** The three zones, in travel order (BR-RESCUE-03). */
export type ZoneId = 'village' | 'repair-station' | 'lava-front';

/** Every zone, in travel order; the save schema reads this for validation. */
export const ZONES: readonly ZoneId[] = ['village', 'repair-station', 'lava-front'];

/** Completed spray rounds, capped at the three the design pins. */
export type RoundCount = 0 | 1 | 2 | 3;

/** Hand-pump taps toward one refill, capped at five. */
export type PumpTapCount = 0 | 1 | 2 | 3 | 4 | 5;

/**
 * The mutable story state the v1 save mirrors. Movement position is run-only
 * and deliberately absent: a checkpoint restores the authored spot, so no
 * save-per-tick need exist (ADR-8).
 */
export type StorySaveSource = {
  chapter: Chapter;
  zone: ZoneId;
  beat: string;
  parts: PartKind[];
  placedParts: Partial<Record<PartKind, true>>;
  hoseConnected: boolean;
  tankFull: boolean;
  roundsDone: RoundCount;
  pumpTaps: PumpTapCount;
  chaptersDone: Chapter[];
  badgeEarned: boolean;
  stickerEarned: boolean;
};

/** Everything the machine tracks while the story runs. */
export type StoryState = Omit<StorySaveSource, 'beat'> & {
  beat: StoryBeatId;
  /** Run-only: a word card is never opened twice in one run. */
  wordsSpoken: RescueWordId[];
};

/** One transition's new state plus the effects to dispatch. */
export type StoryAdvance = { state: StoryState; effects: StoryEffect[] };

/** The start of a run: chapter 1, the village, nothing collected. */
export const createStoryState = (): StoryState => ({
  chapter: 1,
  zone: 'village',
  beat: 'ch1-arrival',
  parts: [],
  placedParts: {},
  hoseConnected: false,
  tankFull: false,
  roundsDone: 0,
  pumpTaps: 0,
  chaptersDone: [],
  badgeEarned: false,
  stickerEarned: false,
  wordsSpoken: [],
});

/**
 * Clears the run while keeping the earned badge and sticker.
 *
 * Stars live in the platform profile, outside this machine, so a replay can
 * never erase them; the badge and the sticker are the story memories the
 * replay keeps (BR-RESCUE-12), and a full replay awards at most three stars
 * because the machine emits one `awardStar` per chapter and the profile caps
 * the total at three.
 */
export const replay = (state: StoryState): StoryState => ({
  ...createStoryState(),
  badgeEarned: state.badgeEarned,
  stickerEarned: state.stickerEarned,
});

/** A transition that changed nothing; the scene authors the no-fail feedback. */
export const unchanged = (state: StoryState): StoryAdvance => ({ state, effects: [] });

/** Speaks one word moment once and reports the extended spoken list. */
export const speak = (
  state: StoryState,
  wordId: RescueWordId,
): { wordsSpoken: RescueWordId[]; effects: StoryEffect[] } => {
  const moment = wordMomentEffects(state.wordsSpoken, wordId);
  return { wordsSpoken: moment.spoken, effects: moment.effects };
};