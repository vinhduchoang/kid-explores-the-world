import type { Page } from '@playwright/test';

import { nextFrames } from './pollUntil';
import {
  dragRescueTarget,
  findRescueWordCard,
  holdRescuePad,
  rescueState,
  sprayRescueRound,
  tapRescuePump,
  tapRescueTarget,
  tapRescueUntil,
  waitForRescue,
  waitForRescueGuideLine,
  waitForRescueStep,
} from './kidVolcanoRescue';

/**
 * Multi-step Volcano Rescue scenarios shared by the spec files (step 10).
 * Every scenario waits on committed story state, never a guessed duration.
 */

/** Talks to Ông Tám and waits for the mountain prompt. */
export const talkToOngTam = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch1-talk');
  await tapRescueUntil(page, 'context-button', 'the Ông Tám conversation never started.', (state) => state.beat === 'ch1-rumble');
  await waitForRescueStep(page, 'ch1-mountain');
};

/** Taps the mountain and answers the lava card it fires. */
export const wakeTheMountain = async (page: Page): Promise<void> => {
  await tapRescueUntil(page, 'mountain', 'the mountain never woke.', (state) => state.beat === 'ch1-lava');
  await findRescueWordCard(page, 'lava');
};

/** Crosses the log, rides the cart, and settles in the repair station. */
export const crossTheAnimalsAndRideTheCart = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch1-crossing');
  await holdRescuePad(page, 'pad-right', 'the animal crossing never completed', (state) => state.beat === 'ch1-rescue');
  await waitForRescueStep(page, 'ch1-cart');
  await tapRescueTarget(page, 'cart');
  await waitForRescue(page, 'the cart ride never reached the repair station', (state) =>
    state.chapter === 2 && state.zone === 'repair-station' && state.beat === 'ch2-trail',
  );
};

/** Plays chapter one: the request, the eruption, the crossing, and the cart. */
export const playRescueChapterOne = async (page: Page): Promise<void> => {
  await talkToOngTam(page);
  await wakeTheMountain(page);
  await crossTheAnimalsAndRideTheCart(page);
};

/** Walks the trail until the three parts auto-collect and the wrench opens. */
export const collectRescueTrailParts = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch2-collect');
  await holdRescuePad(page, 'pad-right', 'the trail never collected all three parts', (state) => state.parts.length === 3 && state.beat === 'ch2-wrench');
};

/** Finds the wrench and opens the assembly. */
export const findRescueWrench = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch2-wrench');
  // The wrench sits under the guide bubble's band; tap its clear top edge.
  await tapRescueTarget(page, 'wrench', 0.1);
  await waitForRescue(page, 'the assembly never opened', (state) => state.beat === 'ch2-assembly');
};

/** Drags all four parts onto their slots; the belt re-orders after every snap. */
export const placeRescueTruckParts = async (page: Page): Promise<void> => {
  await dragRescueTarget(page, 'belt-slot-1', 'slot-wheels');
  await dragRescueTarget(page, 'belt-slot-1', 'slot-hose');
  await dragRescueTarget(page, 'belt-slot-1', 'slot-tank');
  await dragRescueTarget(page, 'pump', 'slot-pump');
  await waitForRescue(page, 'the assembled truck never opened the hose step', (state) => state.beat === 'ch2-hose');
};

/** Finds the wrench and places all four truck parts. */
export const assembleRescueTruck = async (page: Page): Promise<void> => {
  await findRescueWrench(page);
  await placeRescueTruckParts(page);
};

/** Drops the first belt part on the wrong slot; the machine must not change. */
export const dropRescuePartOnWrongSlot = async (page: Page): Promise<void> => {
  await dragRescueTarget(page, 'belt-slot-1', 'slot-hose');
  await waitForRescueGuideLine(page, 'wrongPart');
  // The wobble-back is a 220 ms tween and the belt ignores a settling card;
  // rendered frames cover it at every refresh rate without a fixed sleep.
  await nextFrames(page, 32);
};

