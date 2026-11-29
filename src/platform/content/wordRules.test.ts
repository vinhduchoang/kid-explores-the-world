import { describe, expect, it } from 'vitest';

import {
  compareStrings,
  findDuplicateValues,
  TARGET_WORD_MAX,
  TARGET_WORD_MIN,
} from './wordRules';

describe('target-word band (BR-13)', () => {
  it('allows six to eight target words per game', () => {
    expect(TARGET_WORD_MIN).toBe(6);
    expect(TARGET_WORD_MAX).toBe(8);
  });
});

describe('findDuplicateValues', () => {
  it('returns no duplicates for an empty or unique list', () => {
    expect(findDuplicateValues([])).toEqual([]);
    expect(findDuplicateValues(['magma', 'lava', 'rock'])).toEqual([]);
  });

  it('returns each repeated value once, in first-duplicate order', () => {
    expect(findDuplicateValues(['rock', 'lava', 'rock', 'lava'])).toEqual(['rock', 'lava']);
  });

  it('reports a value repeated three times only once', () => {
    expect(findDuplicateValues(['boom', 'boom', 'boom'])).toEqual(['boom']);
  });

  it('orders by the repeat, not by the first occurrence', () => {
    // 'lava' repeats before 'rock', so it is reported first.
    expect(findDuplicateValues(['rock', 'lava', 'lava', 'rock'])).toEqual(['lava', 'rock']);
  });
});

describe('compareStrings', () => {
  it('reports equality as zero', () => {
    expect(compareStrings('volcano', 'volcano')).toBe(0);
  });

  it('orders by code unit, independent of host locale', () => {
    expect(compareStrings('apple', 'banana')).toBe(-1);
    expect(compareStrings('banana', 'apple')).toBe(1);
    // Locale-aware comparison would order 'a' before 'B'; code units put 'B' first.
    expect(compareStrings('B', 'a')).toBe(-1);
  });

  it('sorts folders into a stable code-unit order', () => {
    expect(['b', 'A', 'a'].toSorted(compareStrings)).toEqual(['A', 'a', 'b']);
  });
});