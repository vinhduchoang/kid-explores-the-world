import { describe, expect, it } from 'vitest';

import {
  DEFAULT_DISPLAY_LANGUAGE,
  DEFAULT_MOTHER_LANGUAGE,
  isDistinctLanguagePair,
  LANGUAGE_NAMES,
  LANGUAGES,
} from './languages';

describe('supported languages', () => {
  it('supports exactly English and Vietnamese', () => {
    expect(LANGUAGES).toEqual(['en', 'vi']);
    expect(LANGUAGES).toHaveLength(2);
  });

  it('defaults to English display text and Vietnamese mother text', () => {
    expect(DEFAULT_DISPLAY_LANGUAGE).toBe('en');
    expect(DEFAULT_MOTHER_LANGUAGE).toBe('vi');
  });

  it('names every language bilingually', () => {
    expect(Object.keys(LANGUAGE_NAMES).toSorted()).toEqual([...LANGUAGES].toSorted());

    for (const code of LANGUAGES) {
      expect(LANGUAGE_NAMES[code].display.trim()).not.toBe('');
      expect(LANGUAGE_NAMES[code].mother.trim()).not.toBe('');
    }

    expect(LANGUAGE_NAMES.en.display).toBe('English');
    expect(LANGUAGE_NAMES.vi.mother).toBe('Tiếng Việt');
  });

  it('treats the two roles as a pair only when they differ', () => {
    expect(isDistinctLanguagePair('en', 'vi')).toBe(true);
    expect(isDistinctLanguagePair('vi', 'en')).toBe(true);
    expect(isDistinctLanguagePair('en', 'en')).toBe(false);
    expect(isDistinctLanguagePair('vi', 'vi')).toBe(false);
  });
});