import { expect, test, type Page } from '@playwright/test';

import {
  openParentArea,
  seedProfileAndReload,
  setupPin,
  stubSpeech,
  waitForBridge,
} from '../fixtures';
import { readIndexedDbValue, STORAGE_KEYS } from '../support/indexedDb';
import { LAUNCH_GAME_IDS } from '../support/kidFlow';
import { getCatalogue, getProfile, getSettings } from './platformBridge';

/**
 * Games, Audio, and Progress controls in the five-tab parent area (CK-18).
 *
 * The gate and About specs cover entry and diagnostics; this spec covers the
 * three interactive settings surfaces: each game toggle with its declared
 * target-word preview, both volume sliders with reload persistence, and the
 * single/all star resets that must leave word-bank history untouched.
 */

test.describe.configure({ timeout: 60_000 });

/** Non-default values, so a reload proves persistence rather than defaults. */
const MUSIC_VOLUME = '0.2';
const EFFECTS_VOLUME = '0.9';

const SEED_STARS = { volcano: 2, 'teach-cog': 1 };
const SEED_EXPOSURES = [{ wordId: 'lava', type: 'found' as const, at: 1 }];

/**
 * Drives one range input through the browser's native value setter, which is
 * the path React's controlled `onChange` observes; Playwright's `fill` is not
 * defined for range inputs.
 */
const setSlider = async (page: Page, testId: string, value: string): Promise<void> => {
  await page.getByTestId(testId).evaluate((element, nextValue) => {
    const input = element as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setter?.call(input, nextValue);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
};

test('the Games tab toggles each game and previews its declared target words', async ({
  page,
}) => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { enabledGameIds: [...LAUNCH_GAME_IDS] });
  await setupPin(page);
  await openParentArea(page);
  await page.getByTestId('parent-tab-games').click();

  const catalogue = await getCatalogue(page);
  for (const gameId of LAUNCH_GAME_IDS) {
    const manifest = catalogue.find((entry) => entry.id === gameId);
    if (manifest === undefined) {
      throw new Error(`Missing catalogue entry for ${gameId}.`);
    }
    await expect(page.getByTestId(`game-toggle-${gameId}`)).toHaveAttribute(
      'aria-checked',
      'true',
    );
    for (const wordId of manifest.targetWordIds) {
      await expect(page.getByTestId(`game-word-${gameId}-${wordId}`)).toBeVisible();
    }
  }

  // Toggling one game never changes the other; both off is a real choice.
  await page.getByTestId('game-toggle-volcano').click();
  await expect(page.getByTestId('game-toggle-volcano')).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByTestId('game-toggle-teach-cog')).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await page.getByTestId('game-toggle-teach-cog').click();
  await expect(page.getByTestId('game-toggle-teach-cog')).toHaveAttribute(
    'aria-checked',
    'false',
  );
  expect((await getProfile(page)).enabledGameIds).toEqual([]);

  await page.getByTestId('game-toggle-volcano').click();
  await page.getByTestId('game-toggle-teach-cog').click();
  expect((await getProfile(page)).enabledGameIds).toEqual([...LAUNCH_GAME_IDS]);
});

test('the Audio tab changes both volumes and the values survive a reload', async ({ page }) => {
  await stubSpeech(page);
  await seedProfileAndReload(page);
  await setupPin(page);
  await openParentArea(page);
  await page.getByTestId('parent-tab-audio').click();

  await setSlider(page, 'audio-music-volume', MUSIC_VOLUME);
  await setSlider(page, 'audio-effects-volume', EFFECTS_VOLUME);
  await expect(page.getByTestId('audio-music-volume')).toHaveValue(MUSIC_VOLUME);
  await expect(page.getByTestId('audio-effects-volume')).toHaveValue(EFFECTS_VOLUME);
  expect(await getSettings(page)).toMatchObject({
    musicVolume: Number(MUSIC_VOLUME),
    effectsVolume: Number(EFFECTS_VOLUME),
  });

  // Wait for the durable writes before reloading, not only the store state.
  await expect
    .poll(() => readIndexedDbValue(page, STORAGE_KEYS.settings.musicVolume))
    .toBe(Number(MUSIC_VOLUME));
  await expect
    .poll(() => readIndexedDbValue(page, STORAGE_KEYS.settings.effectsVolume))
    .toBe(Number(EFFECTS_VOLUME));

  await page.reload();
  await waitForBridge(page);
  expect(await getSettings(page)).toMatchObject({
    musicVolume: Number(MUSIC_VOLUME),
    effectsVolume: Number(EFFECTS_VOLUME),
  });

  await openParentArea(page);
  await page.getByTestId('parent-tab-audio').click();
  await expect(page.getByTestId('audio-music-volume')).toHaveValue(MUSIC_VOLUME);
  await expect(page.getByTestId('audio-effects-volume')).toHaveValue(EFFECTS_VOLUME);
});

test('the Progress tab resets one game then all stars while word history survives', async ({
  page,
}) => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { stars: SEED_STARS, wordExposures: SEED_EXPOSURES });
  await setupPin(page);
  await openParentArea(page);
  await page.getByTestId('parent-tab-progress').click();

  await expect(page.getByTestId('progress-stars-volcano')).toHaveText('2 / 3');
  await expect(page.getByTestId('progress-stars-teach-cog')).toHaveText('1 / 3');

  await page.getByTestId('progress-reset-volcano').click();
  await expect(page.getByTestId('progress-stars-volcano')).toHaveText('0 / 3');
  await expect(page.getByTestId('progress-stars-teach-cog')).toHaveText('1 / 3');
  expect((await getProfile(page)).stars).toEqual({ 'teach-cog': 1 });

  await page.getByTestId('progress-reset-all').click();
  await expect(page.getByTestId('progress-stars-volcano')).toHaveText('0 / 3');
  await expect(page.getByTestId('progress-stars-teach-cog')).toHaveText('0 / 3');
  const profile = await getProfile(page);
  expect(profile.stars).toEqual({});
  expect(profile.wordExposures).toHaveLength(SEED_EXPOSURES.length);
});