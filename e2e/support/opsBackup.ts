import { readFileSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';

import {
  gotoHub,
  openParentArea,
  seedProfileAndReload,
  seedSettingsAndReload,
  setupPin,
  stubSpeech,
} from '../fixtures';
import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION } from '../../src/platform/storage/backup';

/**
 * Shared setup for the backup/restore lane (CK-56; TC-OPS-01).
 *
 * The export, clear-site-data, and new-PIN flows are three steps of one parent
 * journey; keeping them here means every backup test drives the real About
 * controls in the same order, and the spec reads as the three scenarios it
 * verifies.
 */

/** Stars the tests seed and expect to survive the round trip. */
export const SEED_STARS = { volcano: 2, 'teach-cog': 1 };

/** One exposure per type the backup format records. */
export const SEED_EXPOSURES = [
  { wordId: 'lava', type: 'found' as const, at: 1 },
  { wordId: 'magma', type: 'heard' as const, at: 2 },
];

/** Non-default settings, so a restore proves values rather than defaults. */
export const SEED_SETTINGS = {
  displayLanguage: 'en' as const,
  motherLanguage: 'vi' as const,
  musicVolume: 0.4,
  effectsVolume: 0.6,
};

/** The PIN the parent sets after an import. */
export const REPLACEMENT_PIN = '5678';

/** The document shape the export contract promises. */
export type BackupDocument = {
  format: string;
  formatVersion: number;
  appVersion: string;
  schemaVersion: number;
  exportedAt: string;
  settings: Record<string, unknown>;
  profile: {
    seeded: boolean;
    enabledGameIds: string[];
    stars: Record<string, number>;
    wordExposures: unknown[];
  };
};

/** Seeds the profile and settings, creates a PIN, and opens About. */
export const prepareAbout = async (page: Page): Promise<void> => {
  await stubSpeech(page);
  await gotoHub(page);
  await seedProfileAndReload(page, { stars: SEED_STARS, wordExposures: SEED_EXPOSURES });
  await seedSettingsAndReload(page, SEED_SETTINGS);
  await setupPin(page);
  await openParentArea(page);
  await page.getByTestId('parent-tab-about').click();
  await expect(page.getByTestId('about-tab')).toBeVisible();
};

/** Downloads the backup and returns the saved path and parsed document. */
export const exportBackup = async (
  page: Page,
  fileName: string,
): Promise<{ path: string; document: BackupDocument }> => {
  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('backup-export').click();
  const download = await downloadPromise;
  const path = test.info().outputPath(fileName);
  await download.saveAs(path);
  return { path, document: JSON.parse(readFileSync(path, 'utf8')) as BackupDocument };
};

/** Clears every origin storage (IndexedDB, worker, caches) like a parent would. */
export const clearSiteData = async (page: Page): Promise<void> => {
  const origin = new URL(page.url()).origin;
  const client = await page.context().newCDPSession(page);
  await client.send('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
  await page.reload();
  await expect(page.getByTestId('splash-screen')).toBeVisible();
};

/** Fills and submits the inline new-PIN form the import leaves behind. */
export const setReplacementPin = async (page: Page, pin: string): Promise<void> => {
  await expect(page.getByTestId('backup-pin-required')).toBeVisible();
  for (const entry of [pin, pin]) {
    await page.getByTestId('backup-pin-input').fill(entry);
    await page.getByTestId('backup-pin-submit').click();
  }
  await expect(page.getByTestId('backup-pin-saved')).toBeVisible();
};

/** One structurally valid backup document at an arbitrary schema version. */
export const backupDocumentAt = (schemaVersion: number): Record<string, unknown> => ({
  format: BACKUP_FORMAT,
  formatVersion: BACKUP_FORMAT_VERSION,
  appVersion: '99.0.0',
  schemaVersion,
  exportedAt: new Date().toISOString(),
  settings: {
    displayLanguage: 'vi',
    motherLanguage: 'en',
    musicVolume: 0.1,
    effectsVolume: 0.1,
  },
  profile: {
    seeded: true,
    enabledGameIds: ['volcano'],
    stars: { volcano: 3 },
    wordExposures: [{ wordId: 'lava', type: 'found', at: 1 }],
  },
});