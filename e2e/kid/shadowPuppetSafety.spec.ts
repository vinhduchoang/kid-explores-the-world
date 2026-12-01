import { expect, test } from '@playwright/test';

import { nappingTitle } from '../../src/platform/content/ui-strings';
import { getTargetRect, gotoHub, launchGame, waitForBridge } from '../fixtures';
import { seedStoryProfileAndReload, STEP_TIMEOUT_MS } from '../support/kidFlow';
import {
  completeFestivalStep,
  dragFestivalTarget,
  festivalState,
  openFestival,
  skipFestivalWordMoment,
  tapFestivalTarget,
  waitForFestival,
  waitForFestivalGuideLine,
  waitForFestivalStep,
  waitForFestivalWordCard,
} from '../support/kidShadowPuppet';
import { dragWithMouse } from '../support/pointerDrag';
import {
  dropRabbitOnWrongRail,
  playFestivalThroughRackViaBridge,
  playFestivalToRackStepViaBridge,
} from '../support/kidShadowPuppetScenarios';
import { returnHomeFromNapping } from '../support/navigation';

/**
 * Shadow Puppet Festival no-fail and failure lanes (step 14; CK-18, CK-19,
 * HR-9, HR-20).
 *
 * Each wrong action must be an authored, reversible beat: a wrong-rail drop
 * wobbles back with no state change, the puppet moment waits for a committed
 * placement, and a premature bell keeps the size stage active. The mount
 * failure lane reuses the existing failure-spec pattern.
 */

test.describe.configure({ timeout: 180_000 });

test('a wrong-rail drop leaves the story unchanged', async ({ page }) => {
  await openFestival(page);
  await playFestivalToRackStepViaBridge(page);

  const before = await getTargetRect(page, 'puppet-rabbit');
  await dropRabbitOnWrongRail(page);

  await waitForFestival(page, 'the wrong drop changed the story', (state) =>
    state.mission === 2 && state.placed.rabbit === undefined && state.detents.rabbit === undefined,
  );
  expect(await page.getByTestId('word-card').count()).toBe(0);
  await expect
    .poll(
      async () => {
        const returned = await getTargetRect(page, 'puppet-rabbit');
        return Math.hypot(returned.x - before.x, returned.y - before.y);
      },
      { timeout: STEP_TIMEOUT_MS, message: 'the puppet never wobbled back to its rack slot.' },
    )
    .toBeLessThan(2);
});

test('the puppet moment waits for the rack placement commit', async ({ page }) => {
  await openFestival(page);
  await playFestivalToRackStepViaBridge(page);

  // A drag that starts but never commits on the home rail is the deliberate
  // UX deviation: the full-screen card must not interrupt a drag mid-finger.
  await dropRabbitOnWrongRail(page);
  expect(await page.getByTestId('word-card').count()).toBe(0);

  await dragFestivalTarget(page, 'puppet-rabbit', 'rabbit-middle');
  await waitForFestivalWordCard(page, 'puppet');
  await skipFestivalWordMoment(page, 'puppet');
  await skipFestivalWordMoment(page, 'block');
});

test('a premature bell tap leaves the size stage unchanged', async ({ page }) => {
  await openFestival(page);
  await playFestivalThroughRackViaBridge(page);
  await waitForFestivalStep(page, 'm3-moon-size');

  const before = await festivalState(page);
  await tapFestivalTarget(page, 'bell');
  await waitForFestivalGuideLine(page, 'bellTooSoonMoon');

  const after = await festivalState(page);
  expect(after.mission).toBe(3);
  expect(after.beat).toBe('m3-detents');
  expect(after.detents).toEqual(before.detents);
  expect(after.placed).toEqual(before.placed);
  expect(after.activeStepIds).toContain('m3-moon-size');
  await expect(page.getByTestId('game-napping')).toHaveCount(0);
});

test('a matched puppet knocked off target reopens its size step before the bell', async ({ page }) => {
  await openFestival(page);
  await playFestivalThroughRackViaBridge(page); // detents: all middle
  await waitForFestivalStep(page, 'm3-moon-size');
  await completeFestivalStep(page, 'm3-moon-size'); // scene demo slides the moon near-lamp
  await waitForFestivalStep(page, 'm3-rabbit-size'); // the bird is still matched (middle)

  // Knock the matched moon off its target while the rabbit step waits. The
  // prompted rabbit is on the bottom rail and the bird is on the middle rail,
  // so the moon's near-lamp spot has no overlapping puppet to steal the grab.
  const moon = await getTargetRect(page, 'puppet-moon');
  await dragWithMouse(page, moon, await getTargetRect(page, 'moon-middle'), {
    framePacing: 'game-loop',
  });
  await waitForFestival(page, 'the moon never left its near-lamp target', (state) =>
    state.detents.moon === 'middle',
  );

  // Complete the rabbit step through the bridge unless its 12 s auto-advance
  // already moved it to the screen; either way the loop must re-check the moon
  // before the bell.
  if ((await festivalState(page)).activeStepIds.includes('m3-rabbit-size')) {
    await completeFestivalStep(page, 'm3-rabbit-size');
  }

  await waitForFestivalStep(page, 'm3-moon-size'); // old code opens m3-bell instead
  expect((await festivalState(page)).activeStepIds).not.toContain('m3-bell');

  await tapFestivalTarget(page, 'bell');
  await waitForFestivalGuideLine(page, 'bellTooSoonMoon');

  await completeFestivalStep(page, 'm3-moon-size');
  await waitForFestivalStep(page, 'm3-bell');
  await tapFestivalTarget(page, 'bell');
  await waitForFestival(page, 'the bell never started the show after the repair', (state) =>
    state.beat === 'show',
  );
});

test('a failed festival mount shows the napping screen with a working home route', async ({
  page,
}) => {
  await seedStoryProfileAndReload(page);
  await gotoHub(page);
  await waitForBridge(page);

  await page.evaluate(() => window.__sciencePups?.forceMountFailureOnce('shadow-puppet'));
  await launchGame(page, 'shadow-puppet');
  await expect(page.locator('.game-screen[data-game-id="shadow-puppet"]')).toHaveAttribute(
    'data-game-status',
    'napping',
  );
  await expect(page.getByTestId('game-napping')).toContainText(nappingTitle.display);

  await returnHomeFromNapping(page);
  await launchGame(page, 'volcano');
  await expect(page.locator('.game-screen[data-game-id="volcano"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});