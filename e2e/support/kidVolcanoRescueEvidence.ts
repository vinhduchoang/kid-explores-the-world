import { expect, type Page } from '@playwright/test';

import { RESCUE_WORD_IDS } from '../../src/games/volcano-rescue/content/words';
import { TARGET_IDS } from '../../src/games/volcano-rescue/content/targets';
import { RESCUE_HEIGHT, RESCUE_WIDTH } from '../../src/games/volcano-rescue/designSurface';
import {
  LAVA_SAFE_LINE_X,
  STEAM_POOL_SPECS,
} from '../../src/games/volcano-rescue/scenes/bigFixVisuals';
import { STORY_SAVE_KEY, type StorySave } from '../../src/games/volcano-rescue/storySave';
import type { TargetRect } from '../../src/platform/contract/types';
import { gameStoragePrefix } from '../../src/platform/storage/namespace';
import {
  captureDesignRegion,
  createRegionSample,
  setOverlaysVisible,
} from './designRegionCapture';
import { readIndexedDbValue } from './indexedDb';
import { STEP_TIMEOUT_MS } from './kidFlow';
import { bridgeTargetRects, expectRectsMeetTouchTarget } from './kidTouchTargets';

/**
 * The persisted, rect, and rendered observables the rescue specs assert on
 * (step 10; CK-10, CK-16, CK-17): the story save record, the bridge target
 * rects the guide points at, and real rendered frames.
 */

/** The game ID every helper in this module reads. */
const GAME_ID = 'volcano-rescue';

/** The game canvas whose rendered output the region checks sample. */
const CANVAS_SELECTOR = `.game-screen[data-game-id="${GAME_ID}"] canvas`;

/** The game-scoped save key; the namespace owner supplies the prefix. */
export const STORY_SAVE_STORAGE_KEY = `${gameStoragePrefix(GAME_ID)}${STORY_SAVE_KEY}`;

/**
 * The village-side band just left of the fixed safe line (design px).
 *
 * The safe line is the lava's leading edge; this region can only change if the
 * flow advances past it, so an unchanged region after a long idle is the
 * no-advance proof (CK-40). It avoids the guide pulse ring's border.
 */
export const RESCUE_SAFE_VIEW_REGION: TargetRect = { x: 620, y: 340, width: 140, height: 140 };

/**
 * A patch of the lava river body right of the safe line (design px).
 *
 * The functional per-round darkening changes this patch; it sits right of the
 * spray marker (x 740-860) so the marker overlay cannot sit in the sample, and
 * it stays clear of the gauge. The round-three barrier is not revealed during
 * the round-one sample that uses this region.
 */
export const RESCUE_LAVA_BODY_REGION: TargetRect = {
  x: LAVA_SAFE_LINE_X + 170,
  y: 455,
  width: 70,
  height: 45,
};

/**
 * The rise column the normal-motion steam plume climbs (design px): the puffs
 * start at the spray impact point (800, 430) and rise up to 190 px. The column
 * stays left of the safe line (x 800), above the reticle's top edge (y 370),
 * and off the lava river, so the functional round tint cannot enter it and
 * reduced motion never does either; a risen plume is inside for its lifetime.
 */
export const RESCUE_STEAM_RISE_REGION: TargetRect = { x: 680, y: 240, width: 110, height: 120 };

/** The authored plume lifetime: max puff delay + duration (STEAM_POOL_SPECS). */
export const RESCUE_STEAM_WINDOW_MS = Math.max(
  ...STEAM_POOL_SPECS.map((spec) => spec.delayMs + spec.durationMs),
);

/**
 * The commit's authored feedback pop settles within this budget; the steam
 * check reads only the frames captured after it. A steam manifestation stays
 * visible for its whole lifetime, so the later frames catch it just the same.
 */
const RESCUE_COMMIT_SETTLE_PREFIX_MS = 1000;

/** The sample count that guarantees a post-settle tail of one frame. */
const STEAM_MIN_SAMPLES = 3;

/** The capture options every rescue region shot shares. */
const RESCUE_CAPTURE_OPTIONS = {
  baseWidth: RESCUE_WIDTH,
  baseHeight: RESCUE_HEIGHT,
  readiness: 'visible' as const,
  hideOverlayTestIds: ['guide-overlay', 'word-card'],
};