/** Drags the hose to the tower and settles the hose word moment. */
export const connectRescueHose = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch2-hose');
  // The hose connector's lower half sits under the guide bubble; press its top.
  await dragRescueTarget(page, 'hose-end', 'water-tower', 0.2);
  await findRescueWordCard(page, 'hose');
  await waitForRescueStep(page, 'ch2-pump-test');
};

/** Taps the truck pump and settles the pump word moment. */
export const testRescuePump = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch2-pump-test');
  await tapRescueTarget(page, 'truck-pump');
  await findRescueWordCard(page, 'pump');
  await waitForRescueStep(page, 'ch2-drive');
};

/** Rolls the truck out and settles the wheel word moment at the roll. */
export const driveRescueTruck = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch2-drive');
  await tapRescueTarget(page, 'truck');
  await findRescueWordCard(page, 'wheel');
  await waitForRescue(page, 'the truck drive never reached the lava front', (state) => state.chapter === 3 && state.zone === 'lava-front');
};

/** Plays the repair station: trail, assembly, hose, pump test, and the drive. */
export const repairRescueTruckAndDrive = async (page: Page): Promise<void> => {
  await collectRescueTrailParts(page);
  await assembleRescueTruck(page);
  await connectRescueHose(page);
  await testRescuePump(page);
  await driveRescueTruck(page);
};

/** Plays to the lava front and reports the zone order it crossed. */
export const playRescueToLavaFront = async (page: Page): Promise<string[]> => {
  const zones = [(await rescueState(page)).zone];
  await playRescueChapterOne(page);
  zones.push((await rescueState(page)).zone);
  await repairRescueTruckAndDrive(page);
  zones.push((await rescueState(page)).zone);
  return zones;
};

/** Aims the auto-aim spray and opens the three-round Big Fix. */
export const aimRescueSpray = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch3-aim');
  await tapRescueTarget(page, 'lava-front');
  await waitForRescue(page, 'the aim never opened the spray', (state) => state.beat === 'ch3-spray');
};

/** Sprays round one and settles the first-steam and first-darkening cards. */
export const sprayRescueFirstRound = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch3-spray');
  await sprayRescueRound(page, 1);
  await findRescueWordCard(page, 'steam');
  await findRescueWordCard(page, 'cool');
};

/** Pumps the five-tap refill and waits for the next spray prompt. */
export const refillRescueTank = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'ch3-refill');
  await tapRescuePump(page, 5);
  await waitForRescueStep(page, 'ch3-spray');
};

/** Sprays one later round; rounds two and three carry no word cards. */
export const sprayRescueLaterRound = async (page: Page, round: number): Promise<void> => {
  await waitForRescueStep(page, 'ch3-spray');
  await sprayRescueRound(page, round);
};

/** Walks the four celebration beats in order and reports the observed order. */
export const completeRescueCelebration = async (page: Page): Promise<readonly string[]> => {
  const beats = ['celebration-bread', 'celebration-animals', 'celebration-apology', 'celebration-badge'] as const;
  const seen: string[] = [];

  for (const beat of beats) {
    await waitForRescue(page, `the "${beat}" celebration beat never opened`, (state) => state.beat === beat);
    seen.push(beat);
    await waitForRescueStep(page, 'celebration-continue');
    await tapRescueTarget(page, 'context-button');
  }

  await waitForRescue(page, 'the celebration never completed', (state) => state.beat === 'complete');
  seen.push('complete');
  return seen;
};

/** Plays to the first completed spray round, answering every word card. */
export const playRescueToFirstRound = async (page: Page): Promise<void> => {
  await playRescueToLavaFront(page);
  await aimRescueSpray(page);
  await sprayRescueFirstRound(page);
};

/** Taps the badge and waits for the story to restart at chapter one. */
export const replayRescueStory = async (page: Page): Promise<void> => {
  await waitForRescueStep(page, 'replay');
  await tapRescueTarget(page, 'badge');
  await waitForRescue(page, 'the replay never restarted chapter one', (state) =>
    state.chapter === 1 &&
    state.beat === 'ch1-arrival' &&
    state.roundsDone === 0 &&
    state.parts.length === 0 &&
    state.stamps.length === 0,
  );
  await waitForRescueStep(page, 'ch1-talk');
};