import { describe, expect, it } from 'vitest';

import { TOOL_CARD_SIZE } from '../content/targets';
import type { BeltView } from '../toolBeltRules';
import {
  BELT_DEPTH,
  BELT_SLOT_IDS,
  TOOLBOX_RECT,
  beltCardSpecs,
  beltGuideRect,
  beltSlotRect,
} from './toolBeltData';
import { rectCenter } from './targetGeometry';

/**
 * The belt layout and its drag-rect geometry (CK-5, CK-16).
 *
 * Cards exist only when the state's part fold says so: three belt slots plus
 * the toolbox pump. The guide projection uses the contract's FIT math, and
 * every slot keeps the blueprint's 120 px target with the 112 px art card.
 */

const view = (parts: BeltView['parts'], placed: BeltView['placedParts'] = {}): BeltView => ({
  parts,
  placedParts: placed,
});

describe('the belt slot table', () => {
  it('keeps three 120 px slots above the blueprint card size', () => {
    expect(BELT_SLOT_IDS).toHaveLength(3);
    for (let index = 0; index < BELT_SLOT_IDS.length; index += 1) {
      const rect = beltSlotRect(index);
      expect(rect.width).toBe(120);
      expect(rect.height).toBe(120);
    }
    expect(TOOL_CARD_SIZE).toBe(112);
    expect(TOOL_CARD_SIZE).toBeLessThan(120);
    expect(BELT_DEPTH).toBeGreaterThan(0);
  });

  it('projects a belt slot to at least 96 CSS px at the 1024x768 reference', () => {
    const canvasRect = { x: 0, y: 0, width: 1024, height: 768 };
    const rect = beltGuideRect(0, canvasRect);

    expect(rect.x).toBeCloseTo(902.4, 5);
    expect(rect.y).toBeCloseTo(128, 5);
    expect(rect.width).toBe(96);
    expect(rect.height).toBe(96);
  });
});

describe('the card set derived from the state', () => {
  it('places the three trail parts in belt order', () => {
    const specs = beltCardSpecs(view(['wheels', 'hose', 'tank']));

    expect(specs).toHaveLength(3);
    specs.forEach((spec, index) => {
      const center = rectCenter(beltSlotRect(index));
      expect(spec.part).toBe((['wheels', 'hose', 'tank'] as const)[index]);
      expect({ x: spec.x, y: spec.y }).toEqual(center);
      expect(spec.home).toBe('belt');
    });
  });

  it('shows the collected pump in the toolbox, never on the belt', () => {
    const specs = beltCardSpecs(view(['wheels', 'hose', 'tank', 'pump']));

    const pump = specs.find((spec) => spec.part === 'pump');
    expect(pump).toEqual({
      part: 'pump',
      x: rectCenter(TOOLBOX_RECT).x,
      y: rectCenter(TOOLBOX_RECT).y,
      home: 'toolbox',
    });
    expect(specs.filter((spec) => spec.home === 'belt')).toHaveLength(3);
  });

  it('drops a placed part from the cards, with no view-owned state', () => {
    const specs = beltCardSpecs(view(['wheels', 'hose', 'tank'], { wheels: true }));

    expect(specs.map((spec) => spec.part)).toEqual(['hose', 'tank']);
  });

  it('shows no card before the trail collection starts', () => {
    expect(beltCardSpecs(view([], {}))).toEqual([]);
  });
});