/**
 * The platform's complete language set and its fixed defaults.
 *
 * V1 supports exactly two languages. Each parent screen chooses which one is
 * the display language (large text, spoken first) and which is the mother
 * language (smaller text directly beneath); either language can fill either
 * role (BR-10).
 */

import type { BilingualText, LanguageCode } from '../contract';

/** The two supported languages, in menu order. */
export const LANGUAGES = ['en', 'vi'] as const satisfies readonly LanguageCode[];

/** English is the default large, first-spoken language. */
export const DEFAULT_DISPLAY_LANGUAGE: LanguageCode = 'en';

/** Vietnamese is the default smaller, mother-language line. */
export const DEFAULT_MOTHER_LANGUAGE: LanguageCode = 'vi';

/**
 * Parent-facing names for each language. Each pair shows the English name above
 * its Vietnamese name, so a parent can recognise the choice in either script.
 */
export const LANGUAGE_NAMES = {
  en: { display: 'English', mother: 'Tiếng Anh' },
  vi: { display: 'Vietnamese', mother: 'Tiếng Việt' },
} as const satisfies Record<LanguageCode, BilingualText>;

/**
 * A valid pair uses two different languages: the same language in both roles
 * would render and narrate the same text twice instead of a bilingual pair.
 * The Language tab calls this before saving a change.
 */
export const isDistinctLanguagePair = (
  display: LanguageCode,
  mother: LanguageCode,
): boolean => display !== mother;