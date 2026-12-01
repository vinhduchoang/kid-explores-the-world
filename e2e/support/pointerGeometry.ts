import type { TargetRect } from '../../src/platform/contract/types';

/**
 * Viewport pointer geometry shared by every real-input e2e helper (steps
 * 24-25; CK-19, CK-20, CK-22, CK-23).
 *
 * The mouse, native-touch, and production play-surface lanes all move the
 * pointer between two viewport rects on the same authored design surface.
 * Owning the centre, the design size, and the stepped drag path here keeps
 * those lanes from drifting apart.
 */

/** One point in viewport CSS pixels. */
export type ViewportPoint = { x: number; y: number };

/** The fixed landscape design surface both launch games render on. */
export const DESIGN_SURFACE = { width: 1280, height: 720 } as const;

/** The centre of one viewport rect. */
export const centreOf = (rect: TargetRect): ViewportPoint => ({
  x: rect.x + rect.width / 2,
  y: rect.y + rect.height / 2,
});

/** A point inside a rect at the given fractions of its width and height. */
export const pointInRect = (
  rect: TargetRect,
  xRatio: number,
  yRatio: number,
): ViewportPoint => ({
  x: rect.x + rect.width * xRatio,
  y: rect.y + rect.height * yRatio,
});

/** Pointer moves per drag; several samples so Phaser sees motion, not a jump. */
const DRAG_STEPS = 12;

/**
 * The pointer positions along a drag, excluding the start point.
 *
 * The last position is exactly `to`, so a consumer that moves through every
 * returned point always finishes on the drop target.
 */
export const dragPath = (from: ViewportPoint, to: ViewportPoint): ViewportPoint[] =>
  Array.from({ length: DRAG_STEPS }, (_, index) => {
    const progress = (index + 1) / DRAG_STEPS;
    return {
      x: from.x + (to.x - from.x) * progress,
      y: from.y + (to.y - from.y) * progress,
    };
  });