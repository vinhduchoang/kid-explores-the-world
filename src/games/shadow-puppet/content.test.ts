import { describe, expect, it } from 'vitest';

import {
  DETENT_HINT_ANCHORS,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  EXPECTED_MOMENTS,
  EXPECTED_WORD_IDS,
  FOUR_THREE_FIT_SCALE,
  MIN_TOUCH_TARGET_CSS_PX,
  NAMED_TARGET_SIZES,
} from './__fixtures__/contentExpectations';
import {
  type ShadowTargetId,
  SHADOW_CONTENT,
  SHADOW_LINES,
  SHADOW_STEPS,
  SHADOW_TARGETS,
  SHADOW_WORD_IDS,
  WORD_MOMENTS,
} from './content';
import * as wordsModule from './content/words';
import { GEOMETRY } from './projection';

/**
 * Content lint for the authored surface: bilingual lines, resolvable step and
 * drag references, word moments, named target sizes, and the guide hints
 * cross-pinned to the projection's `GEOMETRY` (HR-4, HR-5, HR-10).
 */

/** Asserts one target's authored size, naming the ID on failure. */
const expectSize = (id: ShadowTargetId, width: number, height: number): void => {
  expect(SHADOW_TARGETS[id].width, `${id} width`).toBe(width);
  expect(SHADOW_TARGETS[id].height, `${id} height`).toBe(height);
};

/** The centre of one target rect, in design pixels. */
const centreOf = (id: ShadowTargetId): { x: number; y: number } => {
  const rect = SHADOW_TARGETS[id];
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
};

describe('words: the shared lexicon IDs', () => {
  it('declares exactly the six brief IDs in order, without duplicates', () => {
    expect([...SHADOW_WORD_IDS]).toEqual([...EXPECTED_WORD_IDS]);
    expect(new Set(SHADOW_WORD_IDS).size).toBe(6);
  });

  it('exports ID literals only, never word-entry records (CK-13)', () => {
    expect(Object.keys(wordsModule)).toEqual(['SHADOW_WORD_IDS']);
    for (const wordId of SHADOW_WORD_IDS) {
      expect(typeof wordId).toBe('string');
    }
  });
});

describe('lines: bilingual completeness', () => {
  it('gives every line non-empty display and mother text', () => {
    for (const [lineId, line] of Object.entries(SHADOW_LINES)) {
      expect(line.display.trim(), `${lineId}.display`).not.toBe('');
      expect(line.mother.trim(), `${lineId}.mother`).not.toBe('');
    }
  });

  it('keeps optional helper and repeat text complete', () => {
    for (const [lineId, line] of Object.entries(SHADOW_LINES)) {
      if (line.helper !== undefined) {
        expect(line.helper.trim(), `${lineId}.helper`).not.toBe('');
      }
      if (line.repeat !== undefined) {
        expect(line.repeat.display.trim(), `${lineId}.repeat.display`).not.toBe('');
        expect(line.repeat.mother.trim(), `${lineId}.repeat.mother`).not.toBe('');
      }
    }
  });

  it('references only the six shared word IDs in key words', () => {
    for (const [lineId, line] of Object.entries(SHADOW_LINES)) {
      for (const wordId of line.keyWords ?? []) {
        expect(SHADOW_WORD_IDS, `${lineId}.${wordId}`).toContain(wordId);
      }
    }
  });
});

describe('steps: guide prompts', () => {
  it('has unique step IDs and only tap or drag actions', () => {
    const stepIds = SHADOW_STEPS.map((step) => step.id);
    expect(new Set(stepIds).size).toBe(stepIds.length);
    for (const step of SHADOW_STEPS) {
      expect(['tap', 'drag']).toContain(step.action);
    }
  });

  it('resolves every step line, target, and drag destination', () => {
    for (const step of SHADOW_STEPS) {
      expect(Object.hasOwn(SHADOW_LINES, step.lineId), step.id).toBe(true);
      expect(Object.hasOwn(SHADOW_TARGETS, step.targetId), step.id).toBe(true);
      if (step.dragToId !== undefined) {
        expect(Object.hasOwn(SHADOW_TARGETS, step.dragToId), step.id).toBe(true);
      }
    }
  });

  it('demonstrates a destination for every drag step and none for taps', () => {
    for (const step of SHADOW_STEPS) {
      if (step.action === 'drag') {
        expect(step.dragToId, step.id).toBeDefined();
      } else {
        expect(step.dragToId, step.id).toBeUndefined();
      }
    }
  });

  it('marks exactly the four critical steps: lamp, first shadow, first size match, bell', () => {
    const criticalIds = SHADOW_STEPS.filter((step) => step.critical).map((step) => step.id);
    expect(criticalIds).toEqual(['m1-lamp', 'm1-moon', 'm3-moon-size', 'm3-bell']);
  });

  it('names each mission-3 size target in its own step line', () => {
    const sizeSteps = SHADOW_STEPS.filter(
      (step) => step.id.startsWith('m3-') && step.id.endsWith('-size'),
    );

    expect(sizeSteps.map((step) => [step.id, step.lineId])).toEqual([
      ['m3-moon-size', 'm3MoonSizePrompt'],
      ['m3-bird-size', 'm3BirdSizePrompt'],
      ['m3-rabbit-size', 'm3RabbitSizePrompt'],
    ]);
  });
});

