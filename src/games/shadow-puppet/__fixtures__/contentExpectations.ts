/**
 * The brief's expected content facts, kept as pure data for the content test.
 *
 * These are authored expectations, not implementation imports: the test pins
 * the six word IDs, the named target sizes, each detent hint's rail and depth,
 * and the word-moment mapping so the content modules cannot drift from the
 * brief. The hint anchors use the projection's own `RailId` and `DetentId`
 * vocabulary, and the test resolves their positions from `GEOMETRY` — the one
 * owner of the stage geometry — instead of a second coordinate table.
 */

import type { ShadowTargetId } from '../content';
import type { DetentId, RailId } from '../projection';

/** The landscape design surface every target lives on (`designSurface.ts`, step 05). */
export const DESIGN_WIDTH = 1280;
export const DESIGN_HEIGHT = 720;

/** The 4:3 witness viewport (1024x768) scales the design surface by 0.8. */
export const FOUR_THREE_FIT_SCALE = 0.8;

/** Minimum rendered control size in CSS pixels at that reference (HR-10). */
export const MIN_TOUCH_TARGET_CSS_PX = 96;

/** The six IDs the brief names, in order. */
export const EXPECTED_WORD_IDS = [
  'shadow',
  'light',
  'puppet',
  'screen',
  'block',
  'stage',
] as const;

/** The named target sizes in design pixels (HR-10). */
export const NAMED_TARGET_SIZES = [
  ['lamp', 160, 160],
  ['stand', 180, 180],
  ['puppet-moon', 140, 140],
  ['puppet-bird', 140, 140],
  ['puppet-rabbit', 140, 140],
  ['rack-moon', 160, 160],
  ['rack-bird', 160, 160],
  ['rack-rabbit', 160, 160],
  ['moon-near-lamp', 120, 120],
  ['moon-middle', 120, 120],
  ['moon-near-screen', 120, 120],
  ['bird-near-lamp', 120, 120],
  ['bird-middle', 120, 120],
  ['bird-near-screen', 120, 120],
  ['rabbit-near-lamp', 120, 120],
  ['rabbit-middle', 120, 120],
  ['rabbit-near-screen', 120, 120],
  ['bell', 160, 160],
  // Three 120 px picture goals side by side: the named 120 is each goal's size.
  ['quest-strip', 360, 120],
  ['recap-continue', 160, 160],
] as const satisfies readonly (readonly [ShadowTargetId, number, number])[];

/**
 * Every detent hint's authored rail and depth, in declaration order.
 *
 * This says which projection detent each hint represents; the test derives the
 * expected centre from `GEOMETRY`, so no coordinates are copied here.
 */
export const DETENT_HINT_ANCHORS = [
  ['moon-near-lamp', 'top', 'near-lamp'],
  ['moon-middle', 'top', 'middle'],
  ['moon-near-screen', 'top', 'near-screen'],
  ['bird-near-lamp', 'middle', 'near-lamp'],
  ['bird-middle', 'middle', 'middle'],
  ['bird-near-screen', 'middle', 'near-screen'],
  ['rabbit-near-lamp', 'bottom', 'near-lamp'],
  ['rabbit-middle', 'bottom', 'middle'],
  ['rabbit-near-screen', 'bottom', 'near-screen'],
] as const satisfies readonly (readonly [ShadowTargetId, RailId, DetentId])[];

/** The brief's word-moment mapping, mission by mission (M1 2, M2 3, M3 1). */
export const EXPECTED_MOMENTS = [
  { wordId: 'light', trigger: 'lampPlaced' },
  { wordId: 'shadow', trigger: 'firstShadowAppears' },
  { wordId: 'puppet', trigger: 'puppetLeftRack' },
  { wordId: 'block', trigger: 'rabbitInBeam' },
  { wordId: 'screen', trigger: 'birdShadowLanded' },
  { wordId: 'stage', trigger: 'showBegan' },
] as const;