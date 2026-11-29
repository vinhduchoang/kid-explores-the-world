import { expect, test, type Page } from '@playwright/test';

import {
  DEFAULT_PIN,
  gotoHub,
  launchGame,
  stubSpeech,
  unlockParentArea,
  waitForBridge,
} from '../fixtures';
import { nextFrames } from '../support/pollUntil';
import { enterClubhouse, seedDefaultPinAndReload } from './parentControls';
import { getBuildStamp, getScreen, setNeedRefresh } from './platformBridge';
import {
  installFakeWaitingWorker,
  installUpdateProbe,
  markPageLoad,
  pageMarker,
  skipWaitingMessageCount,
} from './updateProbe';

/**
 * Parent-confirmed PWA updates (CK-25, CK-54; design §14.8).
 *
 * The bridge drives the same `needRefresh` field a waiting service worker
 * would. Update UI may appear only inside the parent area; a mounted game
 * carries none. The fake waiting worker in `updateProbe` makes the shipped
 * `updateServiceWorker` call observable, and the page marker plus main-frame
 * navigation record prove nothing reloads without confirmation.
 */

/** Records main-frame navigations so an unexpected reload is visible. */
const trackNavigations = (page: Page): string[] => {
  const navigations: string[] = [];
  page.on('framenavigated', (frame) => {
    if (frame.parentFrame() === null) {
      navigations.push(frame.url());
    }
  });
  return navigations;
};

test.beforeEach(async ({ page }) => {
  await stubSpeech(page);
});

test('an update waiting during play renders no update UI over the game', async ({ page }) => {
  await gotoHub(page);
  await waitForBridge(page);
  await launchGame(page, 'volcano');

  const navigations = trackNavigations(page);
  await markPageLoad(page);
  await setNeedRefresh(page, true);
  // Two frames let any scheduled reload or UI update land.
  await nextFrames(page, 2);

  await expect(page.getByTestId('pwa-update-status')).toHaveCount(0);
  await expect(page.getByTestId('update-available-banner')).toHaveCount(0);
  await expect(page.getByTestId('pwa-apply-update')).toHaveCount(0);
  await expect(page.locator('.game-screen[data-game-id="volcano"]')).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
  expect(await getScreen(page)).toBe('game');
  expect(await pageMarker(page)).toBe('alive');
  expect(navigations).toEqual([]);
});

test('the Games tab shows only a non-interactive banner; About owns the action', async ({
  page,
}) => {
  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);
  await setNeedRefresh(page, true);
  await unlockParentArea(page, DEFAULT_PIN);

  const banner = page.getByTestId('update-available-banner');
  await expect(banner).toBeVisible();
  await expect(banner.locator('button')).toHaveCount(0);
  await expect(page.getByTestId('pwa-update-status')).toHaveCount(0);
  await expect(page.getByTestId('pwa-apply-update')).toHaveCount(0);

  await page.getByTestId('parent-tab-about').click();
  await expect(page.getByTestId('pwa-update-status')).toBeVisible();
  await expect(page.getByTestId('pwa-update-available')).toBeVisible();
  await expect(page.getByTestId('pwa-apply-update')).toBeVisible();
});

test('About shows the running version and declining keeps it', async ({ page }) => {
  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);
  await setNeedRefresh(page, true);
  await unlockParentArea(page, DEFAULT_PIN);
  await page.getByTestId('parent-tab-about').click();

  const stamp = await getBuildStamp(page);
  await expect(page.getByTestId('pwa-running-version')).toHaveText(stamp.appVersion);
  await expect(page.getByTestId('pwa-update-available')).toBeVisible();

  await page.getByTestId('pwa-decline-update').click();
  await expect(page.getByTestId('pwa-update-declined')).toBeVisible();
  await expect(page.getByTestId('pwa-update-available')).toBeVisible();
  await expect(page.getByTestId('pwa-running-version')).toHaveText(stamp.appVersion);

  await page.getByTestId('parent-tab-games').click();
  await expect(page.getByTestId('update-available-banner')).toBeVisible();
});

test('parent confirmation applies the waiting update exactly once', async ({ page }) => {
  await installUpdateProbe(page);
  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);
  await setNeedRefresh(page, true);
  await unlockParentArea(page, DEFAULT_PIN);
  await page.getByTestId('parent-tab-about').click();
  await expect(page.getByTestId('pwa-update-available')).toBeVisible();

  const navigations = trackNavigations(page);
  await markPageLoad(page);
  await installFakeWaitingWorker(page);

  const apply = page.getByTestId('pwa-apply-update');
  await apply.click();
  await expect(apply).toBeDisabled();
  await expect.poll(() => skipWaitingMessageCount(page)).toBe(1);

  // A second confirmation cannot apply again, and nothing reloaded the page.
  await apply.dispatchEvent('click');
  expect(await skipWaitingMessageCount(page)).toBe(1);
  expect(await pageMarker(page)).toBe('alive');
  expect(navigations).toEqual([]);

  const stamp = await getBuildStamp(page);
  await expect(page.getByTestId('pwa-running-version')).toHaveText(stamp.appVersion);
});