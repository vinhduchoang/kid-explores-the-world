import { describe, expect, it } from 'vitest';

import { afterChapterOne, run } from './__fixtures__/storyFixtures';
import {
  BELT_CAPACITY,
  autoCollect,
  beltContents,
  beltSlotOf,
  draggablePartsFor,
  toolboxContents,
  type BeltView,
} from './toolBeltRules';

/**
 * Tool-belt rules (BR-RESCUE-05 half): three slots, auto-collect with a
 * single pop, the pump waiting in the toolbox, and the draggable set per
 * progress.
 */

describe('the belt', () => {
  it('pins the three slots and collects only trail parts', () => {
    expect(BELT_CAPACITY).toBe(3);
    expect(beltContents({ parts: [], placedParts: {} })).toEqual([]);
  });

  it('auto-collects each trail part exactly once with a pop', () => {
    let belt: readonly ('wheels' | 'hose' | 'tank' | 'pump')[] = [];
    const first = autoCollect(belt, 'wheels');
    expect(first).toEqual({ belt: ['wheels'], popped: true });

    belt = first.belt;
    expect(autoCollect(belt, 'wheels')).toEqual({ belt: ['wheels'], popped: false });
    expect(autoCollect(belt, 'pump')).toEqual({ belt: ['wheels'], popped: false });
  });

  it('never exceeds the three slots', () => {
    let belt: readonly ('wheels' | 'hose' | 'tank' | 'pump')[] = [];
    for (const part of ['wheels', 'hose', 'tank'] as const) {
      belt = autoCollect(belt, part).belt;
    }

    expect(belt).toHaveLength(3);
    expect(autoCollect(belt, 'pump')).toEqual({ belt: [...belt], popped: false });
  });
});

describe('belt contents across the repair chapter', () => {
  it('lists collected unplaced parts and frees a slot once placed', () => {
    const view: BeltView = { parts: ['wheels', 'hose', 'tank'], placedParts: { wheels: true } };

    expect(beltContents(view)).toEqual(['hose', 'tank']);
    expect(beltSlotOf(view, 'hose')).toBe(0);
    expect(beltSlotOf(view, 'wheels')).toBe(-1);
  });

  it('keeps the pump in the toolbox until it is placed', () => {
    const view: BeltView = { parts: ['wheels', 'hose', 'tank', 'pump'], placedParts: {} };
    const pumpPlaced: BeltView = { ...view, placedParts: { pump: true } };

    expect(beltContents(view)).toEqual(['wheels', 'hose', 'tank']);
    expect(toolboxContents(view)).toEqual(['pump']);
    expect(toolboxContents(pumpPlaced)).toEqual([]);
  });

  it('derives the draggable set from the real machine progression', () => {
    const state = run(afterChapterOne(), [
      { type: 'partCollected', part: 'wheels' },
      { type: 'partCollected', part: 'hose' },
      { type: 'partCollected', part: 'tank' },
      { type: 'wrenchFound' },
    ]).state;

    expect(beltContents(state)).toEqual(['wheels', 'hose', 'tank']);
    expect(toolboxContents(state)).toEqual(['pump']);
    expect(draggablePartsFor(state)).toEqual(['wheels', 'hose', 'tank', 'pump']);
  });
});