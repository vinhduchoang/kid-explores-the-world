import type { Page } from '@playwright/test';

import type { TargetRect } from '../../src/platform/contract/types';
import { centreOf, dragPath } from './pointerGeometry';
import { nextFrames } from './pollUntil';

/**
 * The one mouse-drag owner for every real-input e2e lane (steps 24-25; CK-19,
 * CK-22, CK-23).
 *
 * The kid lane and the production play surface used to carry their own
 * press → path → release bodies; only their frame pacing differed. Both pass
 * that pacing here, so the drag sequence itself cannot drift apart.
 */

/** How a mouse drag is paced against the page's rendered frames. */
export type DragFramePacing = 'immediate' | 'game-loop';

/** Frames waited at each point of a drag, per pacing lane. */
const FRAME_PACING: Record<DragFramePacing, { betweenMoves: number; afterRelease: number }> = {
  // Playwright's own event stream is enough; the kid lane never waited.
  immediate: { betweenMoves: 0, afterRelease: 0 },
  // Phaser reads pointer moves inside its game loop, so one rendered frame per
  // sample makes every move visible, and two after release let a drop handled
  // on a later loop pass land without guessing a duration.
  'game-loop': { betweenMoves: 1, afterRelease: 2 },
};

/** Optional press point and pacing for one mouse drag. */
export type DragWithMouseOptions = {
  framePacing?: DragFramePacing;
  /** Press this viewport point instead of the rect centre (hit-area regressions). */
  startPoint?: { x: number; y: number };
};

/**
 * Drags the pointer from one viewport rect's centre to another's.
 *
 * The caller picks the pacing because only it knows whether the scene reads
 * pointer moves on its own game loop; the press, stepped path, and release are
 * always identical. A caller may override the press point to press inside an
 * object without using its centre.
 */
export const dragWithMouse = async (
  page: Page,
  from: TargetRect,
  to: TargetRect,
  { framePacing = 'immediate', startPoint }: DragWithMouseOptions = {},
): Promise<void> => {
  const start = startPoint ?? centreOf(from);
  const pacing = FRAME_PACING[framePacing];

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();

  for (const point of dragPath(start, centreOf(to))) {
    await page.mouse.move(point.x, point.y);
    await nextFrames(page, pacing.betweenMoves);
  }

  await page.mouse.up();
  await nextFrames(page, pacing.afterRelease);
};