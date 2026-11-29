/**
 * The 96 px touch-target predicate (CK-20).
 *
 * CSS owns the rendered token (`--touch-target-min`); this module owns the
 * numeric boundary so content and geometry checks compare against one value
 * instead of restating 96. Both axes must reach the minimum: a wide but short
 * hit area is still hard for a four-year-old to hit.
 */

/** The minimum width and height of an interactive control, in CSS pixels. */
export const MIN_TOUCH_TARGET_PX = 96;

/** Just the size of a target; callers may pass a full guide target rect. */
export type TouchTargetSize = { readonly width: number; readonly height: number };

/** True when both axes reach the 96 px minimum. */
export const isAtLeastTouchTarget = (width: number, height: number): boolean =>
  width >= MIN_TOUCH_TARGET_PX && height >= MIN_TOUCH_TARGET_PX;

/** Rect-shaped variant for `TargetRect` values and scene geometry. */
export const meetsTouchTarget = (target: TouchTargetSize): boolean =>
  isAtLeastTouchTarget(target.width, target.height);