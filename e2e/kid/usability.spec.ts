import { expect, test } from '@playwright/test';

import { TEACH_LINES } from '../../src/games/teach-cog/content/lines';
import { TEACH_TOYS } from '../../src/games/teach-cog/content/steps';
import {
  DEFAULT_PIN,
  VIEWPORT_16X9,
  VIEWPORT_4X3,
  getTargetRect,
  launchGame,
  setViewport,
  setupPin,
  tapSplashToHub,
  unlockParentArea,
  waitForBridge,
} from '../fixtures';
import {
  enterGame,
  LAUNCH_GAME_IDS,
  readGuideState,
  seedLaunchProfileAndReload,
  waitForGuideLine,
} from '../support/kidFlow';
import { enableTouchEmulation, touchDrag } from '../support/kidInput';
import { dragWithMouse } from '../support/pointerDrag';
import { nextFrames } from '../support/pollUntil';
import { returnHome, stationIds } from '../support/navigation';
import { dragTeachToy, teachState } from '../support/kidTeachCog';
import {
  bridgeTargetRects,
  expectDomControlsMeetTouchTarget,
  expectNoTextEntry,
  expectRectsMeetTouchTarget,
  hubStationRects,
} from '../support/kidTouchTargets';
import {
  openClubhouse,
  TEACH_CONTROLS,
  VOLCANO_CONTROLS,
  expectTargetInsideCanvas,
  gameCanvasBox,
} from '../support/kidUsability';
import { volcanoState, waitForVolcanoStep } from '../support/kidVolcano';

/**
 * Child-safe usability end to end (step 24; CK-20, CK-21).
 *
 * Every project runs the same spec at its configured viewport, so the 16:9 and
 * 4:3 lanes each audit their own layout. DOM controls are measured from real
 * boxes; canvas controls are measured from the bridge rects that already
 * include the FIT scale. The touch lane uses native Chromium touch dispatch.
 */

test.describe.configure({ timeout: 120_000 });

test('every visible control meets the minimum touch target on splash, hub, tabs, and games', async ({
  page,
}) => {
  await seedLaunchProfileAndReload(page);

  await expect(page.getByTestId('splash-screen')).toBeVisible();
  await expectDomControlsMeetTouchTarget(page, 'splash');
  await expectNoTextEntry(page, 'splash');

  await tapSplashToHub(page);
  await waitForBridge(page);
  await expectDomControlsMeetTouchTarget(page, 'hub');
  await expectNoTextEntry(page, 'hub');
  const stations = await stationIds(page);
  await expectRectsMeetTouchTarget(await hubStationRects(page, stations), 'hub stations');

  await setupPin(page);
  await unlockParentArea(page, DEFAULT_PIN);
  for (const tab of ['games', 'language', 'audio', 'progress', 'about']) {
    await page.getByTestId(`parent-tab-${tab}`).click();
    await expect(page.getByTestId(`parent-panel-${tab}`)).toBeVisible();
    await expectDomControlsMeetTouchTarget(page, `parent ${tab}`);
  }
  await page.getByTestId('parent-area-close').click();
  await expect(page.getByTestId('hub-screen')).toBeVisible();

  for (const gameId of LAUNCH_GAME_IDS) {
    await launchGame(page, gameId);
    if (gameId === 'volcano') {
      await waitForVolcanoStep(page, 'heat-stone-1');
    } else {
      await waitForGuideLine(page, TEACH_LINES['teach-red'].display);
    }
    await expectDomControlsMeetTouchTarget(page, `${gameId} screen`);
    await expectNoTextEntry(page, `${gameId} screen`);

    const controls = gameId === 'volcano' ? VOLCANO_CONTROLS : TEACH_CONTROLS;
    await expectRectsMeetTouchTarget(
      await bridgeTargetRects(page, controls),
      `${gameId} canvas targets`,
    );

    await returnHome(page);
  }
});

