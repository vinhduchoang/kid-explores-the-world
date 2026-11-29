import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  DEFAULT_BIN,
  learn,
  predictBin,
  predictsWrong,
  type SortExample,
} from './classifier';
import { GUESS_PROBE, GUESS_PROBE_CORRECT_BIN, TEACH_TOYS } from './content/steps';

/**
 * The classifier is the lesson: a rule simple enough to be confidently wrong
 * and a correction that flips its next answer. These tests pin every branch
 * and the exact scripted probe, so "sometimes wrong" can never become random.
 */

/** The examples the live teach phase records for the four scripted toys. */
const SCRIPTED_EXAMPLES: SortExample[] = TEACH_TOYS.map((toy) => ({
  shape: toy.shape,
  color: toy.color,
  bin: toy.bin,
}));

const EXAMPLE = { shape: 'triangle', color: 'red', bin: 'A' } as const satisfies SortExample;

describe('classifier: deterministic default', () => {
  it('defaults to bin A with no examples, every time', () => {
    const first = predictBin([], GUESS_PROBE);

    expect(first).toEqual({ bin: DEFAULT_BIN, source: 'default', ruleExampleIndex: null });
    expect(predictBin([], GUESS_PROBE)).toEqual(first);
    expect(DEFAULT_BIN).toBe('A');
  });
});

describe('classifier: latest-lesson rule', () => {
  it('falls back to the most recent example when the shape is new', () => {
    const prediction = predictBin(SCRIPTED_EXAMPLES, GUESS_PROBE);

    expect(prediction.source).toBe('last-example');
    expect(prediction.bin).toBe(SCRIPTED_EXAMPLES.at(-1)?.bin);
    expect(prediction.ruleExampleIndex).toBe(SCRIPTED_EXAMPLES.length - 1);
  });

  it('prefers the most recent example with the same shape', () => {
    const examples: SortExample[] = [
      { shape: 'triangle', color: 'red', bin: 'A' },
      { shape: 'circle', color: 'blue', bin: 'B' },
      { shape: 'triangle', color: 'blue', bin: 'B' },
    ];

    expect(predictBin(examples, { shape: 'triangle', color: 'red' })).toMatchObject({
      bin: 'B',
      source: 'shape-match',
      ruleExampleIndex: 2,
    });
  });
});

describe('classifier: the designed wrong guess', () => {
  it('is confidently wrong after the scripted teach examples', () => {
    const prediction = predictBin(SCRIPTED_EXAMPLES, GUESS_PROBE);

    expect(prediction.bin).not.toBe(GUESS_PROBE_CORRECT_BIN);
    expect(predictsWrong(SCRIPTED_EXAMPLES, GUESS_PROBE, GUESS_PROBE_CORRECT_BIN)).toBe(true);
  });

  it('flips after the corrected triangle example is learned', () => {
    const corrected = learn(SCRIPTED_EXAMPLES, {
      ...GUESS_PROBE,
      bin: GUESS_PROBE_CORRECT_BIN,
    });
    const prediction = predictBin(corrected, GUESS_PROBE);

    expect(prediction.bin).toBe(GUESS_PROBE_CORRECT_BIN);
    expect(prediction.source).toBe('shape-match');
    expect(prediction.ruleExampleIndex).toBe(corrected.length - 1);
    expect(predictsWrong(corrected, GUESS_PROBE, GUESS_PROBE_CORRECT_BIN)).toBe(false);
  });
});

describe('classifier: purity and determinism', () => {
  it('appends without mutating the example history', () => {
    const before = [...SCRIPTED_EXAMPLES];
    const corrected = learn(SCRIPTED_EXAMPLES, EXAMPLE);

    expect(SCRIPTED_EXAMPLES).toEqual(before);
    expect(corrected).not.toBe(SCRIPTED_EXAMPLES);
    expect(corrected).toHaveLength(SCRIPTED_EXAMPLES.length + 1);
    expect(corrected.at(-1)).toEqual(EXAMPLE);
  });

  it('returns the same answer for the same inputs on every call', () => {
    const first = predictBin(SCRIPTED_EXAMPLES, GUESS_PROBE);

    for (let run = 0; run < 10; run += 1) {
      expect(predictBin(SCRIPTED_EXAMPLES, GUESS_PROBE)).toEqual(first);
    }
  });

  it('has no random or clock source in its implementation', () => {
    const source = readFileSync(
      join(process.cwd(), 'src', 'games', 'teach-cog', 'classifier.ts'),
      'utf8',
    );

    expect(source).not.toMatch(/Math\.random|Date\.now|crypto\.|performance\.now/);
  });
});