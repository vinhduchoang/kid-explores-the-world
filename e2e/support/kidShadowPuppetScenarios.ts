import { expect, type Page } from '@playwright/test';

import { SHADOW_WORD_IDS } from '../../src/games/shadow-puppet/content/words';
import { getProfile } from '../platform/platformBridge';
import { STEP_TIMEOUT_MS } from './kidFlow';
import {
  completeFestivalStep,
  dragFestivalTarget,
  expectFestivalStars,
  festivalState,
  findFestivalWordCard,
  skipFestivalWordMoment,
  tapFestivalTarget,
  waitForFestival,
  waitForFestivalGuideLine,
  waitForFestivalStep,
} from './kidShadowPuppet';

/**
 * Multi-step festival scenarios shared by the spec files (step 14).
 *
 * The bridge variants compose the single-step drivers identically for the
 * resume, no-fail, and reduced-motion lanes. The pointer variants are the
 * story spec's authored path: real canvas drags, the quest re-speak, and one
 * completed find-it check so the Word Garden receipt is exercised rather than
 * skipped.
 */

/** Plays mission one through the bridge, settling its two word moments. */
export const playFestivalMissionOneViaBridge = async (page: Page): Promise<void> => {
  await completeFestivalStep(page, 'm1-lamp');
  await skipFestivalWordMoment(page, 'light');
  await completeFestivalStep(page, 'm1-moon');
  await skipFestivalWordMoment(page, 'shadow');
};

/** Plays to the mission two rabbit prompt, the phase before any rack exit. */
export const playFestivalToRackStepViaBridge = async (page: Page): Promise<void> => {
  await playFestivalMissionOneViaBridge(page);
  await waitForFestivalStep(page, 'm2-rabbit');
};

/** Plays missions one and two through the bridge, settling three more cards. */
export const playFestivalThroughRackViaBridge = async (page: Page): Promise<void> => {
  await playFestivalToRackStepViaBridge(page);
  await completeFestivalStep(page, 'm2-rabbit');
  await skipFestivalWordMoment(page, 'puppet');
  await skipFestivalWordMoment(page, 'block');
  await completeFestivalStep(page, 'm2-bird');
  await skipFestivalWordMoment(page, 'screen');
};

/** Drops the rabbit on the moon's top rail; the machine must stay unchanged. */
export const dropRabbitOnWrongRail = async (page: Page): Promise<void> => {
  await dragFestivalTarget(page, 'puppet-rabbit', 'moon-middle');
  await waitForFestivalGuideLine(page, 'wrongRail');
};

/** Solves mission one with real drags and the completed find-it check. */
export const solveFestivalFirstMission = async (page: Page): Promise<void> => {
  await waitForFestivalStep(page, 'm1-lamp');
  await waitForFestivalGuideLine(page, 'm1LampPrompt');
  await dragFestivalTarget(page, 'lamp', 'stand');
  // One card is answered, not skipped, so the Word Garden receives a `found`.
  await findFestivalWordCard(page, 'light');

  await waitForFestivalStep(page, 'm1-moon');
  await waitForFestivalGuideLine(page, 'm1MoonPrompt');
  await dragFestivalTarget(page, 'puppet-moon', 'moon-middle');
  await skipFestivalWordMoment(page, 'shadow');
  await waitForFestival(page, 'the first shadow never started mission 2', (state) =>
    state.mission === 2 && state.stamps.includes(1) && state.placed.moon === 'top',
  );
  await expectFestivalStars(page, 1);
};

