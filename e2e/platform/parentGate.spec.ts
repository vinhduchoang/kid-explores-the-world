import { expect, test, type Page } from '@playwright/test';

import { formatBuildStamp } from '../../src/platform/build/buildStamp';
import {
  pinIncorrect,
  pinMismatch,
  tabAbout,
  tabAudio,
  tabGames,
  tabLanguage,
  tabProgress,
} from '../../src/platform/content/ui-strings';
import { DEFAULT_PIN, enterPin, gotoHub, stubSpeech, unlockParentArea, waitForBridge } from '../fixtures';
import { answerParentGate } from '../support/gate';
import { auditRequests } from '../support/opsNetwork';
import { getBuildStamp } from './platformBridge';
import {
  enterClubhouse,
  holdGearWithClock,
  installFrozenClock,
  seedDefaultPinAndReload,
} from './parentControls';

/**
 * Parent gate and five-tab area (CK-17, CK-18, CK-39, CK-57).
 *
 * Boundary holds run on a frozen clock so 2 999 ms is truly below the threshold;
 * existing-credential tests seed the production PBKDF2 hash (the step-20 helper).
 * About is checked against the build stamp with request recording, and direct
 * URL, browser back, and reload must reach the splash.
 */

/** The frozen five tabs and their one bilingual label, in display order. */
const PARENT_TABS = [
  { id: 'games', label: tabGames },
  { id: 'language', label: tabLanguage },
  { id: 'audio', label: tabAudio },
  { id: 'progress', label: tabProgress },
  { id: 'about', label: tabAbout },
] as const;

/** The filled entry dots on the open keypad. */
const filledDots = (page: Page) => page.locator('[data-testid="pin-dot"][data-filled="true"]');

/** Opens the gated area on an already-booted page with a seeded PIN. */
const openSeededParentArea = async (page: Page): Promise<void> => {
  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);
  await unlockParentArea(page, DEFAULT_PIN);
};

test.beforeEach(async ({ page }) => {
  await stubSpeech(page);
});

test('a 2 999 ms gear press never opens the parent area', async ({ page }) => {
  await gotoHub(page);
  await waitForBridge(page);
  await installFrozenClock(page);
  await holdGearWithClock(page, 2_999);

  await expect(page.getByTestId('pin-pad')).toHaveCount(0);
  await expect(page.getByTestId('parent-area')).toHaveCount(0);
  await expect(page.getByTestId('hub-screen')).toBeVisible();
});

test('a 3 000 ms hold with a wrong PIN leaves the child in the clubhouse', async ({ page }) => {
  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);
  await installFrozenClock(page);
  await holdGearWithClock(page, 3_000);
  await expect(page.getByTestId('pin-pad')).toBeVisible();

  await enterPin(page, '9999');

  await expect(page.getByTestId('parent-area')).toHaveCount(0);
  await expect(page.getByTestId('pin-pad')).toHaveCount(0);
  await expect(page.getByTestId('hub-screen')).toBeVisible();
  await expect(page.getByTestId('parent-gate-hint')).toContainText(pinIncorrect.display);
});

test('a 3 000 ms hold with the correct PIN opens the parent area', async ({ page }) => {
  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);
  await installFrozenClock(page);
  await holdGearWithClock(page, 3_000);

  await answerParentGate(page, DEFAULT_PIN, 'verify');
});

