import { describe, expect, it } from 'vitest';

import {
  hasExactKeys,
  isPlainRecord,
  parseEntryMap,
  parseUniqueArray,
} from './saveGuard';

/**
 * The shared save-guard primitives (CK-24).
 *
 * Both story games validate their stored records with the same checks; this
 * suite pins the single contract owner they delegate to.
 */

/** A stand-in for a game's chapter or mission predicate. */
const isMission = (value: unknown): value is number =>
  typeof value === 'number' && [1, 2, 3].includes(value);

/** Stands in for a game's puppet key vocabulary. */
const isPuppet = (key: string): key is 'pup' | 'cat' => key === 'pup' || key === 'cat';

/** Stands in for a game's rail value vocabulary. */
const isRail = (value: unknown): value is 'high' | 'low' =>
  value === 'high' || value === 'low';

describe('plain-record guard', () => {
  it('accepts plain objects only, never arrays or scalars', () => {
    expect(isPlainRecord({})).toBe(true);
    expect(isPlainRecord({ v: 1 })).toBe(true);

    expect(isPlainRecord(null)).toBe(false);
    expect(isPlainRecord(undefined)).toBe(false);
    expect(isPlainRecord([])).toBe(false);
    expect(isPlainRecord('v1')).toBe(false);
    expect(isPlainRecord(1)).toBe(false);
    expect(isPlainRecord(() => undefined)).toBe(false);
  });
});

describe('exact-key guard', () => {
  /** Sorted pinned fields, shaped like a game's STORY_SAVE_KEYS list. */
  const SORTED_KEYS = ['beat', 'roundsDone', 'v'] as const;

  it('accepts a record with exactly the pinned keys', () => {
    expect(hasExactKeys({ beat: 'ch1', roundsDone: 1, v: 1 }, SORTED_KEYS)).toBe(true);
  });

  it('rejects an unknown extra key', () => {
    expect(hasExactKeys({ beat: 'ch1', roundsDone: 1, v: 1, extra: true }, SORTED_KEYS)).toBe(
      false,
    );
  });

  it('rejects a missing pinned key', () => {
    expect(hasExactKeys({ beat: 'ch1', roundsDone: 1 }, SORTED_KEYS)).toBe(false);
  });

  it('rejects key-count mismatches in either direction', () => {
    expect(hasExactKeys({}, SORTED_KEYS)).toBe(false);
    expect(hasExactKeys({ a: 1, b: 2, c: 3, d: 4 }, SORTED_KEYS)).toBe(false);
  });
});

describe('unique-array guard', () => {
  it('accepts an array of unique members and returns a detached copy', () => {
    const stored = [1, 3];
    const parsed = parseUniqueArray(stored, isMission);

    expect(parsed).toEqual([1, 3]);
    parsed?.push(2);
    expect(stored).toEqual([1, 3]);
  });

  it('rejects a duplicate member', () => {
    expect(parseUniqueArray([1, 1], isMission)).toBeUndefined();
  });

  it('rejects an unknown member or a non-array', () => {
    expect(parseUniqueArray([1, 4], isMission)).toBeUndefined();
    expect(parseUniqueArray('1,2', isMission)).toBeUndefined();
    expect(parseUniqueArray(null, isMission)).toBeUndefined();
  });
});

describe('entry-map guard', () => {
  it('accepts known keys and values and returns a detached copy', () => {
    const stored = { pup: 'high' };
    const parsed = parseEntryMap(stored, isPuppet, isRail);

    expect(parsed).toEqual({ pup: 'high' });
    if (parsed !== undefined) {
      parsed.cat = 'low';
    }
    expect(stored).toEqual({ pup: 'high' });
  });

  it('rejects an unknown key', () => {
    expect(parseEntryMap({ bird: 'high' }, isPuppet, isRail)).toBeUndefined();
  });

  it('rejects an unknown value', () => {
    expect(parseEntryMap({ pup: 'mid' }, isPuppet, isRail)).toBeUndefined();
  });

  it('rejects arrays and scalars', () => {
    expect(parseEntryMap(['high'], isPuppet, isRail)).toBeUndefined();
    expect(parseEntryMap(null, isPuppet, isRail)).toBeUndefined();
  });
});