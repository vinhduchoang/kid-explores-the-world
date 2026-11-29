import { expect, test } from '@playwright/test';

import { COOL_STEPS, HEAT_STEPS } from '../../src/games/volcano/content/steps';
import { meetsTouchTarget } from '../../src/platform/content/touchTarget';
import { getTargetRect } from '../fixtures';
import { readGuideState, STEP_TIMEOUT_MS, storedStars } from '../support/kidFlow';
import { mouseTap } from '../support/kidInput';
import { dragWithMouse } from '../support/pointerDrag';
import {
  completeHeatStage,
  completeVolcanoStep,
  openVolcanoLab,
  volcanoState,
  waitForVolcanoStep,
} from '../support/kidVolcano';

/**
 * Volcano Lab end to end (step 24; CK-19, CK-22).
 *
 * Stage assertions read the bridge snapshot the scene publishes, so they never
 * depend on animation timing. Drags and the eruption tap go through real canvas
 * input at the exact rects the guide points at.
 */

test.describe.configure({ timeout: 90_000 });

test('heat: three stone drags brighten the magma and unlock the eruption control', async ({
  page,
}) => {
  await openVolcanoLab(page);

  for (const [index, step] of HEAT_STEPS.entries()) {
    await waitForVolcanoStep(page, step.id);
    await dragWithMouse(page, await getTargetRect(page, step.targetId), await getTargetRect(page, 'magma'));
    await expect
      .poll(async () => (await volcanoState(page)).stones, { timeout: 5_000 })
      .toBe(index + 1);
  }

  const state = await volcanoState(page);
  expect(state.stage).toBe('eruption');
  expect(state.canErupt).toBe(true);
  expect(state.starred.heat).toBe(true);

  // The guide offers the eruption prompt after the heat word moments.
  await waitForVolcanoStep(page, 'eruption');
  const eruptButton = await getTargetRect(page, 'erupt-button');
  expect(
    meetsTouchTarget(eruptButton),
    `The eruption control is ${eruptButton.width}x${eruptButton.height} CSS px.`,
  ).toBe(true);
});

test('eruption: pressing the pulsing control plays the effects and awards the star', async ({
  page,
}) => {
  await openVolcanoLab(page);
  await completeHeatStage(page);
  await waitForVolcanoStep(page, 'eruption');

  await mouseTap(page, await getTargetRect(page, 'erupt-button'));
  await expect
    .poll(async () => (await volcanoState(page)).stage, { timeout: 10_000 })
    .toBe('cool');

  expect((await volcanoState(page)).starred.eruption).toBe(true);
  await expect
    .poll(async () => (await readGuideState(page)).cheered, { timeout: 10_000 })
    .toBe(true);
});

test('cool-down: three water drags cool the lava, sprout the flower, and award the star', async ({
  page,
}) => {
  await openVolcanoLab(page);
  await completeHeatStage(page);
  await waitForVolcanoStep(page, 'eruption');
  await completeVolcanoStep(page, 'eruption');

  for (const [index, step] of COOL_STEPS.entries()) {
    await waitForVolcanoStep(page, step.id);
    await dragWithMouse(page, await getTargetRect(page, step.targetId), await getTargetRect(page, 'lava'));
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
  await completeHeatStage(page);
  await waitForVolcanoStep(page, 'eruption');
  await completeVolcanoStep(page, 'eruption');
  for (const step of COOL_STEPS) {
    await completeVolcanoStep(page, step.id);
  }
  await completeVolcanoStep(page, 'celebrate');

  await expect.poll(async () => storedStars(page, 'volcano'), { timeout: 5_000 }).toBe(3);

  await completeVolcanoStep(page, 'replay');
  await expect
    .poll(async () => (await volcanoState(page)).stage, { timeout: 5_000 })
    .toBe('heat');

  const reset = await volcanoState(page);
  expect(reset.stones).toBe(0);
  expect(reset.waterDrops).toBe(0);
  expect(reset.starred).toEqual({ heat: false, eruption: false, cool: false });
  expect(await storedStars(page, 'volcano')).toBe(3);
});

test('idling on a non-critical heat step auto-advances with a cheer and no failure', async ({
  page,
}) => {
  await openVolcanoLab(page);
  await waitForVolcanoStep(page, 'heat-stone-1');

  // The cheer is transient by design: the next prompt resets the overlay, so
  // observe the DOM as it appears instead of sampling after the fact.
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

  await expect
    .poll(async () => (await volcanoState(page)).stones, { timeout: 25_000 })
    .toBe(1);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.kidCheerSeen === 'true'), {
      timeout: STEP_TIMEOUT_MS,
    })
    .toBe(true);

  await expect
    .poll(async () => (await volcanoState(page)).activeStepIds, { timeout: STEP_TIMEOUT_MS })
    .toContain('heat-stone-2');
  await expect(page.getByTestId('game-napping')).toHaveCount(0);
  await expect(page.locator('.game-screen[data-game-id="volcano"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});