test('touch emulation and the mouse each complete a Volcano stone drag', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Touch dispatch uses the Chromium DevTools protocol.');
  await seedLaunchProfileAndReload(page);

  // Phaser detects touch support once at boot, so the touch lane reloads with
  // emulation already active; detaching would clear the emulation again.
  const touchSession = await enableTouchEmulation(page);
  try {
    await page.reload();
    await waitForBridge(page);
    await openClubhouse(page);

    await enterGame(page, 'volcano');
    await waitForVolcanoStep(page, 'heat-stone-1');
    await dragWithMouse(page, await getTargetRect(page, 'stone-1'), await getTargetRect(page, 'magma'));
    await expect.poll(async () => (await volcanoState(page)).stones, { timeout: 5_000 }).toBe(1);

    // A fresh mount resets the stone, so the touch drag proves the same step.
    await returnHome(page);
    await launchGame(page, 'volcano');
    await waitForVolcanoStep(page, 'heat-stone-1');
    // The drag dispatches through the caller-owned session, so emulation stays
    // on for the whole touch lane instead of being switched off by the helper.
    await touchDrag(
      page,
      await getTargetRect(page, 'stone-1'),
      await getTargetRect(page, 'magma'),
      touchSession,
    );
    await expect.poll(async () => (await volcanoState(page)).stones, { timeout: 5_000 }).toBe(1);
  } finally {
    await touchSession.detach();
  }
});

test('the Phaser surface fits with letterboxing and survives a resize', async ({ page }) => {
  await seedLaunchProfileAndReload(page);
  await openClubhouse(page);
  await enterGame(page, 'volcano');
  await waitForVolcanoStep(page, 'heat-stone-1');

  await setViewport(page, VIEWPORT_4X3);
  await nextFrames(page, 2);
  const narrow = await gameCanvasBox(page);
  expect(narrow.width / narrow.height).toBeCloseTo(16 / 9, 1);
  expect(narrow.height).toBeLessThan(VIEWPORT_4X3.height);
  await expectTargetInsideCanvas(page, 'stone-1', narrow);

  await setViewport(page, VIEWPORT_16X9);
  await nextFrames(page, 2);
  const wide = await gameCanvasBox(page);
  expect(wide.width / wide.height).toBeCloseTo(16 / 9, 1);
  expect(wide.height).toBeCloseTo(VIEWPORT_16X9.height, 0);
  await expectTargetInsideCanvas(page, 'stone-1', wide);
  await expect(page.locator('.game-screen[data-game-id="volcano"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});

test('opening steps use narration and a visual target, with no text entry', async ({ page }) => {
  await seedLaunchProfileAndReload(page);
  await expect(page.getByTestId('splash-screen')).toBeVisible();
  await expectNoTextEntry(page, 'splash');
  await openClubhouse(page);

  await launchGame(page, 'volcano');
  await waitForVolcanoStep(page, 'heat-stone-1');
  const volcanoLine = (await readGuideState(page)).line;
  expect(volcanoLine?.display.trim().length ?? 0).toBeGreaterThan(0);
  expect(volcanoLine?.mother.trim().length ?? 0).toBeGreaterThan(0);
  await expectRectsMeetTouchTarget(
    await bridgeTargetRects(page, ['stone-1']),
    'volcano opening target',
  );
  await dragWithMouse(page, await getTargetRect(page, 'stone-1'), await getTargetRect(page, 'magma'));
  await expect.poll(async () => (await volcanoState(page)).stones, { timeout: 5_000 }).toBe(1);
  await returnHome(page);

  await launchGame(page, 'teach-cog');
  await waitForGuideLine(page, TEACH_LINES['teach-red'].display);
  const teachLine = (await readGuideState(page)).line;
  expect(teachLine?.display.trim().length ?? 0).toBeGreaterThan(0);
  expect(teachLine?.mother.trim().length ?? 0).toBeGreaterThan(0);
  await expectRectsMeetTouchTarget(
    await bridgeTargetRects(page, [TEACH_TOYS[0].id]),
    'teach cog opening target',
  );
  await dragTeachToy(page, TEACH_TOYS[0].id, 'bin-red');
  await expect
    .poll(async () => (await teachState(page)).exampleCount, { timeout: 10_000 })
    .toBe(1);
});