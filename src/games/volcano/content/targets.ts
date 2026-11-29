/**
 * Volcano Lab's guide-target geometry on the 1280x720 design surface.
 *
 * Both the Phaser sprites and the guide prompts derive from these rects, so
 * the object the child touches and the object the guide points at cannot drift
 * apart. Every directly draggable or holdable rect is at least 128 game pixels
 * on both axes: that is 96 CSS px even at the 4:3 witness scale of 0.8, the
 * smallest lane the platform tests (CK-20).
 */

import type { TargetRect } from '../../../platform/contract';

/** Every guide target Volcano Lab's content may reference. */
export type VolcanoTargetId =
  | 'pump'
  | 'water-1'
  | 'water-2'
  | 'water-3'
  | 'lava'
  | 'flower';

/**
 * Declared rects in game-space pixels.
 *
 * The volcano cutaway occupies `x: 140..1180`, `y: 40..720`; its right-flank
 * lava channel runs through the `lava` rect, and the flower grows at its base.
 * The pump sits in the lower-left but its bottom is y=540, not the 720 edge, so
 * the bottom-centre guide bubble cannot cover it. The water drops stay in the
 * open right margin above the bubble's maximum width.
 */
export const TARGET_RECTS: Readonly<Record<VolcanoTargetId, TargetRect>> = {
  pump: { x: 20, y: 300, width: 240, height: 240 },
  'water-1': { x: 1020, y: 120, width: 128, height: 128 },
  'water-2': { x: 1120, y: 240, width: 128, height: 128 },
  'water-3': { x: 1040, y: 360, width: 128, height: 128 },
  // The surface river art is authored at exactly this size, so its sprite
  // bounds are also its drag and guide rect.
  lava: { x: 680, y: 220, width: 320, height: 360 },
  // The flower's 164 px texture is bottom-anchored to the grass line at y=486,
  // so the bloom grows on the surface instead of down the cutaway face.
  flower: { x: 940, y: 322, width: 128, height: 164 },
};

/** Declared target IDs in declaration order. */
export const TARGET_IDS: readonly VolcanoTargetId[] = Object.keys(
  TARGET_RECTS,
) as VolcanoTargetId[];

/** The smallest delivered draggable/holdable rect, in game-space pixels. */
export const MIN_INTERACTIVE_SIZE = 128;

/** True when an untrusted ID names a declared target. */
export const isVolcanoTargetId = (id: string): id is VolcanoTargetId =>
  Object.hasOwn(TARGET_RECTS, id);