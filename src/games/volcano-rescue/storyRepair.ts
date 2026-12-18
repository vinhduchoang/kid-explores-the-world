/**
 * Chapter 2 transitions: the broken fire truck in the repair station.
 *
 * The trail parts auto-collect in any order; the wrench adds the pump from
 * the toolbox; placements snap only in the authored order's readiness sense
 * and each commits one save. A wrong drop is reported as the `wrongPartDrop`
 * no-fail event and always changes nothing — the scene authors the wobble and
 * the guide re-prompt (BR-RESCUE-05).
 */

import { isAssembled, type PartKind } from './assemblyRules';
import type { StoryEvent } from './storyEffects';
import { SAVE_EFFECT } from './storyEffects';
import { speak, unchanged, type StoryAdvance, type StoryState } from './storyState';

/** The chapter-2 event subset the repair module owns. */
export type RepairEvent = Extract<
  StoryEvent,
  | { type: 'partCollected' }
  | { type: 'wrongPartDrop' }
  | { type: 'wrenchFound' }
  | { type: 'partPlaced' }
  | { type: 'hoseConnected' }
  | { type: 'tankFilled' }
  | { type: 'pumpCycled' }
  | { type: 'truckDriveStarted' }
>;

/**
 * The three parts waiting along the workshop trail, in any order.
 *
 * Exported so the integration's movement wiring collects exactly this set;
 * `advancePartCollected` remains the only module that accepts them.
 */
export const TRAIL_PARTS: readonly PartKind[] = ['wheels', 'hose', 'tank'];

/** Collects one trail part; the third collection opens the wrench quest. */
const advancePartCollected = (state: StoryState, part: PartKind): StoryAdvance => {
  const onTrail = state.chapter === 2 && state.beat === 'ch2-trail';
  if (!onTrail || !TRAIL_PARTS.includes(part) || state.parts.includes(part)) {
    return unchanged(state);
  }
  const parts = [...state.parts, part];
  const beat = TRAIL_PARTS.every((kind) => parts.includes(kind)) ? 'ch2-wrench' : state.beat;
  return { state: { ...state, parts, beat }, effects: [SAVE_EFFECT] };
};

/** A wrong drop is the no-fail event: the machine state stays identical. */
const advanceWrongPartDrop = (state: StoryState): StoryAdvance => unchanged(state);

/** Finding the wrench opens the toolbox: the pump joins the collected parts. */
const advanceWrenchFound = (state: StoryState): StoryAdvance => {
  if (!(state.chapter === 2 && state.beat === 'ch2-wrench')) {
    return unchanged(state);
  }
  const parts = state.parts.includes('pump') ? state.parts : [...state.parts, 'pump' as const];
  return {
    state: { ...state, parts, beat: 'ch2-assembly' },
    effects: [SAVE_EFFECT],
  };
};

/** Places one collected part; the fourth placement opens the hose step. */
const advancePartPlaced = (state: StoryState, part: PartKind): StoryAdvance => {
  if (!(state.chapter === 2 && state.beat === 'ch2-assembly')) {
    return unchanged(state);
  }
  if (!state.parts.includes(part) || state.placedParts[part] === true) {
    return unchanged(state);
  }
  const placedParts = { ...state.placedParts, [part]: true };
  const assembled = isAssembled(placedParts);
  return {
    state: { ...state, placedParts, beat: assembled ? 'ch2-hose' : state.beat },
    effects: [SAVE_EFFECT],
  };
};

/** Connecting the hose fires the `hose` word at the tower connection (CK-8). */
const advanceHoseConnected = (state: StoryState): StoryAdvance => {
  if (!(state.chapter === 2 && state.beat === 'ch2-hose')) {
    return unchanged(state);
  }
  const spoken = speak(state, 'hose');
  return {
    state: {
      ...state,
      hoseConnected: true,
      beat: 'ch2-pump-test',
      wordsSpoken: spoken.wordsSpoken,
    },
    effects: [...spoken.effects, SAVE_EFFECT],
  };
};

/** The tower fills the tank; a full tank never fills again. */
const advanceTankFilled = (state: StoryState): StoryAdvance => {
  const atPumpTest = state.chapter === 2 && state.beat === 'ch2-pump-test';
  if (!atPumpTest || state.tankFull) {
    return unchanged(state);
  }
  return {
    state: { ...state, tankFull: true },
    effects: [{ type: 'say', lineId: 'ch2Fill' }, SAVE_EFFECT],
  };
};

/** The first pump cycle moves water under pressure: the `pump` word fires. */
const advancePumpCycled = (state: StoryState): StoryAdvance => {
  const atPumpTest = state.chapter === 2 && state.beat === 'ch2-pump-test';
  if (!atPumpTest || !state.tankFull) {
    return unchanged(state);
  }
  const spoken = speak(state, 'pump');
  return {
    state: { ...state, beat: 'ch2-truck-drive', wordsSpoken: spoken.wordsSpoken },
    effects: [...spoken.effects, SAVE_EFFECT],
  };
};

/**
 * The truck drive closes chapter 2: it needs the assembled truck, the
 * connected hose, and the filled tank (CK-2), then the lava front opens
 * (BR-RESCUE-03), the `wheel` word fires at the roll-out, the second star
 * lands, and the chapter-3 checkpoint state is saved.
 */
const advanceTruckDrive = (state: StoryState): StoryAdvance => {
  const atDrive = state.chapter === 2 && state.beat === 'ch2-truck-drive';
  const assembled = isAssembled(state.placedParts);
  if (!atDrive || !assembled || !state.hoseConnected || !state.tankFull) {
    return unchanged(state);
  }
  const spoken = speak(state, 'wheel');
  const chaptersDone = state.chaptersDone.includes(2)
    ? state.chaptersDone
    : [...state.chaptersDone, 2 as const];
  return {
    state: {
      ...state,
      chapter: 3,
      zone: 'lava-front',
      beat: 'ch3-arrival',
      chaptersDone,
      wordsSpoken: spoken.wordsSpoken,
    },
    effects: [
      { type: 'say', lineId: 'truckDrive' },
      { type: 'say', lineId: 'ch3Arrival' },
      ...spoken.effects,
      { type: 'awardStar', chapter: 2 },
      SAVE_EFFECT,
    ],
  };
};

/** Applies one chapter-2 event; wrong-place events change nothing. */
export const advanceRepair = (state: StoryState, event: RepairEvent): StoryAdvance => {
  switch (event.type) {
    case 'partCollected':
      return advancePartCollected(state, event.part);
    case 'wrongPartDrop':
      return advanceWrongPartDrop(state);
    case 'wrenchFound':
      return advanceWrenchFound(state);
    case 'partPlaced':
      return advancePartPlaced(state, event.part);
    case 'hoseConnected':
      return advanceHoseConnected(state);
    case 'tankFilled':
      return advanceTankFilled(state);
    case 'pumpCycled':
      return advancePumpCycled(state);
    case 'truckDriveStarted':
      return advanceTruckDrive(state);
  }
};