describe('word moments: the brief action mapping', () => {
  it('maps exactly the six words to the six actions', () => {
    const moments = Object.values(WORD_MOMENTS).flat();
    expect(moments.map(({ wordId, trigger }) => ({ wordId, trigger }))).toEqual([
      ...EXPECTED_MOMENTS,
    ]);
    expect(new Set(moments.map((moment) => moment.wordId)).size).toBe(6);
  });

  it('distributes the moments 2 / 3 / 1 across the three missions', () => {
    expect(Object.values(WORD_MOMENTS).map((moments) => moments.length)).toEqual([2, 3, 1]);
  });

  it('resolves every moment line and embeds its word in that line', () => {
    for (const moment of Object.values(WORD_MOMENTS).flat()) {
      expect(Object.hasOwn(SHADOW_LINES, moment.lineId), moment.wordId).toBe(true);
      expect(SHADOW_LINES[moment.lineId].keyWords, moment.wordId).toContain(moment.wordId);
    }
  });
});

describe('targets: named sizes and reach', () => {
  it('matches the named design-pixel sizes', () => {
    for (const [id, width, height] of NAMED_TARGET_SIZES) {
      expectSize(id, width, height);
    }
  });

  it('anchors every detent hint to the projection geometry', () => {
    const hintIds = DETENT_HINT_ANCHORS.map(([id]) => id);
    expect(new Set(hintIds).size, 'one anchor per hint').toBe(9);

    for (const [id, rail, detent] of DETENT_HINT_ANCHORS) {
      expect(centreOf(id).x, `${id} x`).toBe(GEOMETRY.detents[detent]);
      expect(centreOf(id).y, `${id} y`).toBe(GEOMETRY.rails[rail]);
    }
  });

  it('centres the stand on the projection lamp point', () => {
    expect(centreOf('stand')).toEqual(GEOMETRY.lamp);
  });

  it('keeps every target at least 120 design px in both dimensions', () => {
    for (const [id, rect] of Object.entries(SHADOW_TARGETS)) {
      expect(rect.width, `${id} width`).toBeGreaterThanOrEqual(120);
      expect(rect.height, `${id} height`).toBeGreaterThanOrEqual(120);
    }
  });

  it('keeps every target inside the 1280x720 design surface', () => {
    for (const [id, rect] of Object.entries(SHADOW_TARGETS)) {
      expect(rect.x, id).toBeGreaterThanOrEqual(0);
      expect(rect.y, id).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width, id).toBeLessThanOrEqual(DESIGN_WIDTH);
      expect(rect.y + rect.height, id).toBeLessThanOrEqual(DESIGN_HEIGHT);
    }
  });

  it('renders every target at least 96 CSS px at the 4:3 reference', () => {
    for (const [id, rect] of Object.entries(SHADOW_TARGETS)) {
      expect(rect.width * FOUR_THREE_FIT_SCALE, `${id} width`).toBeGreaterThanOrEqual(
        MIN_TOUCH_TARGET_CSS_PX,
      );
      expect(rect.height * FOUR_THREE_FIT_SCALE, `${id} height`).toBeGreaterThanOrEqual(
        MIN_TOUCH_TARGET_CSS_PX,
      );
    }
  });
});

describe('content barrel: the shared GameContent shape', () => {
  it('packages the game id, lines, steps, and target ids', () => {
    expect(SHADOW_CONTENT.gameId).toBe('shadow-puppet');
    expect(SHADOW_CONTENT.lines).toBe(SHADOW_LINES);
    expect(SHADOW_CONTENT.steps).toEqual([...SHADOW_STEPS]);
    expect(SHADOW_CONTENT.targetIds).toEqual(Object.keys(SHADOW_TARGETS));
  });
});