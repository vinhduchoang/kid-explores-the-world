import { writeFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';

import { backupImportNewer } from '../../src/platform/content/ui-strings';
import {
  BACKUP_FORMAT,
  BACKUP_FORMAT_VERSION,
} from '../../src/platform/storage/backup';
import { SCHEMA_VERSION } from '../../src/platform/storage/defaults';
import { GAME_PREFIX, gameStoragePrefix } from '../../src/platform/storage/namespace';
import { openParentArea, setupPin, waitForBridge } from '../fixtures';
import { getProfile, getSettings } from '../platform/platformBridge';
import { LAUNCH_GAME_IDS } from '../support/kidFlow';
import {
  SEED_EXPOSURES,
  SEED_SETTINGS,
  SEED_STARS,
  REPLACEMENT_PIN,
  backupDocumentAt,
  clearSiteData,
  exportBackup,
  prepareAbout,
  setReplacementPin,
} from '../support/opsBackup';
import {
  readIndexedDbKeys,
  readIndexedDbValue,
  writeIndexedDbRecords,
} from '../support/indexedDb';

/**
 * Backup export/import round trip in the parent About tab (CK-56; TC-OPS-01).
 *
 * A real download is saved and later uploaded, site data is cleared through
 * CDP (the same thing a parent does when clearing browser data), the first-run
 * PIN is re-created, and the imported profile must restore stars, words,
 * enabled games, and settings while leaving the `game:<id>:*` namespace alone.
 * A newer-schema file is validated, offered, and then rejected without a write.
 */

test.describe.configure({ timeout: 120_000 });

/** A game-owned record the import must leave byte-identical. */
const BACKUP_PROBE_KEY = `${gameStoragePrefix('volcano')}backup-probe`;

test('exports one versioned backup with settings and progress and no PIN', async ({
  page,
}) => {
  await prepareAbout(page);
  const { document } = await exportBackup(page, 'export.json');

  expect(document.format).toBe(BACKUP_FORMAT);
  expect(document.formatVersion).toBe(BACKUP_FORMAT_VERSION);
  expect(document.appVersion).toMatch(/^\d+\.\d+\.\d+/);
  expect(document.schemaVersion).toBe(SCHEMA_VERSION);
  expect(Number.isNaN(Date.parse(document.exportedAt))).toBe(false);
  expect(document.exportedAt.endsWith('Z')).toBe(true);

  expect(Object.keys(document.settings).toSorted()).toEqual([
    'displayLanguage',
    'effectsVolume',
    'motherLanguage',
    'musicVolume',
  ]);
  expect(document.settings).toMatchObject(SEED_SETTINGS);
  expect(document).not.toHaveProperty('pin');
  expect(document.settings).not.toHaveProperty('pin');

  expect(document.profile.seeded).toBe(true);
  expect(document.profile.enabledGameIds).toEqual(
    expect.arrayContaining([...LAUNCH_GAME_IDS]),
  );
  expect(document.profile.stars).toEqual(SEED_STARS);
  expect(document.profile.wordExposures).toHaveLength(SEED_EXPOSURES.length);

  // Game-private state is not part of the platform backup format.
  expect(JSON.stringify(document)).not.toContain(GAME_PREFIX);
});

test('restores stars, words, enabled games and settings after clearing site data', async ({
  page,
}) => {
  await prepareAbout(page);
  const { path } = await exportBackup(page, 'round-trip.json');

  await clearSiteData(page);
  await setupPin(page);
  await writeIndexedDbRecords(page, { [BACKUP_PROBE_KEY]: { probe: true } });

  await openParentArea(page);
  await page.getByTestId('parent-tab-about').click();
  await expect(page.getByTestId('about-tab')).toBeVisible();

  const gameKeysBefore = (await readIndexedDbKeys(page)).filter((key) =>
    key.startsWith(GAME_PREFIX),
  );
  expect(gameKeysBefore).toEqual([BACKUP_PROBE_KEY]);

  await page.setInputFiles('[data-testid="backup-import-input"]', path);
  await expect(page.getByTestId('backup-overwrite-confirm')).toBeVisible();
  await page.getByTestId('backup-confirm-import').click();
  await expect(page.getByTestId('backup-import-success')).toBeVisible();

  // The import clears the PIN credential; a parent sets a new one right here.
  await setReplacementPin(page, REPLACEMENT_PIN);

  const restoredProfile = await getProfile(page);
  const restoredSettings = await getSettings(page);
  expect(restoredProfile.stars).toEqual(SEED_STARS);
  expect(restoredProfile.enabledGameIds).toEqual(
    expect.arrayContaining([...LAUNCH_GAME_IDS]),
  );
  expect(restoredProfile.wordExposures.map((exposure) => exposure.wordId)).toEqual(
    SEED_EXPOSURES.map((exposure) => exposure.wordId),
  );
  expect(restoredSettings).toMatchObject(SEED_SETTINGS);
  expect(restoredSettings.pin).toBeDefined();

  // The import wrote only settings:* and profile:*: the game namespace is
  // byte-identical, including the probe record this test planted.
  const gameKeysAfter = (await readIndexedDbKeys(page)).filter((key) =>
    key.startsWith(GAME_PREFIX),
  );
  expect(gameKeysAfter).toEqual(gameKeysBefore);
  expect(await readIndexedDbValue(page, BACKUP_PROBE_KEY)).toEqual({
    probe: true,
  });

  // A reload proves the restore was persisted, not only held in memory.
  await page.reload();
  await waitForBridge(page);
  const persistedProfile = await getProfile(page);
  const persistedSettings = await getSettings(page);
  expect(persistedProfile.stars).toEqual(SEED_STARS);
  expect(persistedProfile.wordExposures).toHaveLength(SEED_EXPOSURES.length);
  expect(persistedSettings).toMatchObject(SEED_SETTINGS);
  expect(persistedSettings.pin).toBeDefined();
});

test('rejects a newer-schema backup without overwriting existing data', async ({ page }) => {
  await prepareAbout(page);
  const before = {
    profile: await getProfile(page),
    settings: await getSettings(page),
  };

  const fixturePath = test.info().outputPath('newer-schema-backup.json');
  writeFileSync(fixturePath, JSON.stringify(backupDocumentAt(SCHEMA_VERSION + 1)));

  // The file is structurally valid, so it is offered for confirmation; only
  // the schema check at apply time rejects it.
  await page.setInputFiles('[data-testid="backup-import-input"]', fixturePath);
  await expect(page.getByTestId('backup-overwrite-confirm')).toBeVisible();
  await page.getByTestId('backup-confirm-import').click();

  const error = page.getByTestId('backup-import-error');
  await expect(error).toBeVisible();
  await expect(error).toContainText(backupImportNewer.display);

  const after = {
    profile: await getProfile(page),
    settings: await getSettings(page),
  };
  expect(after.profile).toEqual(before.profile);
  expect(after.settings).toEqual(before.settings);
});