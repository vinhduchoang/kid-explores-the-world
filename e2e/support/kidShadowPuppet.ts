import { expect, type Page } from '@playwright/test';

import { SHADOW_LINES, type ShadowLineId } from '../../src/games/shadow-puppet/content/lines';
import type { ShadowWordId } from '../../src/games/shadow-puppet/content/words';
import type { FestivalTestSnapshot } from '../../src/games/shadow-puppet/testAdapter';
import { getWord } from '../../src/platform/content/lexicon';
import { completeStep, getTargetRect, readGameState } from './bridge';
import {
  enterGame,
  openWordCardLabel,
  readGuideState,
  seedStoryProfileAndReload,
  skipOpenWordCard,
  STEP_TIMEOUT_MS,
  storedStars,
} from './kidFlow';
import { mouseTap } from './kidInput';
import { gotoHub } from './navigation';
import { dragWithMouse } from './pointerDrag';

/**
 * Shadow Puppet Festival flow readers and drivers (step 14; CK-18).
 *
 * The scene publishes its pure story state through the bridge and every word
 * moment renders as a DOM card, so a spec waits on one of those two real
 * signals instead of guessing with sleeps. Canvas drags go through the shared
 * `dragWithMouse` owner at the exact viewport rects the guide points at.
 *
 * Persisted, rect, and canvas observables live in `kidShadowPuppetEvidence.ts`;
 * multi-step scenarios live in `kidShadowPuppetScenarios.ts`.
 */

/** The game ID every helper in this module drives. */
const GAME_ID = 'shadow-puppet';

/** Reads the live festival snapshot, failing loudly when it is not mounted. */
export const festivalState = (page: Page): Promise<FestivalTestSnapshot> =>
  readGameState<FestivalTestSnapshot>(page, GAME_ID, 'Shadow Puppet Festival');

/** Polls the live story snapshot until one named condition holds. */
export const waitForFestival = async (
  page: Page,
  message: string,
  predicate: (state: FestivalTestSnapshot) => boolean,
): Promise<void> => {
  await expect
    .poll(async () => predicate(await festivalState(page)), {
      timeout: STEP_TIMEOUT_MS,
      message,
    })
    .toBe(true);
};

/** Waits until the mission flow opens one authored guide step. */
export const waitForFestivalStep = (page: Page, stepId: string): Promise<void> =>
  waitForFestival(page, `the festival step "${stepId}" never opened`, (state) =>
    state.activeStepIds.includes(stepId),
  );

/**
 * Completes one open guide step through the bridge and waits for it to settle.
 *
 * The scene then performs the step's authored action itself (a demonstration
 * drag followed by exactly one machine event), so the committed state is the
 * next observable signal.
 */
export const completeFestivalStep = async (page: Page, stepId: string): Promise<void> => {
  await waitForFestivalStep(page, stepId);
  const completed = await completeStep(page, stepId);
  expect(completed, `The bridge has no festival step "${stepId}".`).toBe(true);
  await waitForFestival(page, `the festival step "${stepId}" never settled`, (state) =>
    !state.activeStepIds.includes(stepId),
  );
};

/**
 * Waits for one authored guide line, accepting its 6 s repeat variant.
 *
 * The guide escalates a prompt by re-announcing its authored short line, so a
 * loaded lane that reaches a step a few seconds late still sees the same
 * authored message instead of flaking on the primary text. Any other line
 * fails, so the assertion still proves the step's own narration.
 */
export const waitForFestivalGuideLine = async (
  page: Page,
  lineId: ShadowLineId,
): Promise<void> => {
  const line = SHADOW_LINES[lineId];
  const authored = [line.display, line.repeat?.display].filter(
    (display): display is string => display !== undefined,
  );

  await expect
    .poll(async () => authored.includes((await readGuideState(page)).line?.display ?? ''), {
      timeout: STEP_TIMEOUT_MS,
      message: `the "${lineId}" guide line never showed`,
    })
    .toBe(true);
};

/** Seeds every story game, opens the clubhouse, and enters the festival. */
export const openFestival = async (page: Page): Promise<void> => {
  await seedStoryProfileAndReload(page);
  await gotoHub(page);
  await enterGame(page, GAME_ID);
  await waitForFestival(page, 'the festival never started playing', (state) =>
    state.status === 'playing',
  );
};

/** Drags one canvas target onto another with the scene's game-loop pacing. */
export const dragFestivalTarget = async (
  page: Page,
  fromTargetId: string,
  toTargetId: string,
): Promise<void> => {
  await dragWithMouse(
    page,
    await getTargetRect(page, fromTargetId),
    await getTargetRect(page, toTargetId),
    { framePacing: 'game-loop' },
  );
};

/** Taps one canvas target at the centre of its bridge rect. */
export const tapFestivalTarget = async (page: Page, targetId: string): Promise<void> => {
  await mouseTap(page, await getTargetRect(page, targetId));
};

/**
 * The accessible label of one authored word card.
 *
 * The card labels itself with the word's bilingual pair, which is also the
 * shared lexicon entry every game and the Word Garden read.
 */
const wordCardLabel = (wordId: ShadowWordId): string => {
  const word = getWord(wordId);
  if (word === undefined) {
    throw new Error(`The shared lexicon has no "${wordId}" card.`);
  }
  return `${word.display}. ${word.mother}`;
};

/** Waits for one authored word card and returns its accessible label. */
export const waitForFestivalWordCard = async (
  page: Page,
  wordId: ShadowWordId,
): Promise<string> => {
  const label = wordCardLabel(wordId);
  await expect
    .poll(() => openWordCardLabel(page), {
      timeout: STEP_TIMEOUT_MS,
      message: `the "${wordId}" word card never opened`,
    })
    .toBe(label);
  return label;
};

/**
 * Answers the open find-it check with the correct picture.
 *
 * The card records a `found` exposure (which is what enters the Word Garden)
 * and then closes, so waiting for the label to change is the same real signal
 * a skip produces; a card that stays open still fails loudly.
 */
export const findFestivalWordCard = async (
  page: Page,
  wordId: ShadowWordId,
): Promise<void> => {
  const label = await waitForFestivalWordCard(page, wordId);
  await page.getByTestId(`word-choice-${wordId}`).click();
  await expect
    .poll(() => openWordCardLabel(page), {
      timeout: STEP_TIMEOUT_MS,
      message: `the "${wordId}" word card never closed after its find-it check`,
    })
    .not.toBe(label);
};

/** Asserts the next word moment is the authored card, then skips it. */
export const skipFestivalWordMoment = async (
  page: Page,
  wordId: ShadowWordId,
): Promise<void> => {
  await waitForFestivalWordCard(page, wordId);
  expect(await skipOpenWordCard(page), `The open card was not "${wordId}".`).toBe(true);
};

/** Polls the platform star count for the festival. */
export const expectFestivalStars = async (page: Page, stars: number): Promise<void> => {
  await expect.poll(() => storedStars(page, GAME_ID), { timeout: STEP_TIMEOUT_MS }).toBe(stars);
};