/**
 * Pure tool-belt rules: the three slots, auto-collect, and draggable sets.
 *
 * The trail parts auto-collect into the three belt slots as the child walks;
 * the pump, opened by the wrench, waits in the toolbox instead. Every export
 * is a plain fold over the machine state, so the belt never needs a scene to
 * decide its contents and the belt UI can never drift from the machine.
 */

import { draggableParts, type DraggableView, type PartKind } from './assemblyRules';

/** The three belt slots the design pins (BR-RESCUE-05, CK-16's 112 cards). */
export const BELT_CAPACITY = 3;

/** The belt-relevant state slice; the assembly module owns this shape. */
export type BeltView = DraggableView;

/**
 * The belt's contents: collected trail parts that have not been placed yet,
 * in collection order. The pump is a toolbox part and never rides the belt.
 */
export const beltContents = (view: BeltView): PartKind[] =>
  view.parts.filter((part) => part !== 'pump' && view.placedParts[part] !== true);

/** The toolbox contents: the collected pump until it is placed. */
export const toolboxContents = (view: BeltView): PartKind[] =>
  view.parts.find((part) => part === 'pump') !== undefined &&
  view.placedParts.pump !== true
    ? ['pump']
    : [];

/**
 * Auto-collects one part into the belt.
 *
 * A part already in the belt, a full belt, or a toolbox part pops nothing,
 * so the auto-collect pop plays exactly once per collection.
 */
export const autoCollect = (
  belt: readonly PartKind[],
  part: PartKind,
): { belt: PartKind[]; popped: boolean } => {
  if (part === 'pump' || belt.length >= BELT_CAPACITY || belt.includes(part)) {
    return { belt: [...belt], popped: false };
  }
  return { belt: [...belt, part], popped: true };
};

/**
 * The parts the child may drag to the blueprint right now.
 *
 * The assembly module owns the fold; the belt delegates with the shared
 * `DraggableView` shape (`BeltView` aliases it), so the two rules can never
 * drift apart.
 */
export const draggablePartsFor = (view: BeltView): PartKind[] => draggableParts(view);

/** The belt slot index a collected part occupies, or -1 when not on the belt. */
export const beltSlotOf = (view: BeltView, part: PartKind): number =>
  beltContents(view).indexOf(part);