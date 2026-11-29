import { expect, type Page } from '@playwright/test';

import type { TargetRect } from '../../src/platform/contract/types';
import { getTargetRect, waitForBridge } from '../fixtures';
import { canvasViewportRect } from './canvasViewport';
import { tapSplashToHub } from './navigation';

/**
 * Surface measurement helpers for the kid usability spec (step 24; CK-20).
 *
 * These keep the spec focused on the four audits: the clubhouse boot, the
 * control inventories, the canvas box, and the containment of a bridge target
 * inside the letterboxed canvas.
 */

/** Every interactive Volcano target; all are draggable, tappable, or both. */
export const VOLCANO_CONTROLS = [
  'stone-1',
  'stone-2',
  'stone-3',
  'erupt-button',
  'water-1',
  'water-2',
  'water-3',
  'flower',
] as const;

/** Every visible Teach Cog control in the opening teach phase. */
export const TEACH_CONTROLS = [
  'toy-star-red',
  'toy-circle-red',
  'toy-square-blue',
  'toy-circle-blue',
  'bin-red',
  'bin-blue',
  'cog',
] as const;

/** Taps the booted splash, waits for the clubhouse, then for the bridge. */
export const openClubhouse = async (page: Page): Promise<void> => {
  await tapSplashToHub(page);
  await waitForBridge(page);
};

/** Measures the volcano game canvas and fails when it has no box. */
export const gameCanvasBox = async (page: Page): Promise<TargetRect> =>
  canvasViewportRect(
    page.locator('.game-screen[data-game-id="volcano"] canvas'),
    'volcano',
  );

/** Asserts one bridge target sits entirely inside the measured canvas. */
export const expectTargetInsideCanvas = async (
  page: Page,
  targetId: string,
  canvas: TargetRect,
): Promise<void> => {
  const rect = await getTargetRect(page, targetId);
  expect(rect.x).toBeGreaterThanOrEqual(canvas.x - 1);
  expect(rect.y).toBeGreaterThanOrEqual(canvas.y - 1);
  expect(rect.x + rect.width).toBeLessThanOrEqual(canvas.x + canvas.width + 1);
  expect(rect.y + rect.height).toBeLessThanOrEqual(canvas.y + canvas.height + 1);
};