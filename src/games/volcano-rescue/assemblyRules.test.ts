import { describe, expect, it } from 'vitest';

import { afterChapterOne, run } from './__fixtures__/storyFixtures';
import {
  PART_KINDS,
  draggableParts,
  dropOnSlot,
  glowSlotFor,
  isAssembled,
  nextPartToPlace,
  slotAcceptsPart,
  type AssemblyView,
} from './assemblyRules';

/**
 * The 4x4 part/slot decision table (CK-5, BR-RESCUE-05).
 *
 * Each part kind snaps only to its matching blueprint slot and wobbles on
 * every other slot; a wobble decision changes NO state, so the collected
 * parts and the assembly progress stay identical after a failed drop.
 */

/** A mid-assembly view: everything collected, nothing placed. */
const midAssemblyView = (): AssemblyView => ({
  beat: 'ch2-assembly',
  parts: ['wheels', 'hose', 'tank', 'pump'],
  placedParts: {},
});

describe('the 4x4 decision table', () => {
  it.each([
    ['wheels', 'wheels'],
    ['hose', 'hose'],
    ['tank', 'tank'],
    ['pump', 'pump'],
  ] as const)('snaps %s only onto its matching slot', (part, slot) => {
    expect(slotAcceptsPart(slot, part)).toBe(true);
    expect(dropOnSlot(midAssemblyView(), part, slot)).toEqual({ kind: 'snap', slot });
  });

  it.each([
    ['wheels', 'hose'],
    ['wheels', 'tank'],
    ['wheels', 'pump'],
    ['hose', 'wheels'],
    ['hose', 'tank'],
    ['hose', 'pump'],
    ['tank', 'wheels'],
    ['tank', 'hose'],
    ['tank', 'pump'],
    ['pump', 'wheels'],
    ['pump', 'hose'],
    ['pump', 'tank'],
  ] as const)('wobbles %s on the %s slot (12 of 16 cells)', (part, slot) => {
    expect(slotAcceptsPart(slot, part)).toBe(false);
    expect(dropOnSlot(midAssemblyView(), part, slot)).toEqual({ kind: 'wobble' });
  });
});

describe('a wobble changes no state', () => {
  it('keeps collected parts and placed progress identical after the drop', () => {
    const view = midAssemblyView();
    const before = JSON.stringify(view);

    for (const part of PART_KINDS) {
      for (const slot of PART_KINDS) {
        dropOnSlot(view, part, slot);
      }
    }
    expect(JSON.stringify(view)).toBe(before);
  });

  it('wobbles a part that is not collected yet', () => {
    expect(
      dropOnSlot({ ...midAssemblyView(), parts: [] }, 'wheels', 'wheels'),
    ).toEqual({ kind: 'wobble' });
  });

  it('wobbles a part that is already placed, never a second snap', () => {
    expect(
      dropOnSlot({ ...midAssemblyView(), placedParts: { wheels: true } }, 'wheels', 'wheels'),
    ).toEqual({ kind: 'wobble' });
  });
});

describe('assembly completeness and glow targeting', () => {
  it('is complete only when all four parts are placed', () => {
    expect(isAssembled({})).toBe(false);
    expect(isAssembled({ wheels: true, hose: true, tank: true })).toBe(false);
    expect(isAssembled({ wheels: true, hose: true, tank: true, pump: true })).toBe(true);
  });

  it('glows the part matching slot, in the authored order', () => {
    expect(PART_KINDS).toEqual(['wheels', 'hose', 'tank', 'pump']);
    for (const part of PART_KINDS) {
      expect(glowSlotFor(part)).toBe(part);
    }
  });

  it('names the next part to place from the collected unplaced set', () => {
    const view = midAssemblyView();
    expect(nextPartToPlace(view)).toBe('wheels');
    expect(
      nextPartToPlace({ ...view, placedParts: { wheels: true, hose: true } }),
    ).toBe('tank');
  });

  it('derives the draggable set from the real machine progression', () => {
    const state = run(afterChapterOne(), [
      { type: 'partCollected', part: 'wheels' },
      { type: 'partCollected', part: 'hose' },
      { type: 'partCollected', part: 'tank' },
      { type: 'wrenchFound' },
      { type: 'partPlaced', part: 'wheels' },
    ]).state;

    expect(draggableParts(state)).toEqual(['hose', 'tank', 'pump']);
  });
});