test('first-run setup accepts exactly four digits, never three or five', async ({ page }) => {
  await gotoHub(page);
  await waitForBridge(page);
  await installFrozenClock(page);
  await holdGearWithClock(page, 3_000);
  const pad = page.getByTestId('pin-pad');
  await expect(pad).toHaveAttribute('data-mode', 'set');

  // A three-digit entry never submits: the pad simply stays on three dots.
  await enterPin(page, '123');
  await expect(pad).toHaveAttribute('data-mode', 'set');
  await expect(filledDots(page)).toHaveCount(3);
  await expect(page.getByTestId('parent-area')).toHaveCount(0);

  // The fourth digit submits, then a mismatched confirmation restarts setup.
  await enterPin(page, '4');
  await expect(pad).toHaveAttribute('data-mode', 'confirm');
  await enterPin(page, '9999');
  await expect(pad).toHaveAttribute('data-mode', 'set');
  await expect(page.getByTestId('pin-error')).toContainText(pinMismatch.display);

  // Five presses can never submit five digits: the fourth submits and the
  // fifth starts a fresh entry, so the gate still stays closed.
  await enterPin(page, '12345');
  await expect(pad).toHaveAttribute('data-mode', 'confirm');
  await expect(filledDots(page)).toHaveCount(1);
  await expect(page.getByTestId('parent-area')).toHaveCount(0);

  await page.getByTestId('pin-key-backspace').dispatchEvent('click');
  await enterPin(page, '1234');
  await expect(page.getByTestId('parent-area')).toBeVisible();
});

test('direct parent URL, browser back, and reload cannot open the parent area', async ({ page }) => {
  // No parent route exists: the SPA fallback always boots at the splash.
  await page.goto('/parent');
  await expect(page.getByTestId('splash-screen')).toBeVisible();
  await expect(page.getByTestId('parent-area')).toHaveCount(0);

  await page.goto('/');
  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);
  await unlockParentArea(page, DEFAULT_PIN);
  await page.getByTestId('parent-area-close').click();
  await expect(page.getByTestId('hub-screen')).toBeVisible();

  // Back re-enters the app at the remembered /parent URL, still on the splash.
  await page.goBack();
  await expect(page.getByTestId('splash-screen')).toBeVisible();
  await expect(page.getByTestId('parent-area')).toHaveCount(0);

  await page.reload();
  await expect(page.getByTestId('splash-screen')).toBeVisible();
  await expect(page.getByTestId('parent-area')).toHaveCount(0);
});

test('the parent area has five ordered tabs and About shows the running build stamp', async ({
  page,
}) => {
  await openSeededParentArea(page);

  const tabLocator = page.locator('[data-testid^="parent-tab-"]');
  const tabIds = await tabLocator.evaluateAll((tabs) =>
    tabs.map((tab) => tab.getAttribute('data-testid')),
  );
  expect(tabIds).toEqual(PARENT_TABS.map((tab) => `parent-tab-${tab.id}`));
  for (const [index, tab] of PARENT_TABS.entries()) {
    await expect(tabLocator.nth(index)).toContainText(tab.label.display);
    await expect(tabLocator.nth(index)).toContainText(tab.label.mother);
  }

  const stamp = formatBuildStamp(await getBuildStamp(page));
  await page.getByTestId('parent-tab-about').click();

  await expect(page.getByTestId('about-tab')).toBeVisible();
  for (const section of ['version', 'diagnostics', 'storage', 'privacy', 'notices']) {
    await expect(page.getByTestId(`about-section-${section}`)).toBeVisible();
  }

  await expect(page.getByTestId('pwa-running-version')).toHaveText(stamp.appVersion);
  await expect(page.getByTestId('about-version-appVersion-value')).toHaveText(stamp.appVersion);
  await expect(page.getByTestId('about-version-gitSha-value')).toHaveText(stamp.gitSha);
  await expect(page.getByTestId('about-version-buildTime-value')).toHaveText(stamp.buildTime);
  await expect(page.getByTestId('about-version-schemaVersion-value')).toHaveText(
    stamp.schemaVersion,
  );
  await expect(page.getByTestId('about-version-environment-value')).toHaveText(stamp.environment);
});

test('opening About and its diagnostics makes no network request', async ({ page }) => {
  // The recording starts after the gated area is open, so the hub's Phaser art
  // loads (which happen while the clubhouse mounts) are not attributed to About.
  await openSeededParentArea(page);

  const audit = auditRequests(page);
  try {
    await page.getByTestId('parent-tab-about').click();
    await expect(page.getByTestId('about-section-diagnostics')).toBeVisible();
    await expect(page.getByTestId('about-section-notices')).toBeVisible();

    expect(audit.httpRequests()).toEqual([]);
  } finally {
    audit.stop();
  }
});