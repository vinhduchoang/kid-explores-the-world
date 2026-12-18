import { expect, test } from '@playwright/test';

import { readGuideState, STEP_TIMEOUT_MS } from '../support/kidFlow';
import {
  captureRescueRegion,
  expectRescueRegionUnchanged,
  RESCUE_SAFE_VIEW_REGION,
} from '../support/kidVolcanoRescueEvidence';
import { openRescue, rescueState, waitForRescueStep } from '../support/kidVolcanoRescue';
import { playRescueToLavaFront } from '../support/kidVolcanoRescueScenarios';

/**
 * Volcano Rescue safety lane (step 10; CK-40, BR-RESCUE-15).
 *
 * This lane owns the fixed-safe-line half of the no-fail contract: the lava's
 * leading edge sits at the safe line, and a long idle at the lava front must
 * not advance it toward the village or fail the run. The wrong-part
 * no-dead-end lane and the 96 px audit live in the suites their inventory rows
 * name (`volcanoRescue.spec.ts` and `volcanoRescueUsability.spec.ts`); the
 * content audit owns the "no injury" wording half.
 */

test.describe.configure({ timeout: 240_000 });

test('the lava waits at the fixed safe line while the child idles', async ({ page }) => {
  await openRescue(page);
  await playRescueToLavaFront(page);
  await waitForRescueStep(page, 'ch3-aim');

  // The village-side band left of the safe line can only change if the flow
  // advances past its clamp.
  const safeView = await captureRescueRegion(page, RESCUE_SAFE_VIEW_REGION);

  // The guide's own 6 s escalation pulse is the idle clock: the child idles
  // while the authored prompt escalates, with no guessed sleep.
  await expect
    .poll(async () => (await readGuideState(page)).pulsing, {
      timeout: STEP_TIMEOUT_MS,
      message: 'the aim prompt never escalated while the child idled',
    })
    .toBe(true);

  await expectRescueRegionUnchanged(
    page,
    RESCUE_SAFE_VIEW_REGION,
    safeView,
    'the lava advanced past the fixed safe line while the child idled.',
  );

  const state = await rescueState(page);
  expect(state.beat).toBe('ch3-arrival');
  expect(state.activeStepIds).toContain('ch3-aim');
  await expect(page.getByTestId('game-napping')).toHaveCount(0);
});