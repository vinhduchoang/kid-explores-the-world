import { expect, type Page } from '@playwright/test';

import { TARGET_IDS } from '../../src/games/shadow-puppet/content/targets';
import { FESTIVAL_HEIGHT, FESTIVAL_WIDTH } from '../../src/games/shadow-puppet/designSurface';
import { GEOMETRY } from '../../src/games/shadow-puppet/projection';
import { REDUCED_MOTION_QUERY } from '../../src/games/shadow-puppet/scenes/motionPreference';
import { STORY_SAVE_KEY, type StorySave } from '../../src/games/shadow-puppet/storySave';
import { gameRectToViewport } from '../../src/platform/contract/geometry';
import { gameStoragePrefix } from '../../src/platform/storage/namespace';
import { canvasViewportRect } from './canvasViewport';
import { readIndexedDbValue } from './indexedDb';
import { STEP_TIMEOUT_MS } from './kidFlow';
import { bridgeTargetRects, expectRectsMeetTouchTarget } from './kidTouchTargets';

/**
 * The persisted, rect, and rendered observables the festival spec asserts on.
 *
 * These helpers read signals the game already produces - the story save
 * record, the bridge target rects the guide points at, and real canvas frames -
 * so the spec module itself stays a readable scenario list (step 14 review).
 */

/** The game ID every helper in this module reads. */
const GAME_ID = 'shadow-puppet';

/** The game canvas whose rendered output the motion checks sample. */
const CANVAS_SELECTOR = `.game-screen[data-game-id="${GAME_ID}"] canvas`;

/** The game-scoped save key; the namespace owner supplies the prefix. */
export const STORY_SAVE_STORAGE_KEY = `${gameStoragePrefix(GAME_ID)}${STORY_SAVE_KEY}`;

/** Reads the game-scoped story save straight from IndexedDB. */
export const readFestivalSave = async (page: Page): Promise<StorySave | undefined> =>
  readIndexedDbValue<StorySave>(page, STORY_SAVE_STORAGE_KEY);

/** Asserts every declared festival target meets the platform 96 CSS px rule. */
export const expectFestivalTargetsMeetTouchTarget = async (page: Page): Promise<void> => {
  await expectRectsMeetTouchTarget(
    await bridgeTargetRects(page, TARGET_IDS),
    'shadow-puppet festival targets',
  );
};

/**
 * Emulates the OS reduced-motion preference and confirms the page sees it.
 *
 * The scene reads the media query once per mount, so this must run before the
 * festival mounts for the reduced-motion lane to exercise the real branch.
 */
export const emulateReducedMotion = async (page: Page): Promise<void> => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(() =>
      page.evaluate((query) => window.matchMedia(query).matches, REDUCED_MOTION_QUERY),
    )
    .toBe(true);
};

/** The festival's Phaser canvas. */
const festivalCanvas = (page: Page) => page.locator(CANVAS_SELECTOR);

/**
 * Waits until two consecutive canvas frames are pixel-identical.
 *
 * The lantern flicker and shadow sway are the only continuous Phaser loops, so
 * a still canvas under reduced motion proves both decorative layers stayed off.
 */
export const expectFestivalCanvasStill = async (page: Page, message: string): Promise<void> => {
  const canvas = festivalCanvas(page);
  let previous: Buffer | null = null;

  await expect
    .poll(
      async () => {
        const current = await canvas.screenshot();
        const still = previous !== null && previous.equals(current);
        previous = current;
        return still;
      },
      { timeout: STEP_TIMEOUT_MS, message },
    )
    .toBe(true);
};

/** Screenshots the audience paper screen, where the shadows are projected. */
export const captureAudienceScreen = async (page: Page): Promise<Buffer> => {
  const canvasRect = await canvasViewportRect(festivalCanvas(page), GAME_ID);
  const { bounds } = GEOMETRY.screen;
  const rect = gameRectToViewport(
    {
      x: bounds.left,
      y: bounds.top,
      width: bounds.right - bounds.left,
      height: bounds.bottom - bounds.top,
    },
    { baseWidth: FESTIVAL_WIDTH, baseHeight: FESTIVAL_HEIGHT, canvasRect },
  );

  return page.screenshot({
    clip: {
      x: Math.floor(rect.x),
      y: Math.floor(rect.y),
      width: Math.ceil(rect.width),
      height: Math.ceil(rect.height),
    },
  });
};

/** Polls until the audience screen differs from an earlier capture. */
export const expectAudienceScreenChanged = async (
  page: Page,
  before: Buffer,
  message: string,
): Promise<void> => {
  await expect
    .poll(async () => !(await captureAudienceScreen(page)).equals(before), {
      timeout: STEP_TIMEOUT_MS,
      message,
    })
    .toBe(true);
};