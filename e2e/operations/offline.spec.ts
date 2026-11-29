import { expect, test } from '@playwright/test';

import { TARGET_RECTS } from '../../src/games/volcano/content/targets';
import { TEACH_TARGETS } from '../../src/games/teach-cog/content/targets';
import { launchGame, stubSpeech } from '../fixtures';
import { LAUNCH_GAME_IDS } from '../support/kidFlow';
import { returnHome, stationIds, tapSplashToHub } from '../support/navigation';
import { dismissWordCards, dragGameTarget, holdGameTarget } from '../support/opsPlaySurface';
import {
  fetchManifestThroughPage,
  loadServiceWorkerControlled,
} from '../support/opsPwa';

/**
 * Offline play on the production build (CK-25, CK-31).
 *
 * The app ships `clientsClaim: false`, so the first load only installs the
 * worker; the second load is the first controlled one. After that the browser
 * goes truly offline and both enabled games must still play with real pointer
 * input — no bridge and no network.
 */

test.describe.configure({ timeout: 90_000 });

/** A hold long enough to fill the 2.4 s pressure gauge with margin. */
const PRESSURE_HOLD_MS = 2_800;

/** A word card appearing proves a whole stage ran offline, not just a tap. */
const WORD_CARD_TIMEOUT_MS = 20_000;

test('reaches the hub and plays both games after the browser goes offline', async ({
  page,
  context,
}) => {
  await stubSpeech(page);
  await loadServiceWorkerControlled(page);

  await context.setOffline(true);
  const offlineReload = await page.reload();
  expect(offlineReload?.fromServiceWorker()).toBe(true);
  await expect(page.getByTestId('splash-screen')).toBeVisible();

  await tapSplashToHub(page);

  expect(await stationIds(page)).toEqual(
    expect.arrayContaining([...LAUNCH_GAME_IDS]),
  );

  // Volcano Lab: one real pressure hold completes a stage and opens a word card.
  await launchGame(page, 'volcano');
  await expect(page.locator('.game-screen[data-game-id="volcano"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
  await holdGameTarget(page, 'volcano', TARGET_RECTS.pump, PRESSURE_HOLD_MS);
  await expect(page.getByTestId('word-card')).toBeVisible({ timeout: WORD_CARD_TIMEOUT_MS });
  await dismissWordCards(page);
  await returnHome(page);

  // Teach Cog: one toy drag is a completed interaction and opens its word card.
  await launchGame(page, 'teach-cog');
  await expect(page.locator('.game-screen[data-game-id="teach-cog"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
  await dragGameTarget(
    page,
    'teach-cog',
    TEACH_TARGETS['toy-star-red'],
    TEACH_TARGETS['bin-red'],
  );
  await expect(page.getByTestId('word-card')).toBeVisible({ timeout: WORD_CARD_TIMEOUT_MS });
});

test('exposes install metadata while offline', async ({ page, context }) => {
  await stubSpeech(page);
  await loadServiceWorkerControlled(page);
  await context.setOffline(true);
  await page.reload();

  const { status, contentType, manifest } = await fetchManifestThroughPage(page);

  expect(status).toBe(200);
  expect(contentType).toContain('application/manifest+json');
  expect(manifest.start_url).toBe('/');
  expect(manifest.scope).toBe('/');
  expect(manifest.display).toBe('standalone');

  // Installability needs the two standard icon sizes; `beforeinstallprompt`
  // is browser-heuristic and deliberately not asserted.
  const iconSizes = (manifest.icons ?? []).map((icon) => icon.sizes);
  expect(iconSizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
});