import { expect, test, type Page } from '@playwright/test';

import { HEAT_STEPS } from '../../src/games/volcano/content/steps';
import type { VolcanoTestSnapshot } from '../../src/games/volcano/testAdapter';
import { storageFallbackWarning } from '../../src/platform/content/ui-strings';
import {
  blockIndexedDb,
  completeStep,
  DEFAULT_PIN,
  getGameState,
  gotoHub,
  launchGame,
  seedProfileAndReload,
  stubSpeech,
  tapSplashToHub,
  unlockParentArea,
  waitForBridge,
} from '../fixtures';
import { answerParentGate } from '../support/gate';
import { readIndexedDbValue, STORAGE_KEYS } from '../support/indexedDb';
import {
  enterClubhouse,
  holdGearWithClock,
  installFrozenClock,
  seedDefaultPinAndReload,
} from './parentControls';
import { getProfile, getStorageStatus } from './platformBridge';

/**
 * Persistence, migration hydration, and storage fallback (CK-7, CK-8).
 *
 * The star is earned through real play (bridge-completed guide steps), then
 * the test waits for the IndexedDB write itself before reloading, so the
 * assertion proves durability rather than a lucky timing window.
 */

/** The volcano snapshot the game publishes through the E2E adapter. */
const volcanoSnapshot = async (page: Page): Promise<VolcanoTestSnapshot | null> =>
  (await getGameState(page, 'volcano')) as VolcanoTestSnapshot | null;

/** Waits until the given heat step is the active one, then completes it. */
const completeHeatStep = async (page: Page, stepId: string): Promise<void> => {
  await expect
    .poll(async () => (await volcanoSnapshot(page))?.activeStepIds ?? [])
    .toContain(stepId);
  await completeStep(page, stepId);
};

test.beforeEach(async ({ page }) => {
  await stubSpeech(page);
});

test('a star earned in play survives a reload and shows in Progress', async ({ page }) => {
  await gotoHub(page);
  await waitForBridge(page);
  await launchGame(page, 'volcano');

  for (const step of HEAT_STEPS) {
    await completeHeatStep(page, step.id);
  }
  await expect.poll(async () => (await getProfile(page)).stars.volcano).toBe(1);
  // Wait for the durable write, not the in-memory copy, before reloading.
  await expect
    .poll(async () => (await readIndexedDbValue(page, STORAGE_KEYS.profile.stars)) ?? null)
    .toEqual({ volcano: 1 });

  await page.reload();
  await waitForBridge(page);
  expect((await getProfile(page)).stars.volcano).toBe(1);

  await seedDefaultPinAndReload(page);
  await enterClubhouse(page);
  await unlockParentArea(page, DEFAULT_PIN);
  await page.getByTestId('parent-tab-progress').click();
  await expect(page.getByTestId('progress-stars-volcano')).toHaveText('1 / 3');
});

test('blocked IndexedDB still reaches the clubhouse and warns the parent', async ({ page }) => {
  await blockIndexedDb(page);
  await gotoHub(page);
  await waitForBridge(page);

  await expect(page.getByTestId('hub-screen')).toBeVisible();
  expect((await getStorageStatus(page)).kind).toBe('memory');

  // Memory fallback cannot be seeded through IndexedDB, so first-run setup is
  // driven on the frozen clock: still the real set/confirm and hashing path.
  await installFrozenClock(page);
  await holdGearWithClock(page, 3_000);
  await answerParentGate(page, DEFAULT_PIN, 'set');

  await expect(page.getByTestId('storage-warning')).toBeVisible();
  await expect(page.getByTestId('storage-warning')).toContainText(
    storageFallbackWarning.display,
  );
});

test('seeded stars and enabled IDs survive a reload', async ({ page }) => {
  await seedProfileAndReload(page, {
    stars: { volcano: 2 },
    enabledGameIds: ['volcano'],
  });

  const seeded = await getProfile(page);
  expect(seeded.enabledGameIds).toEqual(['volcano']);
  expect(seeded.stars).toEqual({ volcano: 2 });

  await page.reload();
  await waitForBridge(page);

  const restored = await getProfile(page);
  expect(restored.enabledGameIds).toEqual(['volcano']);
  expect(restored.stars).toEqual({ volcano: 2 });

  await tapSplashToHub(page);
  await expect(page.getByTestId('hub-screen')).toHaveAttribute('data-hub-stations', 'volcano');
});