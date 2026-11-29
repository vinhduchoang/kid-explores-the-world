import type { Page } from '@playwright/test';

import type { Profile, Settings } from '../../src/platform/contract/types';
import { createDefaultSettings, SCHEMA_VERSION } from '../../src/platform/storage/defaults';
import { getCatalogue } from '../platform/platformBridge';
import { waitForBridge } from './bridge';
import { STORAGE_KEYS, writeIndexedDbRecords } from './indexedDb';

/**
 * IndexedDB seeding and blocking helpers (step 20; CK-8, CK-56).
 *
 * Boot seeds a fresh profile once, so a spec cannot merely write keys before
 * the first boot — its values could be overwritten by that one-time seed.
 * Instead these helpers wait for boot to finish (the bridge exists), write the
 * exact records the scopes read, and reload so hydration adopts them. The
 * store primitives and mirrored names live in `indexedDb.ts`.
 */

/** The profile fields a spec may seed; version and seeded marker are owned here. */
export type SeedableProfile = Partial<Omit<Profile, 'schemaVersion' | 'seeded'>>;

/** The settings fields a spec may seed; the schema version is owned here. */
export type SeedableSettings = Partial<Omit<Settings, 'schemaVersion'>>;

/** Waits for boot: the bridge is installed as the boot pipeline's last step. */
const waitForBoot = async (page: Page): Promise<void> => {
  if (!page.url().startsWith('http')) {
    await page.goto('/');
  }
  await waitForBridge(page);
};

/** Reloads so boot hydrates the records just written. */
const reloadBooted = async (page: Page): Promise<void> => {
  await page.reload();
  await waitForBridge(page);
};

/** The real launch games, excluding the E2E-only `_fixtures-*` extensions. */
const defaultEnabledGameIds = async (page: Page): Promise<string[]> =>
  (await getCatalogue(page))
    .map((manifest) => manifest.id)
    .filter((id) => !id.startsWith('fixtures-'));

/**
 * Seeds the profile (defaults: every launch game enabled, no stars), then
 * reloads so the shell hydrates it. An explicit empty `enabledGameIds` is a
 * real all-disabled choice and is preserved. The name states the reload
 * because the page the caller gets back is a new document.
 */
export const seedProfileAndReload = async (
  page: Page,
  profile: SeedableProfile = {},
): Promise<void> => {
  await waitForBoot(page);
  const enabledGameIds = profile.enabledGameIds ?? (await defaultEnabledGameIds(page));

  await writeIndexedDbRecords(page, {
    [STORAGE_KEYS.profile.schemaVersion]: SCHEMA_VERSION,
    [STORAGE_KEYS.profile.seeded]: true,
    [STORAGE_KEYS.profile.enabledGameIds]: enabledGameIds,
    [STORAGE_KEYS.profile.stars]: profile.stars ?? {},
    [STORAGE_KEYS.profile.wordExposures]: profile.wordExposures ?? [],
  });
  await reloadBooted(page);
};

/** Seeds the settings record (defaults from the app), then reloads to hydrate it. */
export const seedSettingsAndReload = async (
  page: Page,
  settings: SeedableSettings = {},
): Promise<void> => {
  await waitForBoot(page);
  const defaults = createDefaultSettings();

  await writeIndexedDbRecords(page, {
    [STORAGE_KEYS.settings.schemaVersion]: SCHEMA_VERSION,
    [STORAGE_KEYS.settings.displayLanguage]:
      settings.displayLanguage ?? defaults.displayLanguage,
    [STORAGE_KEYS.settings.motherLanguage]: settings.motherLanguage ?? defaults.motherLanguage,
    [STORAGE_KEYS.settings.musicVolume]: settings.musicVolume ?? defaults.musicVolume,
    [STORAGE_KEYS.settings.effectsVolume]: settings.effectsVolume ?? defaults.effectsVolume,
    ...(settings.pin === undefined ? {} : { [STORAGE_KEYS.settings.pin]: settings.pin }),
  });
  await reloadBooted(page);
};

/**
 * Makes every IndexedDB open fail before any app script runs, so boot takes the
 * in-memory fallback and shows the parent-visible storage warning.
 */
export const blockIndexedDb = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    // The message is captured so this page-side function is not re-created per
    // call site; the function itself cannot move out of the init script because
    // Playwright serializes only this closure into the page.
    const blockedMessage = 'IndexedDB is blocked for this test.';
    const blockOpen = (): never => {
      throw new DOMException(blockedMessage, 'SecurityError');
    };

    const factory = globalThis.indexedDB as IDBFactory | undefined;
    if (factory === undefined) {
      return;
    }

    try {
      Object.defineProperty(factory, 'open', { configurable: true, value: blockOpen });
    } catch (error) {
      // Some engines expose `open` as non-configurable; direct assignment is
      // the equivalent override and throws loudly if even that is refused.
      console.warn(
        '[e2e] the IndexedDB open override could not be redefined; falling back to assignment.',
        error,
      );
      factory.open = blockOpen;
    }
  });
};