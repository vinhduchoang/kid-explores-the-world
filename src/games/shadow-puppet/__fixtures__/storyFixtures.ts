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

/** One event's resulting state and effects. */
export const apply = (state: StoryState, event: StoryEvent) => advance(state, event);

/** Mission 1 finished in lamp-first order. */
export const afterMissionOne = (): StoryState =>
  run(createStoryState(), [
    { type: 'lampPlaced' },
    { type: 'puppetPlaced', puppet: 'moon', rail: 'top' },
  ]).state;

/** Mission 2 finished with both rack puppets on their home rails. */
export const afterMissionTwo = (): StoryState =>
  run(afterMissionOne(), [
    { type: 'puppetLeftRack', puppet: 'rabbit' },
    { type: 'puppetPlaced', puppet: 'rabbit', rail: 'bottom' },
    { type: 'puppetLeftRack', puppet: 'bird' },
    { type: 'puppetPlaced', puppet: 'bird', rail: 'middle' },
  ]).state;

/** All three target sizes matched, so the bell is ready. */
export const afterSizes = (): StoryState =>
  run(afterMissionTwo(), [
    { type: 'detentChanged', puppet: 'moon', detent: 'near-lamp' },
    { type: 'detentChanged', puppet: 'rabbit', detent: 'near-screen' },
  ]).state;

/** The show finished, so the celebration and the badge are earned. */
export const afterShow = (): StoryState =>
  run(afterSizes(), [{ type: 'bellTapped' }, { type: 'showFinished' }]).state;

/** Every event of a full run, in authored order. */
export const FULL_RUN: readonly StoryEvent[] = [
  { type: 'lampPlaced' },
  { type: 'puppetPlaced', puppet: 'moon', rail: 'top' },
  { type: 'puppetLeftRack', puppet: 'rabbit' },
  { type: 'puppetPlaced', puppet: 'rabbit', rail: 'bottom' },
  { type: 'puppetLeftRack', puppet: 'bird' },
  { type: 'puppetPlaced', puppet: 'bird', rail: 'middle' },
  { type: 'detentChanged', puppet: 'moon', detent: 'near-lamp' },
  { type: 'detentChanged', puppet: 'rabbit', detent: 'near-screen' },
  { type: 'bellTapped' },
  { type: 'showFinished' },
];

/** The star awards inside one effect list. */
export const starMissions = (effects: readonly StoryEffect[]): number[] =>
  effects.flatMap((effect) => (effect.type === 'awardStar' ? [effect.mission] : []));