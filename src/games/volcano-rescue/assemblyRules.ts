/**
 * Pure assembly rules for the fire-truck blueprint (BR-RESCUE-05, CK-5).
 *
 * The scene's drag controller asks these functions what a release means; every
 * answer is a plain value, so the whole part-and-slot decision is unit-tested
 * without Phaser. The module owns the `PartKind` vocabulary — exactly the four
 * parts the design pins — plus the 4x4 decision table (each part snaps only to
 * its matching slot and wobbles on every other one), the glow targeting, and
 * the completeness fold. A wobble is always decided here with ZERO state
 * change; the machine owns acceptance, the scene authors the wobble tween.
 */

import type { StoryState } from './storyState';

/** The four fire-truck parts, in the blueprint's authored order. */
export const PART_KINDS = ['wheels', 'hose', 'tank', 'pump'] as const;

/** One fire-truck part; the save schema reads this for validation. */
export type PartKind = (typeof PART_KINDS)[number];

/** The assembly fields a drop decision reads. */
export type AssemblyView = Pick<StoryState, 'beat' | 'parts' | 'placedParts'>;

/**
 * The collected-parts fields the draggable fold reads.
 *
 * The belt shares this narrower view (`BeltView` aliases it), so every module
 * that asks "what may the child drag?" delegates to the same fold instead of
 * restating it.
 */
export type DraggableView = Pick<StoryState, 'parts' | 'placedParts'>;

/** What a release on one blueprint slot means. */
export type SlotDecision = { kind: 'snap'; slot: PartKind } | { kind: 'wobble' };

/**
 * The 4x4 decision table: row = part, entry = the ONLY slot that snaps it.
 * A correct release returns a snap; anything else wobbles with no state change.
 */
const MATCHING_SLOT: Readonly<Record<PartKind, PartKind>> = {
  wheels: 'wheels',
  hose: 'hose',
  tank: 'tank',
  pump: 'pump',
};

/** True when this part kind belongs on this slot kind (row entry lookup). */
export const slotAcceptsPart = (slot: PartKind, part: PartKind): boolean =>
  MATCHING_SLOT[part] === slot;

/**
 * Decides one released part against one slot.
 *
 * A part that is not collected, or is already placed, or does not match the
 * slot, wobbles — and the decision carries no state change in any wobble case
 * (TC-RESCUE-09): collected parts and assembly progress stay identical after
 * the failed drop.
 */
export const dropOnSlot = (
  view: AssemblyView,
  part: PartKind,
  slot: PartKind,
): SlotDecision => {
  if (!view.parts.includes(part) || view.placedParts[part] === true) {
    return { kind: 'wobble' };
  }
  return slotAcceptsPart(slot, part) ? { kind: 'snap', slot } : { kind: 'wobble' };
};

/** True once all four parts sit in their matching slots. */
export const isAssembled = (placedParts: Partial<Record<PartKind, true>>): boolean =>
  PART_KINDS.every((part) => placedParts[part] === true);

/** The parts the child may drag right now: collected and not yet placed. */
export const draggableParts = (view: DraggableView): PartKind[] =>
  PART_KINDS.filter((part) => view.parts.includes(part) && view.placedParts[part] !== true);

/** The first collectable part with no placement yet, in authored order. */
export const nextPartToPlace = (view: AssemblyView): PartKind | undefined =>
  draggableParts(view)[0];

/**
 * The slot the blueprint should glow for one dragged part.
 *
 * The glow always targets the part's own slot, so the guide can never point
 * the child at a wobble (BR-RESCUE-15).
 */
export const glowSlotFor = (part: PartKind): PartKind => MATCHING_SLOT[part];