/** Reads the game-scoped story save straight from IndexedDB. */
export const readRescueSave = async (page: Page): Promise<StorySave | undefined> =>
  readIndexedDbValue<StorySave>(page, STORY_SAVE_STORAGE_KEY);

/** Polls the stored save until it matches the asserted progress. */
export const expectRescueSave = async (
  page: Page,
  expected: Partial<StorySave>,
): Promise<void> => {
  await expect.poll(() => readRescueSave(page), { timeout: STEP_TIMEOUT_MS }).toMatchObject(expected);
};

/** Asserts every declared rescue target meets the platform 96 CSS px rule. */
export const expectRescueTargetsMeetTouchTarget = async (page: Page): Promise<void> => {
  await expectRectsMeetTouchTarget(
    await bridgeTargetRects(page, TARGET_IDS),
    'volcano rescue targets',
  );
};

/**
 * Screenshots one design-space region through the shared capture pipeline;
 * the guide and word-card DOM layers are hidden for the shot.
 */
export const captureRescueRegion = async (
  page: Page,
  designRect: TargetRect,
): Promise<Buffer> =>
  captureDesignRegion(page, page.locator(CANVAS_SELECTOR), GAME_ID, designRect, RESCUE_CAPTURE_OPTIONS);

/** Asserts one region matches an earlier capture at this instant. */
export const expectRescueRegionUnchanged = async (
  page: Page,
  designRect: TargetRect,
  baseline: Buffer,
  message: string,
): Promise<void> => {
  expect((await captureRescueRegion(page, designRect)).equals(baseline), message).toBe(true);
};

/** Polls until a region differs from an earlier capture (feedback still plays). */
export const expectRescueRegionChanged = async (
  page: Page,
  designRect: TargetRect,
  baseline: Buffer,
  message: string,
): Promise<void> => {
  await expect
    .poll(
      async () => !(await captureRescueRegion(page, designRect)).equals(baseline),
      { timeout: STEP_TIMEOUT_MS, message },
    )
    .toBe(true);
};

/**
 * Asserts the steam rise stays absent across the authored plume lifetime,
 * anchored at the round commit (the repo's transient-animation rule: samples
 * land inside the lifetime, and the word cards open only afterwards). Frames
 * captured before the commit feedback settles may carry that pop; every later
 * frame must equal the pre-spray baseline, which a risen plume never can.
 */
export const expectRescueSteamRiseAbsent = async (
  page: Page,
  baseline: Buffer,
  message: string,
): Promise<void> => {
  const sample = await createRegionSample(
    page,
    page.locator(CANVAS_SELECTOR),
    GAME_ID,
    RESCUE_STEAM_RISE_REGION,
    RESCUE_CAPTURE_OPTIONS,
  );
  await setOverlaysVisible(page, RESCUE_CAPTURE_OPTIONS.hideOverlayTestIds, false);
  const startedAt = Date.now();
  const frames: { capturedAt: number; pixels: Buffer }[] = [];
  try {
    const deadline = startedAt + RESCUE_STEAM_WINDOW_MS + RESCUE_COMMIT_SETTLE_PREFIX_MS;
    while (Date.now() < deadline) {
      const pixels = await sample();
      frames.push({ capturedAt: Date.now(), pixels });
    }
  } finally {
    await setOverlaysVisible(page, RESCUE_CAPTURE_OPTIONS.hideOverlayTestIds, true);
  }

  expect(
    frames.length,
    `${message} (only ${frames.length} frames landed inside the sampled window)`,
  ).toBeGreaterThanOrEqual(STEAM_MIN_SAMPLES);

  const settled = frames.filter(
    (frame) => frame.capturedAt - startedAt >= RESCUE_COMMIT_SETTLE_PREFIX_MS,
  );
  expect(settled.length, `${message} (no frame landed after the commit feedback settled)`).toBeGreaterThanOrEqual(1);

  for (const [index, frame] of settled.entries()) {
    expect(frame.pixels.equals(baseline), `${message} (settled sample ${index})`).toBe(true);
  }
};

/** Opens the Word Garden and asserts every found rescue word has a card. */
export const expectRescueGardenCards = async (page: Page): Promise<void> => {
  await page.getByTestId('open-word-garden').click();
  await expect(page.getByTestId('word-garden')).toBeVisible();

  for (const wordId of RESCUE_WORD_IDS) {
    await expect(page.getByTestId(`garden-card-${wordId}`)).toBeVisible();
  }
};