import { expect, test, type Page } from '@playwright/test';

import { TEACH_LINES } from '../../src/games/teach-cog/content/lines';
import { TEACH_TOYS } from '../../src/games/teach-cog/content/steps';
import type { TeachTestState } from '../../src/games/teach-cog/scenes/testAccess';
import {
  completeStep,
  getTargetRect,
  gotoHub,
  seedProfileAndReload,
  stubSpeech,
} from '../fixtures';
import { pointInRect } from '../support/pointerGeometry';
import {
  enterGame,
  openSeededGame,
  readGuideState,
  skipNextWordCard,
  STEP_TIMEOUT_MS,
  waitForGuideLine,
} from '../support/kidFlow';
import {
  completeTeachCorrection,
  completeTeachToy,
  dragTeachCorrection,
  dragTeachToy,
  tapReplayStar,
  teachState,
  waitForTeachPhase,
} from '../support/kidTeachCog';

/**
 * Teach Cog end to end (step 24; CK-19, CK-23).
 *
 * The lesson script fixes four teach toys, a red-triangle probe, and Cog's
 * last-example fallback, so the wrong guess and the corrected answer are both
 * deterministic. Example and phase assertions read the bridge snapshot; the
 * teach, correction, and replay controls are driven through real canvas input
 * or the bridge's controlled completion.
 */

test.describe.configure({ timeout: 90_000 });

/** The bin target ID for one toy's authored home. */
const binTargetOf = (toy: (typeof TEACH_TOYS)[number]): string =>
  toy.bin === 'A' ? 'bin-red' : 'bin-blue';

/** Opens a fresh Teach Cog lesson from the clubhouse. */
const openTeachCog = async (page: Page): Promise<void> => {
  await openSeededGame(page, 'teach-cog');
  await waitForTeachPhase(page, 'teach');
};

/** Teaches all four toys through the bridge, skipping each word moment. */
const teachAllToys = async (page: Page): Promise<void> => {
  for (const toy of TEACH_TOYS) {
    await completeTeachToy(page, toy.id);
    await skipNextWordCard(page);
  }
};

/** Runs one full bridge-driven lesson and returns the guess it reached. */
const playBridgeRun = async (page: Page): Promise<TeachTestState> => {
  await teachAllToys(page);
  await waitForTeachPhase(page, 'guess');
  const guess = await teachState(page);

  await skipNextWordCard(page); // the `learn` moment before the correction
  await waitForTeachPhase(page, 'correct');
  await completeTeachCorrection(page);
  await expect
    .poll(async () => (await teachState(page)).completed, { timeout: STEP_TIMEOUT_MS })
    .toBe(true);
  return guess;
};

test('teach: dragging four toys into two bins records four examples', async ({ page }) => {
  await openTeachCog(page);
  await waitForGuideLine(page, TEACH_LINES['teach-red'].display);

  for (const [index, toy] of TEACH_TOYS.entries()) {
    await dragTeachToy(page, toy.id, binTargetOf(toy));
    await expect
      .poll(async () => (await teachState(page)).exampleCount, { timeout: 10_000 })
      .toBe(index + 1);
    await skipNextWordCard(page);
  }

  const state = await teachState(page);
  expect(state.examples.map((example) => example.bin)).toEqual(
    TEACH_TOYS.map((toy) => toy.bin),
  );
  expect(state.wordsShown).toEqual(expect.arrayContaining(['toy', 'shape', 'color', 'sort']));
  await waitForTeachPhase(page, 'guess');
});

test('teach: an off-centre toy grab still records the example', async ({ page }) => {
  await openTeachCog(page);
  await waitForGuideLine(page, TEACH_LINES['teach-red'].display);

  const toy = TEACH_TOYS[0];
  const rect = await getTargetRect(page, toy.id);
  await dragTeachToy(page, toy.id, binTargetOf(toy), {
    startPoint: pointInRect(rect, 0.8, 0.5),
  });

  await expect
    .poll(async () => (await teachState(page)).exampleCount, { timeout: 10_000 })
    .toBe(1);
});

test('guess: the designed wrong prediction is deterministic across two plays', async ({
  page,
}) => {
  await openTeachCog(page);

  const first = await playBridgeRun(page);
  expect(first.predictionBin).toBe('B');
  expect(first.correctBin).toBe('A');
  expect(first.designedWrong).toBe(true);

  await completeStep(page, 'replay');
  await waitForTeachPhase(page, 'teach');
  await expect.poll(async () => (await teachState(page)).exampleCount).toBe(0);

  const second = await playBridgeRun(page);
  expect(second.predictionBin).toBe(first.predictionBin);
  expect(second.correctBin).toBe(first.correctBin);
  expect(second.designedWrong).toBe(true);
});

test('correction: one more drag teaches Cog, celebrates, and completes the game', async ({
  page,
}) => {
  await openTeachCog(page);
  await teachAllToys(page);
  await waitForTeachPhase(page, 'guess');
  await expect
    .poll(async () => (await teachState(page)).designedWrong, { timeout: STEP_TIMEOUT_MS })
    .toBe(true);

  await skipNextWordCard(page); // the `learn` moment before the correction
  await waitForTeachPhase(page, 'correct');
  await dragTeachCorrection(page);

  await expect
    .poll(async () => (await teachState(page)).completed, { timeout: STEP_TIMEOUT_MS })
    .toBe(true);
  const state = await teachState(page);
  expect(state.phase).toBe('celebration');
  expect(state.predictionBin).toBe('A');
  expect(state.designedWrong).toBe(false);
  expect(state.wordsShown).toContain('robot');
  await expect
    .poll(async () => (await readGuideState(page)).cheered, { timeout: 5_000 })
    .toBe(true);

  // The completed lesson offers its replay star, and tapping it starts again.
  await skipNextWordCard(page); // the `robot` moment
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const rect = window.__sciencePups?.getTargetRect('replay') ?? null;
          return rect !== null && rect.width > 0;
        }),
      { timeout: STEP_TIMEOUT_MS },
    )
    .toBe(true);
  const replay = await getTargetRect(page, 'replay');
  await tapReplayStar(page, pointInRect(replay, 0.8, 0.5));
  expect((await teachState(page)).phase).toBe('teach');
  expect((await teachState(page)).exampleCount).toBe(0);
});

test('Teach Cog stays playable when Volcano Lab is disabled', async ({ page }) => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { enabledGameIds: ['teach-cog'] });
  await gotoHub(page);

  await expect(page.getByTestId('hub-screen')).toHaveAttribute(
    'data-hub-stations',
    'teach-cog',
  );
  await enterGame(page, 'teach-cog');
  await waitForGuideLine(page, TEACH_LINES['teach-red'].display);

  await dragTeachToy(page, TEACH_TOYS[0].id, binTargetOf(TEACH_TOYS[0]));
  await expect
    .poll(async () => (await teachState(page)).exampleCount, { timeout: 10_000 })
    .toBe(1);
});