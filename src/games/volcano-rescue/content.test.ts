import { describe, expect, it } from 'vitest';

import { getWord } from '../../platform/content/lexicon';
import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  EXPECTED_CRITICAL_STEPS,
  EXPECTED_MOMENTS,
  EXPECTED_WORD_IDS,
  FOUR_THREE_FIT_SCALE,
  MIN_TOUCH_TARGET_CSS_PX,
  NAMED_TARGET_SIZES,
  NAMED_TOOL_CARD_SIZE,
} from './__fixtures__/contentExpectations';
import {
  RESCUE_CONTENT,
  RESCUE_LINES,
  RESCUE_STEPS,
  RESCUE_TARGETS,
  RESCUE_WORD_IDS,
  RESCUE_WORD_LINES,
  TOOL_CARD_SIZE,
  WORD_MOMENTS,
} from './content';
import * as wordsModule from './content/words';

/**
 * Content lint for the authored surface (CK-8, CK-13, CK-16, CK-38,
 * BR-RESCUE-07, BR-RESCUE-19): bilingual lines, resolvable step and drag
 * references, the word-moment mapping, the named target sizes, and the
 * eruption narration's woken wording.
 */

/** Every authored line, story and word card alike. */
const ALL_LINES = { ...RESCUE_LINES, ...RESCUE_WORD_LINES };

describe('words: the shared lexicon IDs', () => {
  it('declares exactly the six design IDs in order, without duplicates', () => {
    expect([...RESCUE_WORD_IDS]).toEqual([...EXPECTED_WORD_IDS]);
    expect(new Set(RESCUE_WORD_IDS).size).toBe(6);
  });

  it('exports ID literals only, never word-entry records (centralization)', () => {
    expect(Object.keys(wordsModule)).toEqual(['RESCUE_WORD_IDS']);
    for (const wordId of RESCUE_WORD_IDS) {
      expect(typeof wordId).toBe('string');
    }
  });

  it('resolves every word ID to exactly one shared WordEntry with a card picture', () => {
    for (const wordId of RESCUE_WORD_IDS) {
      const entry = getWord(wordId);
      if (entry === undefined) throw new Error(`missing lexicon entry: ${wordId}`);
      expect(entry.id).toBe(wordId);
      expect(entry.image, wordId).toBe(`/assets/words/${wordId}.svg`);
    }
  });
});

