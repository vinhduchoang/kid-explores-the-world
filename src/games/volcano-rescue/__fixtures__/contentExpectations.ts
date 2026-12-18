/**
 * The design's expected content facts, kept as pure data for the content test.
 *
 * These are authored expectations, not implementation imports: the test pins
 * the six word IDs, the named target sizes, the six word-moment triggers, and
 * the critical step set so the content modules cannot drift from the design.
 */

import type { RescueTargetId } from '../content';
import { RESCUE_HEIGHT, RESCUE_WIDTH } from '../designSurface';

/** The landscape design surface every target lives on (`designSurface.ts`). */
export const DESIGN_WIDTH = RESCUE_WIDTH;
export const DESIGN_HEIGHT = RESCUE_HEIGHT;

/** The 4:3 witness viewport (1024x768) scales the design surface by 0.8. */
export const FOUR_THREE_FIT_SCALE = 0.8;

/** Minimum rendered control size in CSS pixels at that reference. */
export const MIN_TOUCH_TARGET_CSS_PX = 96;

/** The six word IDs the design names, in story order. */
export const EXPECTED_WORD_IDS = [
  'lava',
  'steam',
  'hose',
  'pump',
  'wheel',
  'cool',
] as const;

/** The blueprint's named target sizes in design units (CK-16). */
export const NAMED_TARGET_SIZES = [
  ['pad-left', 140, 140],
  ['pad-right', 140, 140],
  ['context-button', 120, 120],
  ['pump', 120, 120],
] as const satisfies readonly (readonly [RescueTargetId, number, number])[];

/** The blueprint's named tool-card size, authored inside the belt slots. */
export const NAMED_TOOL_CARD_SIZE = 112;

/** The design's word-moment mapping, chapter by chapter (1 / 3 / 2). */
export const EXPECTED_MOMENTS = [
  { wordId: 'lava', trigger: 'lavaAppears' },
  { wordId: 'hose', trigger: 'hoseConnects' },
  { wordId: 'pump', trigger: 'pumpCycles' },
  { wordId: 'wheel', trigger: 'truckRolls' },
  { wordId: 'steam', trigger: 'firstSteam' },
  { wordId: 'cool', trigger: 'lavaDarkens' },
] as const;

/** The steps that must wait for the child (BR-RESCUE-15). */
export const EXPECTED_CRITICAL_STEPS = [
  'recap',
  'ch1-talk',
  'ch1-mountain',
  'ch1-crossing',
  'ch2-wrench',
  'ch2-assembly',
  'ch2-hose',
  'ch3-spray',
  'replay',
] as const;