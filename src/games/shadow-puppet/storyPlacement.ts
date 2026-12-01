/**
 * The lamp, puppet-placement, and rack-exit transitions (missions 1 and 2).
 *
 * Mission 1 frees the child's order: either the lamp or Mr. Moon may come
 * first, and the first shadow appears when both are in place (BR-SHADOW-02).
 * Mission 2 teaches the two rack puppets and the puppet/block/screen word
 * moments at exactly the brief's actions (BR-SHADOW-05).
 */

import type { PuppetId, RailId } from './projection';
import { SAVE_EFFECT, type StoryEffect } from './storyEffects';
import {
  DEFAULT_DETENT,
  HOME_RAILS,
  placementFor,
  speak,
  unchanged,
  type StoryAdvance,
  type StoryState,
} from './storyState';

/** Turns the lamp; in mission 1 it starts the light moment and may complete M1. */
export const advanceLamp = (state: StoryState): StoryAdvance => {
  if (state.mission !== 1 || state.lamp === 'stand') {
    return unchanged(state);
  }
  const light = speak(state, 'light');
  const lampState: StoryState = { ...state, lamp: 'stand', wordsSpoken: light.wordsSpoken };

  if (state.placed.moon !== HOME_RAILS.moon) {
    return {
      state: { ...lampState, beat: 'm1-lamp' },
      effects: [...light.effects, SAVE_EFFECT],
    };
  }
  return completeFirstShadow(lampState, light.effects);
};

/** Placing a puppet: mission 1 places Mr. Moon, mission 2 the rack pair. */
export const advancePuppetPlaced = (
  state: StoryState,
  puppet: PuppetId,
  rail: RailId,
): StoryAdvance => {
  if (!placementFor(puppet, rail) || state.placed[puppet] !== undefined) {
    return unchanged(state);
  }
  if (state.mission === 1) {
    return placeMoon(state, puppet);
  }
  if (state.mission === 2) {
    return placeRackPuppet(state, puppet);
  }
  return unchanged(state);
};

/** Mission 1's moon: it hangs first if the lamp is still on the floor. */
const placeMoon = (state: StoryState, puppet: PuppetId): StoryAdvance => {
  if (puppet !== 'moon') {
    return unchanged(state);
  }
  const placedState: StoryState = {
    ...state,
    placed: { ...state.placed, moon: HOME_RAILS.moon },
    detents: { ...state.detents, moon: DEFAULT_DETENT },
  };
  if (state.lamp !== 'stand') {
    // Moon-first: no shadow yet, and the lamp prompt (beat `ready`) stays.
    return { state: placedState, effects: [SAVE_EFFECT] };
  }
  return completeFirstShadow(placedState, []);
};

/** Mission 1's checkpoint: the first shadow starts mission 2. */
const completeFirstShadow = (
  state: StoryState,
  effectsBefore: StoryEffect[],
): StoryAdvance => {
  const shadow = speak(state, 'shadow');
  return {
    state: {
      ...state,
      mission: 2,
      beat: 'm2-rack',
      missionsDone: [...state.missionsDone, 1],
      wordsSpoken: shadow.wordsSpoken,
    },
    effects: [
      ...effectsBefore,
      { type: 'say', lineId: 'm1FirstShadow' },
      ...shadow.effects,
      { type: 'awardStar', mission: 1 },
      SAVE_EFFECT,
    ],
  };
};

/** Mission 2's placement: the rabbit teaches block, the bird screen. */
const placeRackPuppet = (state: StoryState, puppet: PuppetId): StoryAdvance => {
  if (puppet === 'moon') {
    return unchanged(state);
  }
  const placedState: StoryState = {
    ...state,
    placed: { ...state.placed, [puppet]: HOME_RAILS[puppet] },
    detents: { ...state.detents, [puppet]: DEFAULT_DETENT },
  };
  const moment = speak(placedState, puppet === 'rabbit' ? 'block' : 'screen');
  const placedWordState: StoryState = { ...placedState, wordsSpoken: moment.wordsSpoken };
  const bothPlaced =
    placedWordState.placed.rabbit !== undefined && placedWordState.placed.bird !== undefined;

  if (!bothPlaced) {
    return { state: placedWordState, effects: [...moment.effects, SAVE_EFFECT] };
  }
  return {
    state: {
      ...placedWordState,
      mission: 3,
      beat: 'm3-detents',
      missionsDone: [...state.missionsDone, 2],
    },
    effects: [
      ...moment.effects,
      { type: 'say', lineId: 'm2ThreeShadows' },
      { type: 'awardStar', mission: 2 },
      SAVE_EFFECT,
    ],
  };
};

/** The first rack exit teaches puppet; later exits change nothing. */
export const advancePuppetLeftRack = (
  state: StoryState,
  puppet: PuppetId,
): StoryAdvance => {
  if (state.mission !== 2 || puppet === 'moon' || state.placed[puppet] !== undefined) {
    return unchanged(state);
  }
  const moment = speak(state, 'puppet');
  if (moment.effects.length === 0) {
    return unchanged(state);
  }
  return { state: { ...state, wordsSpoken: moment.wordsSpoken }, effects: moment.effects };
};