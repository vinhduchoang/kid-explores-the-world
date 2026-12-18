/**
 * Shared story-machine fixtures for the game's unit tests.
 *
 * One owner for the event runs and the mid-run states keeps the machine, save,
 * and rule suites from drifting apart. Nothing here is imported by runtime
 * code; the real machine and save modules stay the only implementation.
 */

import {
  advance,
  createStoryState,
  type StoryEffect,
  type StoryEvent,
  type StoryState,
} from '../storyMachine';

/** The final state plus every effect produced across a list of events. */
export const run = (
  state: StoryState,
  events: readonly StoryEvent[],
): { state: StoryState; effects: StoryEffect[] } => {
  let current = state;
  const effects: StoryEffect[] = [];
  for (const event of events) {
    const result = advance(current, event);
    current = result.state;
    effects.push(...result.effects);
  }
  return { state: current, effects };
};

/** Chapter 1 finished: the rescue stamped, the cart waiting. */
export const afterRescue = (): StoryState =>
  run(createStoryState(), [
    { type: 'ongTamTalked' },
    { type: 'mountainTapped' },
    { type: 'lavaSeen' },
    { type: 'crossingComplete' },
  ]).state;

/** Chapter 2 open: the cart ride landed at the repair station trail. */
export const afterChapterOne = (): StoryState =>
  run(afterRescue(), [{ type: 'cartRideStarted' }]).state;

/** Chapter 2 finished: assembled, connected, filled, tested, ready to drive. */
export const afterChapterTwo = (): StoryState =>
  run(afterChapterOne(), [
    { type: 'partCollected', part: 'wheels' },
    { type: 'partCollected', part: 'hose' },
    { type: 'partCollected', part: 'tank' },
    { type: 'wrenchFound' },
    { type: 'partPlaced', part: 'wheels' },
    { type: 'partPlaced', part: 'hose' },
    { type: 'partPlaced', part: 'tank' },
    { type: 'partPlaced', part: 'pump' },
    { type: 'hoseConnected' },
    { type: 'tankFilled' },
    { type: 'pumpCycled' },
  ]).state;

/** Chapter 3 open: the truck drive landed at the lava front. */
export const atLavaFront = (): StoryState =>
  run(afterChapterTwo(), [{ type: 'truckDriveStarted' }]).state;

/** The spray wait began: the lava is tapped and the tank is full. */
export const aiming = (): StoryState =>
  run(atLavaFront(), [{ type: 'lavaAimTapped' }]).state;

/** N spray rounds done; each refill uses the full five-pump-tap cycle. */
export const afterRounds = (count: 1 | 2 | 3): StoryState => {
  let state = aiming();
  for (let round = 0; round < count; round += 1) {
    state = advance(state, { type: 'sprayCompleted' }).state;
    if (round < count - 1) {
      for (let tap = 0; tap < 5; tap += 1) {
        state = advance(state, { type: 'pumpTapped' }).state;
      }
    }
  }
  return state;
};

/** Every event of a full run, in authored order. */
export const FULL_RUN: readonly StoryEvent[] = [
  { type: 'ongTamTalked' },
  { type: 'mountainTapped' },
  { type: 'lavaSeen' },
  { type: 'crossingComplete' },
  { type: 'cartRideStarted' },
  { type: 'partCollected', part: 'wheels' },
  { type: 'partCollected', part: 'hose' },
  { type: 'partCollected', part: 'tank' },
  { type: 'wrenchFound' },
  { type: 'partPlaced', part: 'wheels' },
  { type: 'partPlaced', part: 'hose' },
  { type: 'partPlaced', part: 'tank' },
  { type: 'partPlaced', part: 'pump' },
  { type: 'hoseConnected' },
  { type: 'tankFilled' },
  { type: 'pumpCycled' },
  { type: 'truckDriveStarted' },
  { type: 'lavaAimTapped' },
  { type: 'sprayCompleted' },
  // Five pump taps refill after each emptied tank (rounds 1 and 2).
  { type: 'pumpTapped' },
  { type: 'pumpTapped' },
  { type: 'pumpTapped' },
  { type: 'pumpTapped' },
  { type: 'pumpTapped' },
  { type: 'sprayCompleted' },
  { type: 'pumpTapped' },
  { type: 'pumpTapped' },
  { type: 'pumpTapped' },
  { type: 'pumpTapped' },
  { type: 'pumpTapped' },
  { type: 'sprayCompleted' },
  { type: 'celebrationBeatDone' },
  { type: 'celebrationBeatDone' },
  { type: 'celebrationBeatDone' },
  { type: 'celebrationBeatDone' },
];

/** The star awards inside one effect list, in order. */
export const starChapters = (effects: readonly StoryEffect[]): number[] =>
  effects.flatMap((effect) => (effect.type === 'awardStar' ? [effect.chapter] : []));

/** The word cards inside one effect list, in order. */
export const spokenWords = (effects: readonly StoryEffect[]): string[] =>
  effects.flatMap((effect) => (effect.type === 'word' ? [effect.wordId] : []));