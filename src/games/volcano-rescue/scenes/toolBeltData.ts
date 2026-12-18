/**
 * Pure tool-belt layout: slot rects, card spots, and the guide's projection.
 *
 * The belt's contents come from `toolBeltRules`; this module only turns them
 * into authored design-space positions and viewport rects. It holds no Phaser
 * import, so the drag-rect geometry is unit-tested without a canvas (CK-16).
 */

import type { TargetRect } from '../../../platform/contract';
import type { PartKind } from '../assemblyRules';
import { TARGET_RECTS } from '../content/targets';
import { beltContents, toolboxContents, type BeltView } from '../toolBeltRules';
import { rectCenter, targetViewportRect } from './targetGeometry';

/** The three belt slot targets, top to bottom in the right column. */
export const BELT_SLOT_IDS = ['belt-slot-1', 'belt-slot-2', 'belt-slot-3'] as const;

/** Paint order: cards sit above the movement pads and blueprint ghosts. */
export const BELT_DEPTH = 30;

/** Authored card motions: the pop is decorative, snap and wobble are functional. */
export const CARD_POP_MS = 180;
export const CARD_SNAP_MS = 140;
export const CARD_WOBBLE_MS = 220;

/** The toolbox card reuses the hand-pump slot while chapter 2 is playing. */
export const TOOLBOX_RECT: TargetRect = TARGET_RECTS.pump;

/** One card the belt should show, at its authored resting spot. */
export type BeltCardSpec = {
  part: PartKind;
  x: number;
  y: number;
  home: 'belt' | 'toolbox';
};

/** The authored rect of one belt slot. */
export const beltSlotRect = (index: number): TargetRect => TARGET_RECTS[BELT_SLOT_IDS[index]];

/** The belt and toolbox cards derived from the committed state, in order. */
export const beltCardSpecs = (view: BeltView): BeltCardSpec[] => {
  const belt = beltContents(view).map((part, index) => {
    const center = rectCenter(beltSlotRect(index));
    return { part, x: center.x, y: center.y, home: 'belt' as const };
  });
  const toolbox = toolboxContents(view).map((part) => {
    const center = rectCenter(TOOLBOX_RECT);
    return { part, x: center.x, y: center.y, home: 'toolbox' as const };
  });
  return [...belt, ...toolbox];
};

/** The viewport rect of one belt slot, for the DOM guide's pulse. */
export const beltGuideRect = (index: number, canvasRect: TargetRect): TargetRect =>
  targetViewportRect(BELT_SLOT_IDS[index], canvasRect);