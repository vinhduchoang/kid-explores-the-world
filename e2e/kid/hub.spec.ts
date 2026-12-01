import { expect, test, type Page } from '@playwright/test';

import { computeHubLayout } from '../../src/hub/HubStationLayout';
import type { TargetRect } from '../../src/platform/contract/types';
import {
  DEFAULT_PIN,
  gotoHub,
  launchGame,
  seedProfileAndReload,
  setupPin,
  stubSpeech,
  unlockParentArea,
  waitForBridge,
} from '../fixtures';
import { LAUNCH_GAME_IDS } from '../support/kidFlow';
import { mouseTap } from '../support/kidInput';
import { hubStationRects } from '../support/kidTouchTargets';
import { hubStationViewportRects, returnHome, stationIds } from '../support/navigation';
import { pointInRect } from '../support/pointerGeometry';

/**
 * Clubhouse hub end to end (step 24; CK-24).
 *
 * Stations exist only for enabled games and are drawn from the pure layout, so
 * disabling a game is observed through `data-hub-stations` and the remaining
 * station is launched at its recomputed position. The station glow/bounce has
 * no bridge surface, so it is proven behaviourally: each station's own canvas
 * region must differ between two samples while it animates.
 */

test.describe.configure({ timeout: 90_000 });

/** One station rect as a screenshot clip, in whole CSS pixels inside the page. */
const clipOf = (
  rect: TargetRect,
  viewport: { width: number; height: number },
): { x: number; y: number; width: number; height: number } => {
  const x = Math.max(0, Math.floor(rect.x));
  const y = Math.max(0, Math.floor(rect.y));
  const right = Math.min(viewport.width, Math.ceil(rect.x + rect.width));
  const bottom = Math.min(viewport.height, Math.ceil(rect.y + rect.height));
  return { x, y, width: right - x, height: bottom - y };
};

/**
 * Asserts one station's own region changes between two sampled frames.
 *
 * A whole-canvas comparison would pass for any animation anywhere in the room.
 * The clip contains only this station's glow and art, so two different frames
 * inside it prove that station itself is animating.
 */
const expectStationAnimates = async (
  page: Page,
  label: string,
  rect: TargetRect,
): Promise<void> => {
  const viewport = page.viewportSize();
  if (viewport === null) {
    throw new Error('The hub page has no viewport.');
  }
  const clip = clipOf(rect, viewport);

  let previous: Buffer | null = null;
  await expect
    .poll(
      async () => {
        const current = await page.screenshot({ clip });
        const animating = previous !== null && !previous.equals(current);
        previous = current;
        return animating;
      },
      { timeout: 15_000, intervals: [300], message: `${label} did not animate.` },
    )
    .toBe(true);
};

test('the hub shows three pups and one animated station per enabled game', async ({ page }) => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { enabledGameIds: [...LAUNCH_GAME_IDS] });
  await gotoHub(page);
  await waitForBridge(page);

  const hub = page.getByTestId('hub-screen');
  await expect(hub).toHaveAttribute('data-hub-pups', 'pip cog sprout');
  await expect(hub).toHaveAttribute('data-hub-stations', 'teach-cog volcano');
  await expect(hub).toHaveAttribute('data-hub-station-hosts', 'cog pip');
  const stations = await stationIds(page);
  expect(stations).toHaveLength(2);

  // Each enabled station must animate on its own, not merely ride along with
  // some other moving pixel in the room.
  for (const station of await hubStationRects(page, stations)) {
    await expectStationAnimates(page, station.label, station.rect);
  }
});

test('a station opens from a press in its bottom-right quadrant', async ({ page }) => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { enabledGameIds: [...LAUNCH_GAME_IDS] });
  await gotoHub(page);
  await waitForBridge(page);

  const [station] = await hubStationViewportRects(page, await stationIds(page));
  if (station === undefined) {
    throw new Error('The hub exposed no station.');
  }
  await mouseTap(page, station.rect, pointInRect(station.rect, 0.8, 0.8));

  await expect(page.locator(`.game-screen[data-game-id="${station.gameId}"]`)).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});

test('disabling a game removes its station and the remaining layout rearranges', async ({
  page,
}) => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { enabledGameIds: [...LAUNCH_GAME_IDS] });
  await setupPin(page);

  await unlockParentArea(page, DEFAULT_PIN);
  await page.getByTestId('game-toggle-volcano').click();
  await expect(page.getByTestId('game-toggle-volcano')).toHaveAttribute('aria-checked', 'false');
  await page.getByTestId('parent-area-close').click();

  const hub = page.getByTestId('hub-screen');
  await expect(hub).toHaveAttribute('data-hub-stations', 'teach-cog');
  await expect(hub).toHaveAttribute('data-hub-pups', 'pip cog sprout');
  await expect(hub).toHaveAttribute('data-hub-station-hosts', 'cog');

  // The scene draws this exact pure layout; with one station the hosts move to
  // the centre slot and the remaining pups fill the outer slots, which is the
  // visible rearrangement CK-24 requires.
  const withBoth = computeHubLayout([
    { id: 'teach-cog', hostPup: 'cog' },
    { id: 'volcano', hostPup: 'pip' },
  ]);
  const remaining = computeHubLayout([{ id: 'teach-cog', hostPup: 'cog' }]);
  expect(remaining.pups).not.toEqual(withBoth.pups);

  const station = remaining.stations[0];
  const cog = remaining.pups.find((pup) => pup.id === 'cog');
  expect(station.x).toBe(cog?.x);

  await launchGame(page, 'teach-cog');
  await expect(page.locator('.game-screen[data-game-id="teach-cog"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
});

test('tapping the sticker wall triggers a celebration', async ({ page }) => {
  await stubSpeech(page);
  await seedProfileAndReload(page, {
    enabledGameIds: [...LAUNCH_GAME_IDS],
    stars: { volcano: 2 },
  });
  await gotoHub(page);
  await waitForBridge(page);

  await page.getByTestId('open-sticker-wall').click();
  await expect(page.getByTestId('sticker-wall')).toBeVisible();
  await expect(page.getByTestId('sticker-volcano-star-1')).toBeVisible();
  await expect(page.getByTestId('sticker-volcano-star-2')).toBeVisible();
  await expect(page.getByTestId('sticker-teach-cog-star-1')).toHaveCount(0);

  await page.getByTestId('sticker-wall-board').click();
  await expect(page.getByTestId('sticker-wall-confetti')).toHaveAttribute(
    'data-celebration',
    '1',
  );
});

test('the fixed home button returns to the clubhouse from both games', async ({ page }) => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { enabledGameIds: [...LAUNCH_GAME_IDS] });
  await gotoHub(page);
  await waitForBridge(page);

  for (const gameId of LAUNCH_GAME_IDS) {
    await launchGame(page, gameId);
    await expect(page.getByTestId('game-home')).toBeVisible();
    await returnHome(page);
  }
});