describe('lines: bilingual completeness and the eruption wording', () => {
  it('gives every line non-empty display and mother text', () => {
    for (const [lineId, line] of Object.entries(ALL_LINES)) {
      expect(line.display.trim(), `${lineId}.display`).not.toBe('');
      expect(line.mother.trim(), `${lineId}.mother`).not.toBe('');
    }
  });

  it('keeps optional helper and repeat text complete', () => {
    for (const [lineId, line] of Object.entries(ALL_LINES)) {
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
    for (const [lineId, line] of Object.entries(ALL_LINES)) {
      for (const wordId of line.keyWords ?? []) {
        expect(RESCUE_WORD_IDS, `${lineId}.${wordId}`).toContain(wordId);
      }
    }
  });

  it('uses the woken wording and never derives the eruption from the dynamite', () => {
    expect(RESCUE_LINES.ch1Eruption.display).toMatch(
      /The blast woke the mountain, and trapped gas pushed the lava up\./,
    );
    for (const [lineId, line] of Object.entries(ALL_LINES)) {
      const text = `${line.display} ${line.mother}`;
      expect(text, lineId).not.toMatch(/dynamite\s+(made|makes|created?|causes?|started)/i);
      expect(text, lineId).not.toMatch(/(made|makes)\s+the volcano (erupt|explode)/i);
    }
  });

  it('keeps everyone unhurt: no line describes an injury or a destroyed house (CK-40)', () => {
    for (const [lineId, line] of Object.entries(ALL_LINES)) {
      const text = `${line.display} ${line.mother}`;
      expect(text, lineId).not.toMatch(/\b(hurt|injured|killed|burned|destroyed|dead)\b/i);
    }
  });
});

describe('steps: guide prompts', () => {
  it('has unique step IDs and only tap, drag, or hold actions', () => {
    const stepIds = RESCUE_STEPS.map((step) => step.id);
    expect(new Set(stepIds).size).toBe(stepIds.length);
    for (const step of RESCUE_STEPS) {
      expect(['tap', 'drag', 'hold']).toContain(step.action);
    }
  });

  it('resolves every step line, target, and drag destination', () => {
    for (const step of RESCUE_STEPS) {
      expect(Object.hasOwn(ALL_LINES, step.lineId), step.id).toBe(true);
      expect(Object.hasOwn(RESCUE_TARGETS, step.targetId), step.id).toBe(true);
      if (step.dragToId !== undefined) {
        expect(Object.hasOwn(RESCUE_TARGETS, step.dragToId), step.id).toBe(true);
      }
    }
  });

  it('demonstrates a destination for every drag step and none for taps or holds', () => {
    for (const step of RESCUE_STEPS) {
      if (step.action === 'drag') {
        expect(step.dragToId, step.id).toBeDefined();
      } else {
        expect(step.dragToId, step.id).toBeUndefined();
      }
    }
  });

  it('marks exactly the authored critical steps (BR-RESCUE-15)', () => {
    const criticalIds = RESCUE_STEPS.filter((step) => step.critical).map((step) => step.id);
    expect(criticalIds).toEqual([...EXPECTED_CRITICAL_STEPS]);
  });
});

describe('word moments: the design action mapping', () => {
  it('maps exactly the six words to the six authored triggers', () => {
    const moments = Object.values(WORD_MOMENTS).flat();
    expect(moments.map(({ wordId, trigger }) => ({ wordId, trigger }))).toEqual([
      ...EXPECTED_MOMENTS,
    ]);
    expect(new Set(moments.map((moment) => moment.wordId)).size).toBe(6);
  });

  it('distributes the moments 1 / 3 / 2 across the three chapters', () => {
    expect(Object.values(WORD_MOMENTS).map((moments) => moments.length)).toEqual([1, 3, 2]);
  });

  it('resolves every moment line and embeds its word in that line', () => {
    for (const moment of Object.values(WORD_MOMENTS).flat()) {
      expect(Object.hasOwn(RESCUE_WORD_LINES, moment.lineId), moment.wordId).toBe(true);
      expect(RESCUE_WORD_LINES[moment.lineId].keyWords, moment.wordId).toContain(
        moment.wordId,
      );
    }
  });
});

describe('targets: named sizes and reach', () => {
  it('matches the blueprint named sizes: pads 140, context 120, pump 120', () => {
    for (const [id, width, height] of NAMED_TARGET_SIZES) {
      expect(RESCUE_TARGETS[id].width, `${id} width`).toBe(width);
      expect(RESCUE_TARGETS[id].height, `${id} height`).toBe(height);
    }
    expect(TOOL_CARD_SIZE).toBe(NAMED_TOOL_CARD_SIZE);
  });

  it('keeps every touchable rect at least 120 design px inside the surface', () => {
    for (const [id, rect] of Object.entries(RESCUE_TARGETS)) {
      expect(rect.width, `${id} width`).toBeGreaterThanOrEqual(120);
      expect(rect.height, `${id} height`).toBeGreaterThanOrEqual(120);
      expect(rect.x, id).toBeGreaterThanOrEqual(0);
      expect(rect.y, id).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width, id).toBeLessThanOrEqual(DESIGN_WIDTH);
      expect(rect.y + rect.height, id).toBeLessThanOrEqual(DESIGN_HEIGHT);
      expect(rect.width * FOUR_THREE_FIT_SCALE, `${id} width @4:3`).toBeGreaterThanOrEqual(
        MIN_TOUCH_TARGET_CSS_PX,
      );
      expect(rect.height * FOUR_THREE_FIT_SCALE, `${id} height @4:3`).toBeGreaterThanOrEqual(
        MIN_TOUCH_TARGET_CSS_PX,
      );
    }
  });
});

describe('content barrel: the shared GameContent shape', () => {
  it('packages the game id, every line, the steps, the targets, and no URL', () => {
    expect(RESCUE_CONTENT.gameId).toBe('volcano-rescue');
    expect(RESCUE_CONTENT.lines).toEqual({ ...ALL_LINES });
    expect(RESCUE_CONTENT.steps).toEqual([...RESCUE_STEPS]);
    expect(RESCUE_CONTENT.targetIds).toEqual(Object.keys(RESCUE_TARGETS));
    expect(JSON.stringify(RESCUE_CONTENT)).not.toMatch(/https?:\/\//i);
  });
});