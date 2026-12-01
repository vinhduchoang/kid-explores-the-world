import { expect, test } from '@playwright/test';

import { nappingTitle } from '../../src/platform/content/ui-strings';
import {
  DEFAULT_PIN,
  gotoHub,
  launchGame,
  seedProfileAndReload,
  stubSpeech,
  unlockParentArea,
  waitForBridge,
} from '../fixtures';
import { LAUNCH_GAME_IDS } from '../support/kidFlow';
import { returnHomeFromNapping, stationIds } from '../support/navigation';
import { enterClubhouse, seedDefaultPinAndReload } from './parentControls';
import { getCatalogue, getProfile } from './platformBridge';

/**
 * Extension opt-out, failure containment, and quarantine (CK-3, CK-4, CK-5).
 *
 * Toggles are driven through the shipped Games-tab switches, never by writing
 * storage. The broken and invalid `_fixtures-*` extensions exist only in the
 * E2E build: the broken one has a valid manifest but rejects its mount, and
 * the invalid one is quarantined before the catalogue exists.
 */

test.beforeEach(async ({ page }) => {
  await stubSpeech(page);
});

/**
 * The v1 pair plus the broken fixture these containment lanes enable.
 *
 * The lanes below prove toggle and opt-out behaviour, so they pin the v1 pair
 * explicitly (ADR-4): discovery may later ship more games, but the station
 * count these assertions observe must stay the pair under test. The "all
 * games" case belongs to the Shadow Puppet Festival story seed.
 */
const OPT_OUT_LANE_GAMES = [...LAUNCH_GAME_IDS];

/** The opt-out lane plus the E2E-only broken fixture. */
const BROKEN_LANE_GAMES = ['fixtures-broken', ...LAUNCH_GAME_IDS];

test('disabling Volcano Lab removes its station while Teach Cog stays playable', async ({
  page,
}) => {
  await seedProfileAndReload(page, {
    enabledGameIds: OPT_OUT_LANE_GAMES,
    stars: { volcano: 2 },
  });
  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);

  await unlockParentArea(page, DEFAULT_PIN);
  await expect(page.getByTestId('game-toggle-volcano')).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('game-toggle-volcano').click();
  await expect(page.getByTestId('game-toggle-volcano')).toHaveAttribute('aria-checked', 'false');

  const disabledProfile = await getProfile(page);
  expect(disabledProfile.enabledGameIds).not.toContain('volcano');
  // Opt-out is non-destructive: the earned stars stay in the profile.
  expect(disabledProfile.stars.volcano).toBe(2);

  await page.getByTestId('parent-area-close').click();
  await expect(page.getByTestId('hub-screen')).toBeVisible();
  expect(await stationIds(page)).toEqual(['teach-cog']);

  // The remaining station is re-laid-out and still launches its own game.
  await launchGame(page, 'teach-cog');
  await expect(page.locator('.game-screen[data-game-id="teach-cog"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});

test('re-enabling Volcano Lab restores its two previously earned stars', async ({ page }) => {
  await seedProfileAndReload(page, {
    enabledGameIds: OPT_OUT_LANE_GAMES,
    stars: { volcano: 2 },
  });
  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);

  await unlockParentArea(page, DEFAULT_PIN);
  await page.getByTestId('game-toggle-volcano').click();
  await expect(page.getByTestId('game-toggle-volcano')).toHaveAttribute('aria-checked', 'false');
  await page.getByTestId('parent-area-close').click();
  expect(await stationIds(page)).toEqual(['teach-cog']);

  await unlockParentArea(page, DEFAULT_PIN);
  await page.getByTestId('game-toggle-volcano').click();
  await expect(page.getByTestId('game-toggle-volcano')).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('parent-tab-progress').click();
  await expect(page.getByTestId('progress-stars-volcano')).toHaveText('2 / 3');

  await page.getByTestId('parent-area-close').click();
  expect(await stationIds(page)).toEqual([...LAUNCH_GAME_IDS].toSorted());
});

test('the broken fixture naps with a working home route and no hub damage', async ({ page }) => {
  await seedProfileAndReload(page, { enabledGameIds: BROKEN_LANE_GAMES });
  await gotoHub(page);
  await waitForBridge(page);
  expect(await stationIds(page)).toContain('fixtures-broken');

  await launchGame(page, 'fixtures-broken');
  await expect(
    page.locator('.game-screen[data-game-id="fixtures-broken"]'),
  ).toHaveAttribute('data-game-status', 'napping');
  await expect(page.getByTestId('game-napping')).toContainText(nappingTitle.display);

  await returnHomeFromNapping(page);
  // The failed mount leaves every hub station untouched.
  expect(await stationIds(page)).toEqual(['fixtures-broken', ...LAUNCH_GAME_IDS].toSorted());

  await launchGame(page, 'teach-cog');
  await expect(page.locator('.game-screen[data-game-id="teach-cog"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});

test('the invalid fixture is quarantined while the valid stations render', async ({ page }) => {
  await seedProfileAndReload(page, { enabledGameIds: BROKEN_LANE_GAMES });
  await gotoHub(page);
  await waitForBridge(page);

  const catalogueIds = (await getCatalogue(page)).map((manifest) => manifest.id);
  expect(catalogueIds).not.toContain('fixtures-invalid');
  expect(catalogueIds).toEqual(
    expect.arrayContaining(['fixtures-broken', ...LAUNCH_GAME_IDS]),
  );
  expect(await stationIds(page)).toEqual(['fixtures-broken', ...LAUNCH_GAME_IDS].toSorted());

  await launchGame(page, 'volcano');
  await expect(page.locator('.game-screen[data-game-id="volcano"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});