/**
 * Volcano Rescue guide targets on the 1280x720 design surface.
 *
 * One table feeds the scene art, the guide hints, and the E2E rect checks, so
 * what the child touches and what the guide points at cannot drift. Every
 * touchable rect is at least 120 design px on both axes; at the 1024x768 4:3
 * reference (fit scale 0.8) that is exactly the platform's 96 CSS px minimum
 * (BR-RESCUE-17, CK-16).
 *
 * The blueprint names four sizes: move pads 140, context button 120, pump 120,
 * and tool cards 112 design units. The 112 tool cards are the part-art cards
 * that sit INSIDE the belt slots; the touchable belt slots keep 120 so the 4:3
 * 96 CSS px guarantee holds for every interactive target (112 at scale 0.8
 * would be 89.6 CSS px, below the rule).
 *
 * The left third holds the movement pads. The right side stacks the belt, the
 * hand pump (lava front only), and the context button. The quest scroll sits
 * along the top, and the blueprint slot row runs across the workshop middle.
 */

import type { TargetRect } from '../../../platform/contract';

/** Every guide, scene, and E2E target the game may reference. */
export type RescueTargetId =
  | 'pad-left'
  | 'pad-right'
  | 'context-button'
  | 'pump'
  | 'belt-slot-1'
  | 'belt-slot-2'
  | 'belt-slot-3'
  | 'slot-wheels'
  | 'slot-hose'
  | 'slot-tank'
  | 'slot-pump'
  | 'water-tower'
  | 'hose-end'
  | 'mountain'
  | 'cart'
  | 'truck'
  | 'truck-pump'
  | 'wrench'
  | 'lava-front'
  | 'quest-strip'
  | 'recap-continue'
  | 'badge';

/** Builds a rect from its top-left corner and size; every target uses this shape. */
const rect = (x: number, y: number, width: number, height: number): TargetRect => ({
  x,
  y,
  width,
  height,
});

/** The blueprint's named move-pad size in design px (BR-RESCUE-17). */
export const MOVE_PAD_SIZE = 140;

/** The blueprint's named context-button size in design px. */
export const CONTEXT_BUTTON_SIZE = 120;

/** The blueprint's named hand-pump size in design px. */
export const PUMP_SIZE = 120;

/**
 * The blueprint's named tool-card size in design px. This is the art card's
 * authored size, drawn inside the 120 px belt slot it belongs to.
 */
export const TOOL_CARD_SIZE = 112;

/**
 * Every target, in declaration order.
 *
 * The pads sit in the left third; the belt slots, pump, and context button
 * stack down the right column in zones that never show two stacked controls
 * at once; the blueprint slots, tower, truck, wrench, cart, and recap targets
 * hold the middle; the lava-front aim band is wide so a tap always aims.
 */
export const TARGET_RECTS: Readonly<Record<RescueTargetId, TargetRect>> = {
  'pad-left': rect(20, 560, MOVE_PAD_SIZE, MOVE_PAD_SIZE),
  'pad-right': rect(180, 560, MOVE_PAD_SIZE, MOVE_PAD_SIZE),
  'context-button': rect(1128, 584, CONTEXT_BUTTON_SIZE, CONTEXT_BUTTON_SIZE),
  pump: rect(1128, 444, PUMP_SIZE, PUMP_SIZE),
  'belt-slot-1': rect(1128, 40, 120, 120),
  'belt-slot-2': rect(1128, 180, 120, 120),
  'belt-slot-3': rect(1128, 320, 120, 120),
  // The blueprint slot row: wheels, hose, tank, pump, left to right.
  'slot-wheels': rect(380, 320, 120, 120),
  'slot-hose': rect(540, 320, 120, 120),
  'slot-tank': rect(700, 320, 120, 120),
  'slot-pump': rect(860, 320, 120, 120),
  'water-tower': rect(560, 100, 160, 160),
  'hose-end': rect(760, 480, 120, 120),
  // The wow targets: the mountain the child taps and the lava-front aim band.
  mountain: rect(860, 40, 240, 200),
  'lava-front': rect(360, 300, 560, 260),
  // Travel and bench targets.
  // The cart waits on the village road in the foreground band, not on the ridge.
  cart: rect(540, 470, 240, 180),
  truck: rect(460, 280, 300, 220),
  'truck-pump': rect(800, 380, 120, 120),
  wrench: rect(680, 440, 140, 140),
  // Chrome: the quest scroll along the top, the recap continue, the badge.
  'quest-strip': rect(20, 20, 360, 120),
  'recap-continue': rect(540, 420, 200, 200),
  badge: rect(620, 280, 180, 180),
};

/** Declared target IDs in declaration order. */
export const TARGET_IDS: readonly RescueTargetId[] = Object.keys(
  TARGET_RECTS,
) as RescueTargetId[];

/** True when an untrusted ID names a declared target. */
export const isRescueTargetId = (id: string): id is RescueTargetId =>
  Object.hasOwn(TARGET_RECTS, id);