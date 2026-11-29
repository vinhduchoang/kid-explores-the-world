import type { Page } from '@playwright/test';

import type { BuildStamp } from '../../src/platform/build/buildStamp';
import type { GameManifest, Profile, Screen, Settings } from '../../src/platform/contract';
import type { SciencePupsStorageStatus } from '../../src/platform/testing/bridgeTypes';

/**
 * Typed shell-state reads and writes over `window.__sciencePups` (step 23).
 *
 * `e2e/fixtures.ts` deliberately exposes only the gesture, canvas, and storage
 * helpers. The platform specs additionally read profile/settings/catalogue and
 * toggle the update flag, so those one-line bridge calls live here instead of
 * being repeated in every spec. Every helper assumes `waitForBridge` has run.
 */

/** The guarded screen the shell currently renders. */
export const getScreen = (page: Page): Promise<Screen> =>
  page.evaluate(() => window.__sciencePups!.getScreen());

/** Every validated manifest, in stable catalogue order. */
export const getCatalogue = (page: Page): Promise<GameManifest[]> =>
  page.evaluate(() => window.__sciencePups!.getCatalogue());

/** The stored profile copy: enabled IDs, stars, and word exposures. */
export const getProfile = (page: Page): Promise<Profile> =>
  page.evaluate(() => window.__sciencePups!.getProfile());

/** The stored settings copy, including the hashed PIN credential. */
export const getSettings = (page: Page): Promise<Settings> =>
  page.evaluate(() => window.__sciencePups!.getSettings());

/** The compile-time build stamp the artifact carries. */
export const getBuildStamp = (page: Page): Promise<BuildStamp> =>
  page.evaluate(() => window.__sciencePups!.getBuildStamp());

/** Where boot found storage and what the browser promised about it. */
export const getStorageStatus = (page: Page): Promise<SciencePupsStorageStatus> =>
  page.evaluate(() => window.__sciencePups!.getStorageStatus());

/** Drives the shell-store update flag exactly as a waiting worker would. */
export const setNeedRefresh = (page: Page, needRefresh: boolean): Promise<void> =>
  page.evaluate((value) => window.__sciencePups!.setNeedRefresh(value), needRefresh);