import { expect, type Page } from '@playwright/test';

import { RESCUE_LINES, type RescueLineId } from '../../src/games/volcano-rescue/content/lines';
import type { RescueWordId } from '../../src/games/volcano-rescue/content/words';
import { SPRAY_HOLD_MS } from '../../src/games/volcano-rescue/scenes/bigFixVisuals';
import type { RescueTestSnapshot } from '../../src/games/volcano-rescue/testAdapter';
import { getWord } from '../../src/platform/content/lexicon';
import { getTargetRect, readGameState } from './bridge';
import { enterGame, openWordCardLabel, readGuideState, seedStoryProfileAndReload, STEP_TIMEOUT_MS, storedStars } from './kidFlow';
import { nextFrames } from './pollUntil';
import { mouseHold, mouseTap } from './kidInput';
import { gotoHub } from './navigation';
import { dragWithMouse } from './pointerDrag';

/**
 * Volcano Rescue flow readers and drivers (step 10; CK-2, CK-6, CK-8).
 * Specs wait on the bridge story state and DOM word cards, never sleeps.
 */

/** The game ID every helper in this module drives. */
const GAME_ID = 'volcano-rescue';

/** The game's published spray-hold minimum plus a release margin. */
const SPRAY_HOLD_WITH_MARGIN_MS = SPRAY_HOLD_MS + 150;

/** The walk ceiling: the reducer clamps frame deltas, so a loaded loop walks slower. */
const HOLD_TIMEOUT_MS = 90_000;

/** Reads the live rescue snapshot, failing loudly when it is not mounted. */
export const rescueState = (page: Page): Promise<RescueTestSnapshot> =>
  readGameState<RescueTestSnapshot>(page, GAME_ID, 'Volcano Rescue');

/** Polls the live story snapshot until one named condition holds. */
export const waitForRescue = async (
  page: Page,
  message: string,
  predicate: (state: RescueTestSnapshot) => boolean,
  timeoutMs: number = STEP_TIMEOUT_MS,
): Promise<void> => {
  await expect
    .poll(async () => predicate(await rescueState(page)), { timeout: timeoutMs, message })
    .toBe(true);
};

/** Waits until the mission flow opens one authored guide step. */
export const waitForRescueStep = (page: Page, stepId: string): Promise<void> =>
  waitForRescue(page, `the rescue step "${stepId}" never opened`, (state) =>
    state.activeStepIds.includes(stepId),
  );

/** Waits for one authored guide line, accepting its 6 s repeat variant. */
export const waitForRescueGuideLine = async (
  page: Page,
  lineId: RescueLineId,
): Promise<void> => {
  const line = RESCUE_LINES[lineId];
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

/** Seeds every story game, opens the clubhouse, and enters the rescue. */
export const openRescue = async (page: Page): Promise<void> => {
  await seedStoryProfileAndReload(page);
  await gotoHub(page);
  await enterGame(page, GAME_ID);
  await waitForRescue(page, 'the rescue never started playing', (state) =>
    state.status === 'playing',
  );
};

/** Taps one target at a fraction of its height; the guide bubble is interactive. */
export const tapRescueTarget = async (
  page: Page,
  targetId: string,
  heightRatio: number = 0.5,
): Promise<void> => {
  const rect = await getTargetRect(page, targetId);
  await mouseTap(page, rect, { x: rect.x + rect.width / 2, y: rect.y + rect.height * heightRatio });
};

/**
 * Taps a target until the story state commits the action; the first click after
 * a mount can be swallowed while Phaser's input and camera settle.
 */
export const tapRescueUntil = async (
  page: Page,
  targetId: string,
  message: string,
  predicate: (state: RescueTestSnapshot) => boolean,
  heightRatio: number = 0.5,
): Promise<void> => {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await tapRescueTarget(page, targetId, heightRatio);
    for (let poll = 0; poll < 6; poll += 1) {
      if (predicate(await rescueState(page))) return;
      await nextFrames(page, 2);
    }
  }
  throw new Error(message);
};

/** Drags one target onto another; the ratio picks a clear press point. */
export const dragRescueTarget = async (
  page: Page,
  fromTargetId: string,
  toTargetId: string,
  fromHeightRatio: number = 0.5,
): Promise<void> => {
  const from = await getTargetRect(page, fromTargetId);
  await dragWithMouse(page, from, await getTargetRect(page, toTargetId), {
    framePacing: 'game-loop',
    startPoint: { x: from.x + from.width / 2, y: from.y + from.height * fromHeightRatio },
  });
};

/** Holds one movement pad until the state commits; the release always runs. */
export const holdRescuePad = async (
  page: Page,
  padId: 'pad-left' | 'pad-right',
  message: string,
  predicate: (state: RescueTestSnapshot) => boolean,
): Promise<void> => {
  const pad = await getTargetRect(page, padId);
  // At 4:3 the guide bubble covers the pad's centre, so press its top band.
  const press = { x: pad.x + pad.width / 2, y: pad.y + pad.height * 0.15 };

  await page.mouse.move(press.x, press.y);
  await page.mouse.down();
  try {
    await waitForRescue(page, message, predicate, HOLD_TIMEOUT_MS);
  } finally {
    await page.mouse.up();
  }
};

/** Holds the spray control for one round and waits for the committed round. */
export const sprayRescueRound = async (page: Page, expectedRound: number): Promise<void> => {
  await mouseHold(page, await getTargetRect(page, 'context-button'), SPRAY_HOLD_WITH_MARGIN_MS);
  await waitForRescue(page, `spray round ${expectedRound} never completed`, (state) =>
    state.roundsDone === expectedRound,
  );
};

/** Taps the hand pump a fixed number of times; the machine owns the refill. */
export const tapRescuePump = async (page: Page, taps: number): Promise<void> => {
  const pump = await getTargetRect(page, 'pump');
  for (let tap = 0; tap < taps; tap += 1) {
    await mouseTap(page, pump);
  }
};

/** The card's accessible label: the shared lexicon's bilingual word pair. */
const wordCardLabel = (wordId: RescueWordId): string => {
  const word = getWord(wordId);
  if (word === undefined) {
    throw new Error(`The shared lexicon has no "${wordId}" card.`);
  }
  return `${word.display}. ${word.mother}`;
};

/** Waits for one authored word card and returns its accessible label. */
export const waitForRescueWordCard = async (
  page: Page,
  wordId: RescueWordId,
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

/** Answers the open find-it check with the correct picture and waits to close. */
export const findRescueWordCard = async (page: Page, wordId: RescueWordId): Promise<void> => {
  const label = await waitForRescueWordCard(page, wordId);
  await page.getByTestId(`word-choice-${wordId}`).click();
  await expect
    .poll(() => openWordCardLabel(page), {
      timeout: STEP_TIMEOUT_MS,
      message: `the "${wordId}" word card never closed after its find-it check`,
    })
    .not.toBe(label);
};

/** Polls the platform star count for the rescue. */
export const expectRescueStars = async (page: Page, stars: number): Promise<void> => {
  await expect.poll(() => storedStars(page, GAME_ID), { timeout: STEP_TIMEOUT_MS }).toBe(stars);
};