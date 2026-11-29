import { expect, test } from '@playwright/test';

import {
  blockAsset,
  gotoHub,
  launchGame,
  seedProfileAndReload,
  stubSpeech,
  waitForBridge,
} from '../fixtures';
import {
  LAUNCH_GAME_IDS,
  skipNextWordCard,
  skipOpenWordCard,
  STEP_TIMEOUT_MS,
} from '../support/kidFlow';
import {
  completePressureStage,
  openVolcanoLab,
  waitForVolcanoStep,
} from '../support/kidVolcano';
import { returnHome, returnHomeFromNapping } from '../support/navigation';

/**
 * Friendly failure containment end to end (step 24; CK-4, CK-44).
 *
 * Each failure runs in its own context, then proves the same two recoveries:
 * the napping screen offers a home route, and the clubhouse can still launch
 * the other games. A blocked word-card picture leaves the bilingual guide text
 * visible instead of blanking the shell.
 */

test.describe.configure({ timeout: 90_000 });

/** The two real launch games beside the broken E2E-only fixture. */
const BROKEN_LANE_GAMES = ['fixtures-broken', ...LAUNCH_GAME_IDS];

test('a broken mount naps, then the hub and the other station stay playable', async ({
  page,
}) => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { enabledGameIds: BROKEN_LANE_GAMES });
  await gotoHub(page);
  await waitForBridge(page);

  await launchGame(page, 'fixtures-broken');
  await expect(page.getByTestId('game-napping')).toBeVisible();
  await expect(page.getByTestId('game-napping')).toContainText('This game is napping');

  await returnHomeFromNapping(page);
  await launchGame(page, 'volcano');
  await expect(page.locator('.game-screen[data-game-id="volcano"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});

test('a runtime throw inside the mounted game naps it without crashing the hub', async ({
  page,
}) => {
  await openVolcanoLab(page);

  // An uncaught timer exception is exactly the runtime-failure signal the
  // mount session listens for, so this exercises the production failure path.
  await page.evaluate(() => {
    window.setTimeout(() => {
      throw new Error('E2E forced runtime failure');
    }, 0);
  });

  await expect(page.getByTestId('game-napping')).toBeVisible({ timeout: STEP_TIMEOUT_MS });
  await returnHomeFromNapping(page);

  await launchGame(page, 'teach-cog');
  await expect(page.locator('.game-screen[data-game-id="teach-cog"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});

test('a blocked word-card picture keeps both guide texts and the shell navigable', async ({
  page,
}) => {
  await openVolcanoLab(page);
  await blockAsset(page, '**/assets/words/magma.svg');

  await completePressureStage(page);

  const card = page.getByTestId('word-card');
  await expect(card).toBeVisible({ timeout: STEP_TIMEOUT_MS });
  await expect(card.getByTestId('word-card-placeholder')).toBeVisible();

  const wordFace = card.getByTestId('word-card-tap');
  await expect(wordFace.getByTestId('bilingual-display')).toHaveText('magma');
  await expect(wordFace.getByTestId('bilingual-mother')).toHaveText('mắc-ma');

  await skipOpenWordCard(page);
  await skipNextWordCard(page); // the `hot` moment that follows

  // Settle the automatic eruption's word moments before leaving: an open card
  // deliberately blocks the home button, so returning home earlier would race
  // the next eruption card.
  await waitForVolcanoStep(page, 'cool-water-1');
  await returnHome(page);
});