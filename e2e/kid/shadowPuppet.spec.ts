import { expect, test } from '@playwright/test';

import { gotoHub, launchGame, tapSplashToHub, waitForBridge } from '../fixtures';
import {
  enterGame,
  LAUNCH_GAME_IDS,
  seedStoryProfileAndReload,
  STEP_TIMEOUT_MS,
  STORY_GAME_IDS,
} from '../support/kidFlow';
import {
  completeFestivalStep,
  festivalState,
  openFestival,
  tapFestivalTarget,
  waitForFestival,
  waitForFestivalStep,
  waitForFestivalWordCard,
} from '../support/kidShadowPuppet';
import { readFestivalSave } from '../support/kidShadowPuppetEvidence';
import {
  playFestivalMissionOneViaBridge,
  playFestivalToRackStepViaBridge,
  settleFestivalCelebrationAndReplay,
  solveFestivalFirstMission,
  solveFestivalSecondMission,
  solveFestivalSizeStage,
} from '../support/kidShadowPuppetScenarios';
import { expectRectsMeetTouchTarget, hubStationRects } from '../support/kidTouchTargets';
import { returnHome, stationIds } from '../support/navigation';

/**
 * Shadow Puppet Festival story lane (step 14; CK-18, HR-1, HR-5, HR-18, HR-20).
 *
 * Every assertion reads the bridge's story snapshot, the guide overlay state,
 * or a real DOM word card. Canvas interactions go through the shared drag and
 * tap owners at the exact viewport rects the guide points at, so no spec waits
 * on a guessed duration and no canvas coordinate is hardcoded. The no-fail and
 * accessibility lanes live in their own scenario specs.
 */

test.describe.configure({ timeout: 180_000 });

test('the festival opens from the four-game even-row fallback', async ({ page }) => {
  // Post-v1: the festival is in the story seed, never in the v1 launch pair.
  expect([...STORY_GAME_IDS] as string[]).toContain('shadow-puppet');
  expect([...LAUNCH_GAME_IDS] as string[]).not.toContain('shadow-puppet');

  await seedStoryProfileAndReload(page);
  await gotoHub(page);
  await waitForBridge(page);

  const hub = page.getByTestId('hub-screen');
  await expect(hub).toHaveAttribute(
    'data-hub-stations',
    'shadow-puppet teach-cog volcano volcano-rescue',
  );
  // Four enabled games (Cog twice, Pip twice) is the more-than-three case the
  // hub resolves to its designed even station row, so no station overlaps.
  await expect(hub).toHaveAttribute('data-hub-station-hosts', 'cog cog pip pip');

  const rects = await hubStationRects(page, await stationIds(page));
  expect(new Set(rects.map((station) => Math.round(station.rect.y))).size).toBe(1);
  await expectRectsMeetTouchTarget(rects, 'story hub stations');

  await launchGame(page, 'shadow-puppet');
  await expect(page.locator('.game-screen[data-game-id="shadow-puppet"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
  await returnHome(page);
  await expect(page.getByTestId('hub-screen')).toBeVisible();
});

test('three missions complete through every authored word moment', async ({ page }) => {
  await openFestival(page);
  expect((await festivalState(page)).recapPicturesVisible).toBe(false);
  await solveFestivalFirstMission(page);
  await solveFestivalSecondMission(page);
  await solveFestivalSizeStage(page);
  await settleFestivalCelebrationAndReplay(page);
});

test('the resume recap returns the saved mission with its stamps', async ({ page }) => {
  await openFestival(page);
  await playFestivalMissionOneViaBridge(page);
  await waitForFestivalStep(page, 'm2-rabbit');

  await expect
    .poll(() => readFestivalSave(page), { timeout: STEP_TIMEOUT_MS })
    .toMatchObject({ mission: 2, placed: { moon: 'top' }, missionsDone: [1] });
  await returnHome(page);

  await enterGame(page, 'shadow-puppet');
  await waitForFestival(page, 'the resume recap never opened', (state) =>
    state.activeStepIds.includes('recap'),
  );
  expect((await festivalState(page)).recapPicturesVisible).toBe(true);
  await tapFestivalTarget(page, 'recap-continue');

  await waitForFestival(page, 'the saved run was not restored', (state) =>
    state.mission === 2 &&
    state.beat === 'm2-rack' &&
    state.placed.moon === 'top' &&
    state.detents.moon === 'middle' &&
    state.stamps.includes(1),
  );
  expect((await festivalState(page)).recapPicturesVisible).toBe(false);
  await waitForFestivalStep(page, 'm2-rabbit');
});

test('a quit after the rack exit reopens the puppet moment on resume', async ({ page }) => {
  await openFestival(page);
  await playFestivalToRackStepViaBridge(page);

  // The rack exit opens the puppet card before the placement commits, so this
  // quit lands between the exit and the next save (the Phase 2 review window).
  await completeFestivalStep(page, 'm2-rabbit');
  await waitForFestivalWordCard(page, 'puppet');
  const windowSave = await readFestivalSave(page);
  expect(windowSave?.placed).not.toHaveProperty('rabbit');

  await page.reload();
  await waitForBridge(page);
  await expect
    .poll(() => readFestivalSave(page), { timeout: STEP_TIMEOUT_MS })
    .toMatchObject({ mission: 2, placed: { moon: 'top' } });

  await tapSplashToHub(page);
  await enterGame(page, 'shadow-puppet');
  await waitForFestival(page, 'the resume recap never opened', (state) =>
    state.activeStepIds.includes('recap'),
  );
  await tapFestivalTarget(page, 'recap-continue');
  await waitForFestivalStep(page, 'm2-rabbit');

  // The saved run placed no rack puppet, so the machine re-derives the puppet
  // moment as unspoken and the card opens again at the next rack exit.
  await completeFestivalStep(page, 'm2-rabbit');
  await waitForFestivalWordCard(page, 'puppet');
});