/**
 * Chapter 1 transitions: the mountain wakes in the village zone.
 *
 * Every transition accepts its event only at the authored beat — an event
 * outside its beat changes nothing, which keeps every wrong action reversible
 * (BR-RESCUE-15). Committing actions each end with exactly one `save` effect.
 */

import type { StoryEvent } from './storyEffects';
import { SAVE_EFFECT } from './storyEffects';
import { speak, unchanged, type StoryAdvance, type StoryState } from './storyState';

/** The chapter-1 event subset the journey module owns. */
export type JourneyEvent = Extract<
  StoryEvent,
  | { type: 'ongTamTalked' }
  | { type: 'mountainTapped' }
  | { type: 'lavaSeen' }
  | { type: 'crossingComplete' }
  | { type: 'cartRideStarted' }
>;

/** Talking to Ông Tám opens his request: the animals need help. */
const advanceOngTam = (state: StoryState): StoryAdvance => {
  if (!(state.chapter === 1 && state.beat === 'ch1-arrival')) {
    return unchanged(state);
  }
  return {
    state: { ...state, beat: 'ch1-rumble' },
    effects: [{ type: 'say', lineId: 'ongTamRequest' }, SAVE_EFFECT],
  };
};

/**
 * Tapping the mountain wakes the story: the lava appears and the `lava` word
 * moment fires at the flow's first appearance (CK-8).
 */
const advanceMountain = (state: StoryState): StoryAdvance => {
  if (!(state.chapter === 1 && state.beat === 'ch1-rumble')) {
    return unchanged(state);
  }
  const spoken = speak(state, 'lava');
  return {
    state: { ...state, beat: 'ch1-lava', wordsSpoken: spoken.wordsSpoken },
    effects: [
      { type: 'say', lineId: 'ch1Eruption' },
      ...spoken.effects,
      SAVE_EFFECT,
    ],
  };
};

/** The lava moment played out; the crossing prompt takes over. */
const advanceLavaSeen = (state: StoryState): StoryAdvance => {
  if (!(state.chapter === 1 && state.beat === 'ch1-lava')) {
    return unchanged(state);
  }
  return { state: { ...state, beat: 'ch1-crossing' }, effects: [SAVE_EFFECT] };
};

/** The animals reached the village: goal 1 is stamped at its authored commit. */
const advanceCrossingComplete = (state: StoryState): StoryAdvance => {
  if (!(state.chapter === 1 && state.beat === 'ch1-crossing')) {
    return unchanged(state);
  }
  const chaptersDone = state.chaptersDone.includes(1)
    ? state.chaptersDone
    : [...state.chaptersDone, 1 as const];
  return {
    state: { ...state, beat: 'ch1-rescue', chaptersDone },
    effects: [{ type: 'say', lineId: 'ch1Rescue' }, SAVE_EFFECT],
  };
};

/**
 * The cart ride closes chapter 1: the repair station opens (BR-RESCUE-03),
 * the first star lands, and the chapter-2 checkpoint state is saved.
 */
const advanceCartRide = (state: StoryState): StoryAdvance => {
  if (!(state.chapter === 1 && state.beat === 'ch1-rescue')) {
    return unchanged(state);
  }
  return {
    state: { ...state, chapter: 2, zone: 'repair-station', beat: 'ch2-trail' },
    effects: [
      { type: 'say', lineId: 'cartRide' },
      { type: 'say', lineId: 'ch2Arrival' },
      { type: 'awardStar', chapter: 1 },
      SAVE_EFFECT,
    ],
  };
};

/** Applies one chapter-1 event; wrong-place events change nothing. */
export const advanceJourney = (state: StoryState, event: JourneyEvent): StoryAdvance => {
  switch (event.type) {
    case 'ongTamTalked':
      return advanceOngTam(state);
    case 'mountainTapped':
      return advanceMountain(state);
    case 'lavaSeen':
      return advanceLavaSeen(state);
    case 'crossingComplete':
      return advanceCrossingComplete(state);
    case 'cartRideStarted':
      return advanceCartRide(state);
  }
};