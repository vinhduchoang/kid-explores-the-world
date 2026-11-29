import { describe, expect, it } from 'vitest';

import {
  DUPLICATE_WORD_MANIFEST,
  FIVE_WORD_MANIFEST,
  INVALID_ACCENT_MANIFEST,
  INVALID_ID_MANIFEST,
  MISSING_FIELD_MANIFEST,
  NEGATIVE_VERSION_MANIFEST,
  NINE_WORD_MANIFEST,
  NON_BILINGUAL_TITLE_MANIFEST,
  VALID_MANIFEST,
  manifestWith,
} from './__fixtures__/manifestFixtures';
import { parseManifest } from './manifestSchema';

const SIX_WORDS = ['magma', 'hot', 'volcano', 'lava', 'boom', 'rock'];
const EIGHT_WORDS = [...SIX_WORDS, 'robot', 'learn'];

/** Parses a value that must fail and returns its field-level issue paths. */
const rejectedFields = (value: unknown): string[] => {
  const result = parseManifest(value);
  return result.ok ? [] : result.issues.map((issue) => issue.field);
};

describe('parseManifest', () => {
  it('accepts a complete manifest and returns the typed value', () => {
    const result = parseManifest(VALID_MANIFEST);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.manifest).toEqual(VALID_MANIFEST);
    }
  });

  it('rejects a missing required field with a field-level issue', () => {
    const result = parseManifest(MISSING_FIELD_MANIFEST);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues.map((issue) => issue.field)).toContain('icon');
      expect(result.issues.every((issue) => issue.message.length > 0)).toBe(true);
    }
  });

  it.each([
    ['five target words (B-1)', FIVE_WORD_MANIFEST],
    ['nine target words (B+1)', NINE_WORD_MANIFEST],
  ])('rejects %s', (_label, manifest) => {
    expect(rejectedFields(manifest)).toContain('targetWordIds');
  });

  it.each([
    ['six target words (B)', manifestWith({ targetWordIds: SIX_WORDS })],
    ['eight target words (B)', manifestWith({ targetWordIds: EIGHT_WORDS })],
  ])('accepts %s', (_label, manifest) => {
    expect(parseManifest(manifest).ok).toBe(true);
  });

  it('rejects a duplicated word block', () => {
    expect(rejectedFields(DUPLICATE_WORD_MANIFEST)).toContain('targetWordIds');
  });

  it('rejects an accent that is not a six-digit hex colour', () => {
    expect(rejectedFields(INVALID_ACCENT_MANIFEST)).toContain('accent');
    expect(rejectedFields(manifestWith({ accent: '#12345' }))).toContain('accent');
    expect(rejectedFields(manifestWith({ accent: '#12345g' }))).toContain('accent');
    expect(parseManifest(manifestWith({ accent: '#A1B2C3' })).ok).toBe(true);
  });

  it('rejects a non-bilingual title and an empty language side', () => {
    expect(rejectedFields(NON_BILINGUAL_TITLE_MANIFEST)).toContain('title');
    expect(rejectedFields(manifestWith({ title: { display: 'Lab', mother: '' } })))
      .toContain('title.mother');
    expect(rejectedFields(manifestWith({ blurb: { display: '', mother: 'Mô tả' } })))
      .toContain('blurb.display');
  });

  it('rejects ids that cannot be folder names', () => {
    expect(rejectedFields(INVALID_ID_MANIFEST)).toContain('id');
    expect(rejectedFields(manifestWith({ id: '1-volcano' }))).toContain('id');
    expect(rejectedFields(manifestWith({ id: '-volcano' }))).toContain('id');
    expect(parseManifest(manifestWith({ id: 'teach-cog' })).ok).toBe(true);
  });

  it('rejects a negative or fractional game version', () => {
    expect(rejectedFields(NEGATIVE_VERSION_MANIFEST)).toContain('version');
    expect(rejectedFields(manifestWith({ version: 1.5 }))).toContain('version');
  });

  it('rejects an empty icon and unknown extra fields', () => {
    expect(rejectedFields(manifestWith({ icon: '' }))).toContain('icon');
    expect(parseManifest(manifestWith({ extra: true })).ok).toBe(false);
  });

  it('accepts a known host pup and rejects an unknown one', () => {
    expect(parseManifest(manifestWith({ hostPup: 'pip' })).ok).toBe(true);
    expect(parseManifest(manifestWith({ hostPup: 'cog' })).ok).toBe(true);
    expect(parseManifest(manifestWith({ hostPup: 'sprout' })).ok).toBe(true);
    expect(rejectedFields(manifestWith({ hostPup: 'luna' }))).toContain('hostPup');
  });

  it('never throws for values that are not objects', () => {
    for (const value of [null, undefined, 'manifest', 42, []]) {
      expect(() => parseManifest(value)).not.toThrow();
      expect(parseManifest(value).ok).toBe(false);
    }
  });
});