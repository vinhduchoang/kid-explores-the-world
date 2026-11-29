import { expect, test, type Page } from '@playwright/test';

import { COOL_STEPS, PRESSURE_STEP } from '../../src/games/volcano/content/steps';
import { meetsTouchTarget } from '../../src/platform/content/touchTarget';
import { getTargetRect } from '../fixtures';
import { readGuideState, STEP_TIMEOUT_MS, storedStars } from '../support/kidFlow';
import { mouseHold } from '../support/kidInput';
import { dragWithMouse } from '../support/pointerDrag';
import {
  completePressureStage,
  completeVolcanoStep,
  openVolcanoLab,
  volcanoState,
  waitForVolcanoStep,
} from '../support/kidVolcano';

/**
 * Volcano Lab end to end (step 24; CK-19, CK-22).
 *
 * Stage assertions read the bridge snapshot the scene publishes, so they never
 * depend on animation timing. The pressure hold and the water drags go through
 * real canvas input at the exact rects the guide points at; the eruption has no
 * input of its own and must follow full pressure automatically.
 */

test.describe.configure({ timeout: 120_000 });

/** A hold long enough to fill the 2.4 s gauge with margin. */
const PRESSURE_HOLD_MS = 2_800;

/** Marks the transient cheer element when it first appears. */
const observeFirstCheer = async (page: Page): Promise<void> => {
  await page.evaluate(() => {
    const cheerSelector = '[data-testid="guide-cheer"]';
    const markCheer = (): void => {
      if (document.querySelector(cheerSelector) !== null) {
        document.documentElement.dataset.kidCheerSeen = 'true';
      }
    };
    markCheer();
    new MutationObserver(markCheer).observe(document.body, { childList: true, subtree: true });
  });
};

test('pressure: holding the pump fills the tube and awards the pressure star', async ({
  page,
}) => {
  await openVolcanoLab(page);
  await waitForVolcanoStep(page, PRESSURE_STEP.id);

  const pump = await getTargetRect(page, 'pump');
  expect(
    meetsTouchTarget(pump),
    `The pump is ${pump.width}x${pump.height} CSS px.`,
  ).toBe(true);

  await mouseHold(page, pump, PRESSURE_HOLD_MS);
  await expect
    .poll(async () => (await volcanoState(page)).pressure, { timeout: 5_000 })
    .toBe(100);

  const state = await volcanoState(page);
  expect(state.stage).toBe('eruption');
  expect(state.starred.pressure).toBe(true);
});

test('eruption: full pressure erupts automatically and awards the star', async ({ page }) => {
  await openVolcanoLab(page);
  await completePressureStage(page);

  // The pressure lines and word cards come first; skipping them is what lets
  // the automatic eruption play. There is no eruption control to press.
  await waitForVolcanoStep(page, 'cool-water-1');

  const state = await volcanoState(page);
  expect(state.stage).toBe('cool');
  expect(state.starred.eruption).toBe(true);
  expect(state.canErupt).toBe(false);
  expect((await readGuideState(page)).cheered).toBe(true);
});

test('cool-down: three water drags cool the lava, sprout the flower, and award the star', async ({
  page,
}) => {
  await openVolcanoLab(page);
  await completePressureStage(page);
  await waitForVolcanoStep(page, 'cool-water-1');

  for (const [index, step] of COOL_STEPS.entries()) {
    await waitForVolcanoStep(page, step.id);
    await dragWithMouse(
      page,
      await getTargetRect(page, step.targetId),
      await getTargetRect(page, 'lava'),
    );
    await expect
      .poll(async () => (await volcanoState(page)).waterDrops, { timeout: 5_000 })
      .toBe(index + 1);
  }

  const state = await volcanoState(page);
  expect(state.stage).toBe('complete');
  expect(state.hasFlower).toBe(true);
  expect(state.starred.cool).toBe(true);
});

test('three stars persist while a replay resets the play', async ({ page }) => {
  await openVolcanoLab(page);
  await completePressureStage(page);
  await waitForVolcanoStep(page, 'cool-water-1');
  for (const step of COOL_STEPS) {
    await completeVolcanoStep(page, step.id);
  }
  await completeVolcanoStep(page, 'celebrate');

  await expect.poll(async () => storedStars(page, 'volcano'), { timeout: 5_000 }).toBe(3);

  await completeVolcanoStep(page, 'replay');
  await expect
    .poll(async () => (await volcanoState(page)).stage, { timeout: 5_000 })
    .toBe('pressure');

  const reset = await volcanoState(page);
  expect(reset.pressure).toBe(0);
  expect(reset.waterDrops).toBe(0);
  expect(reset.starred).toEqual({ pressure: false, eruption: false, cool: false });
  expect(await storedStars(page, 'volcano')).toBe(3);
});

test('idling on the critical pressure step demonstrates a hold and never auto-erupts', async ({
  page,
}) => {
  await openVolcanoLab(page);
  await waitForVolcanoStep(page, PRESSURE_STEP.id);

  await expect
    .poll(
      async () => (await page.getByTestId('guide-ghost').getAttribute('class')) ?? '',
      { timeout: STEP_TIMEOUT_MS },
    )
    .toContain('guide-ghost--hold');

  const state = await volcanoState(page);
  expect(state.stage).toBe('pressure');
  expect(state.pressure).toBe(0);
  expect(state.activeStepIds).toContain(PRESSURE_STEP.id);
  await expect(page.getByTestId('game-napping')).toHaveCount(0);
});

test('idling on a non-critical water step auto-advances with a cheer and no failure', async ({
  page,
}) => {
  await openVolcanoLab(page);
  await completePressureStage(page);
  await waitForVolcanoStep(page, 'cool-water-1');
  await observeFirstCheer(page);

  // The cheer is transient by design: the next prompt resets the overlay, so
  // observe the DOM as it appears instead of sampling after the fact.
  await expect
    .poll(async () => (await volcanoState(page)).waterDrops, { timeout: 25_000 })
    .toBe(1);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.kidCheerSeen === 'true'), {
      timeout: STEP_TIMEOUT_MS,
    })
    .toBe(true);
  await expect
    .poll(async () => (await volcanoState(page)).activeStepIds, { timeout: STEP_TIMEOUT_MS })
    .toContain('cool-water-2');

  await expect(page.getByTestId('game-napping')).toHaveCount(0);
  await expect(page.locator('.game-screen[data-game-id="volcano"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});