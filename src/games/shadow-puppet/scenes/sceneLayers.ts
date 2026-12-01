/**
 * The festival's paint order, Phaser-free so the target-above-shadow rule is
 * unit-tested without a canvas (CK-14).
 *
 * `projectionShadows` draws the live shadows and `art` draws the M3 ghost
 * targets; both read this owner so the targets can never slip back under the
 * shadows they are meant to be matched against.
 */

/** Live projected shadows; the M3 targets must draw above these. */
export const SHADOW_LAYER_DEPTH = 8;

/** Paint order for every festival scene object; later numbers draw on top. */
export const ART_DEPTH = {
  backdrop: 1,
  lanterns: 2,
  props: 3,
  beam: 4,
  screenSide: 5,
  screenFace: 5,
  rails: 6,
  detentBeads: 6,
  screenGlow: 6,
  // Above the live shadows: a wrong near-lamp shadow can cover the whole paper,
  // and the child still needs the target silhouette.
  ghostOutlines: SHADOW_LAYER_DEPTH + 0.5,
  lamp: 8,
  puppets: 8,
  bell: 8,
  portraits: 9,
} as const;