import type { BilingualText, GuideLine } from '../contract';

/**
 * Short idle-repeat derivation for guide lines (BR-8, CK-14).
 *
 * A line may author its own `repeat`; otherwise the engine derives one from the
 * first sentence, or the first comma clause, of each language. The derivation
 * exists so every line has a shorter prompt without requiring a second authored
 * field, and it never yields an empty string for authored content: an input
 * whose first split is empty falls back to the whole line.
 *
 * Pure: no React, Phaser, DOM, storage, or speech import.
 */

/** Sentence terminators tried first, in both languages. */
const SENTENCE_END = /[.!?;]/;

/** Clause separator used when a sentence has no terminator yet. */
const CLAUSE_END = /,/;

/**
 * Returns the first non-empty piece of `text`: the first sentence when a
 * terminator exists, else the first comma clause, else the whole trimmed line.
 *
 * The comma fallback also covers text that starts with a terminator, where the
 * sentence split would otherwise yield an empty first part.
 */
const firstClause = (text: string): string => {
  const sentenceParts = text.split(SENTENCE_END);
  const firstSentence = sentenceParts[0]?.trim() ?? '';

  if (sentenceParts.length > 1 && firstSentence !== '') {
    return firstSentence;
  }

  const clause = text.split(CLAUSE_END)[0]?.trim() ?? '';
  if (clause !== '') {
    return clause;
  }

  return text.trim();
};

/**
 * Returns the line's explicit repeat when authored, otherwise derives a shorter
 * bilingual line from the first sentence or clause of both texts.
 */
export const deriveShortLine = (line: GuideLine): BilingualText => {
  if (line.repeat !== undefined) {
    return line.repeat;
  }

  return {
    display: firstClause(line.display),
    mother: firstClause(line.mother),
  };
};