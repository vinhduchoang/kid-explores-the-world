/**
 * Volcano Lab's target geometry on the 1280x720 design surface.
 *
 * Both the Phaser sprites and the guide prompts derive from these rects, so
 * the object the child touches and the object the guide points at cannot drift
 * apart. Every directly draggable or tappable rect is at least 120 game pixels
 * on both axes: that is 96 CSS px even at the 4:3 witness scale of 0.8, the
 * smallest lane the platform tests (CK-20).
 */

import type { TargetRect } from '../../../platform/contract';

/** Every guide target Volcano Lab's content may reference. */
export type VolcanoTargetId =
  | 'stone-1'
  | 'stone-2'
  | 'stone-3'
  | 'magma'
  | 'erupt-button'
  | 'water-1'
  | 'water-2'
  | 'water-3'
  | 'lava'
  | 'rock'
  | 'flower'
  | 'smoke';

/**
 * Declared rects in game-space pixels.
 *
 * The volcano cutaway occupies `x: 200..920`, so the magma chamber overlay, the
 * lava flank, the rock, and the flower sit on the artwork while the stones and
 * the water drops stay in the open right and left margins.
 */
export const TARGET_RECTS: Readonly<Record<VolcanoTargetId, TargetRect>> = {
  // A left column above the guide bubble; the fixed home key occupies only the
  // top-left corner, so every stone stays reachable at 16:9 and 4:3.
  'stone-1': { x: 20, y: 150, width: 140, height: 140 },
  'stone-2': { x: 20, y: 290, width: 140, height: 140 },
  'stone-3': { x: 20, y: 430, width: 140, height: 140 },
  magma: { x: 470, y: 375, width: 180, height: 180 },
  // The right margin clears the bottom-centre bubble's maximum width.
  'erupt-button': { x: 1050, y: 470, width: 180, height: 180 },
  'water-1': { x: 940, y: 300, width: 128, height: 128 },
  'water-2': { x: 1090, y: 300, width: 128, height: 128 },
  'water-3': { x: 1000, y: 150, width: 128, height: 128 },
  lava: { x: 730, y: 290, width: 140, height: 260 },
  rock: { x: 720, y: 450, width: 140, height: 140 },
  flower: { x: 840, y: 420, width: 128, height: 164 },
  smoke: { x: 450, y: 40, width: 220, height: 220 },
};

/** Declared target IDs in declaration order. */
export const TARGET_IDS: readonly VolcanoTargetId[] = Object.keys(
  TARGET_RECTS,
) as VolcanoTargetId[];

/** The smallest delivered draggable/tappable rect, in game-space pixels. */
export const MIN_INTERACTIVE_SIZE = 128;

/** True when an untrusted ID names a declared target. */
export const isVolcanoTargetId = (id: string): id is VolcanoTargetId =>
  Object.hasOwn(TARGET_RECTS, id);