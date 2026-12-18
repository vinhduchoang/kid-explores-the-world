/**
 * Shared target-rect geometry for the Volcano Rescue interaction views.
 *
 * Every view positions objects and tests taps against the same authored target
 * table (`content/targets.ts`), so what the child sees, what the guide points
 * at, and what the E2E bridge measures cannot drift. The module is pure (no
 * Phaser import): the contract supplies the FIT viewport math and the
 * frame-space hit-rect helper, and tests drive both without a canvas.
 */

import {
  frameHitRect,
  gameRectToViewport,
  type FrameHitRect,
  type TargetRect,
} from '../../../platform/contract';
import { TARGET_RECTS, type RescueTargetId } from '../content/targets';
import { RESCUE_HEIGHT, RESCUE_WIDTH } from '../designSurface';

/** A point in 1280x720 design space or in viewport CSS pixels. */
export type ScenePoint = { readonly x: number; readonly y: number };

/** The centre of a design-space rect, which is where Phaser draws objects. */
export const rectCenter = (rect: TargetRect): ScenePoint => ({
  x: rect.x + rect.width / 2,
  y: rect.y + rect.height / 2,
});

/** True when a point lies inside (or on the edge of) a rect. */
export const rectContains = (rect: TargetRect, point: ScenePoint): boolean =>
  point.x >= rect.x &&
  point.x <= rect.x + rect.width &&
  point.y >= rect.y &&
  point.y <= rect.y + rect.height;

/** The authored rect for one declared target. */
export const targetRect = (id: RescueTargetId): TargetRect => TARGET_RECTS[id];

/** The authored centre for one declared target. */
export const targetCenter = (id: RescueTargetId): ScenePoint => rectCenter(TARGET_RECTS[id]);

/**
 * A custom hit rect matching a texture frame, anchored at the frame top-left.
 *
 * Phaser adds a sprite's display origin to the pointer before calling a custom
 * hit-area callback, so a centred rect would cover only the top-left quadrant;
 * the contract's `frameHitRect` exists to prevent exactly that bug.
 */
export const frameHitArea = (frameWidth: number, frameHeight: number): FrameHitRect =>
  frameHitRect(frameWidth, frameHeight);

/** The hit-area callback that pairs with `frameHitArea`. */
export const rectContainsHitArea = (
  hitArea: FrameHitRect,
  x: number,
  y: number,
): boolean =>
  x >= hitArea.x &&
  x <= hitArea.x + hitArea.width &&
  y >= hitArea.y &&
  y <= hitArea.y + hitArea.height;

/**
 * Maps one target's design rect to viewport CSS pixels for the DOM guide.
 *
 * The canvas rect is the measured canvas box, so the same math serves the
 * overlay and the E2E bridge at every viewport (contract `gameRectToViewport`).
 */
export const targetViewportRect = (id: RescueTargetId, canvasRect: TargetRect): TargetRect =>
  gameRectToViewport(TARGET_RECTS[id], {
    baseWidth: RESCUE_WIDTH,
    baseHeight: RESCUE_HEIGHT,
    canvasRect,
  });