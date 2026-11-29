import type { GuideLine, WordEntry } from '../contract';

/**
 * Helper-mode sentence construction (BR-11, CK-11).
 *
 * V1 speaks one fixed helper mode: the mother-language sentence followed by the
 * display-language forms of the line's key words. Splitting the sentence into
 * language-homogeneous segments is what lets the narration queue pick the
 * correct installed voice for each part; a single mixed-language utterance
 * would be spoken entirely in one voice.
 *
 * Pure: the lexicon is injected, no storage or speech adapter is imported, and
 * an unknown word ID degrades to the mother sentence instead of throwing.
 */

/** The language role a helper segment is spoken in. */
export type HelperSegmentLang = 'mother' | 'display';

/** One language-homogeneous piece of the helper sentence. */
export type HelperSegment = { text: string; lang: HelperSegmentLang };

/** What the speech path needs: ordered segments plus the replayable sentence. */
export type HelperLine = {
  /** Segments to speak in order, each with the language role that owns it. */
  segments: HelperSegment[];
  /** The full display-language sentence the replay bubble repeats. */
  displayReplay: string;
};

/** The lexicon slice helper generation needs: entries keyed by stable word ID. */
export type LexiconLookup = Readonly<Record<string, WordEntry | undefined>>;

/** Separates adjacent display key words inside one spoken segment. */
const KEY_WORD_SEPARATOR = ', ';

/** Display forms for the key words that resolve, preserving authored order. */
const resolveDisplayForms = (
  keyWords: readonly string[],
  lexicon: LexiconLookup,
): string[] =>
  keyWords
    .map((wordId) => lexicon[wordId])
    .filter((entry): entry is WordEntry => entry !== undefined)
    .map((entry) => entry.display)
    .filter((display) => display.trim() !== '');

/**
 * Builds the helper-mode speech for one line and the text the replay bubble
 * repeats.
 *
 * An explicit `helper` is trusted verbatim because an author wrote it as the
 * complete mother sentence, including any key words. Otherwise the mother
 * sentence is one segment and the display key words are a second segment, so
 * each part is spoken in its own language. The comma separates adjacent key
 * words and the voice switch separates the languages; a literal dash would be
 * read aloud. Missing key words are dropped: a content bug must never throw
 * during play or leave the child without a line.
 */
export const buildHelperLine = (line: GuideLine, lexicon: LexiconLookup): HelperLine => {
  const displayReplay = line.display;

  if (line.helper !== undefined) {
    return { segments: [{ text: line.helper, lang: 'mother' }], displayReplay };
  }

  const segments: HelperSegment[] = [{ text: line.mother, lang: 'mother' }];
  const displayForms = resolveDisplayForms(line.keyWords ?? [], lexicon);

  if (displayForms.length > 0) {
    segments.push({ text: displayForms.join(KEY_WORD_SEPARATOR), lang: 'display' });
  }

  return { segments, displayReplay };
};