/** Solves mission two with real drags, the quest re-speak, and three cards. */
export const solveFestivalSecondMission = async (page: Page): Promise<void> => {
  await waitForFestivalStep(page, 'm2-rabbit');
  await waitForFestivalGuideLine(page, 'm2RabbitPrompt');
  // The quest strip re-speaks the goal the child is on (HR-20).
  await tapFestivalTarget(page, 'quest-strip');
  await waitForFestivalGuideLine(page, 'm2Intro');
  await dragFestivalTarget(page, 'puppet-rabbit', 'rabbit-middle');
  await skipFestivalWordMoment(page, 'puppet');
  await skipFestivalWordMoment(page, 'block');

  await waitForFestivalStep(page, 'm2-bird');
  await waitForFestivalGuideLine(page, 'm2BirdPrompt');
  await dragFestivalTarget(page, 'puppet-bird', 'bird-middle');
  await skipFestivalWordMoment(page, 'screen');
  await waitForFestival(page, 'three shadows never started mission 3', (state) =>
    state.mission === 3 && state.stamps.includes(2),
  );
  await expectFestivalStars(page, 2);
};

/** Matches the three target sizes, rings the bell, and settles the stage card. */
export const solveFestivalSizeStage = async (page: Page): Promise<void> => {
  await waitForFestivalStep(page, 'm3-moon-size');
  await waitForFestivalGuideLine(page, 'm3MoonSizePrompt');
  await dragFestivalTarget(page, 'puppet-moon', 'moon-near-lamp');
  await waitForFestival(page, 'the moon never matched its big shadow', (state) =>
    state.detents.moon === 'near-lamp',
  );

  await waitForFestivalStep(page, 'm3-rabbit-size');
  await dragFestivalTarget(page, 'puppet-rabbit', 'rabbit-near-screen');
  await waitForFestival(page, 'the rabbit never matched its small shadow', (state) =>
    state.detents.rabbit === 'near-screen',
  );

  await waitForFestivalStep(page, 'm3-bell');
  await waitForFestivalGuideLine(page, 'm3BellPrompt');
  await tapFestivalTarget(page, 'bell');
  await waitForFestival(page, 'the bell never started the show', (state) => state.beat === 'show');
  await skipFestivalWordMoment(page, 'stage');
  await waitForFestival(page, 'the shadow show never ran', (state) => state.inShow);
};

/** Asserts the six heard exposures plus the found card, then replays. */
const assertWordGardenReceipt = async (page: Page): Promise<void> => {
  await expect
    .poll(
      async () => {
        const exposures = (await getProfile(page)).wordExposures;
        return SHADOW_WORD_IDS.every((wordId) =>
          exposures.some(
            (exposure) => exposure.wordId === wordId && exposure.type === 'heard',
          ),
        );
      },
      { timeout: STEP_TIMEOUT_MS, message: 'the six word moments were not recorded.' },
    )
    .toBe(true);

  // The answered find-it check is the Word Garden receipt TC-SHADOW-31 names;
  // the five skipped cards keep their skip-clean coverage and never record it.
  await expect
    .poll(
      async () =>
        (await getProfile(page))
          .wordExposures.filter((exposure) => exposure.type === 'found')
          .map((exposure) => exposure.wordId),
      { timeout: STEP_TIMEOUT_MS, message: 'the find-it check never reached the Word Garden.' },
    )
    .toEqual(['light']);
};

/** Settles the celebration, asserts both reward channels, and replays. */
export const settleFestivalCelebrationAndReplay = async (page: Page): Promise<void> => {
  await waitForFestival(page, 'the celebration never earned the badge', (state) =>
    state.badgeEarned && state.missionsDone.includes(3),
  );
  await waitForFestivalStep(page, 'replay');
  await waitForFestivalGuideLine(page, 'replayPrompt');
  await expectFestivalStars(page, 3);
  expect((await festivalState(page)).stamps).toEqual([1, 2, 3]);

  await assertWordGardenReceipt(page);

  await tapFestivalTarget(page, 'bell');
  await waitForFestival(page, 'the replay never reset the run', (state) =>
    state.mission === 1 &&
    state.beat === 'ready' &&
    state.missionsDone.length === 0 &&
    Object.keys(state.placed).length === 0,
  );
  const replayed = await festivalState(page);
  expect(replayed.badgeEarned).toBe(true);
  await expectFestivalStars(page, 3);
  await waitForFestivalStep(page, 'm1-lamp');
};