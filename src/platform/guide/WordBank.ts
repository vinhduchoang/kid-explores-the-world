import type { WordExposure } from '../contract';

/**
 * Pure word-bank bookkeeping for word moments and the Word Garden (BR-13, AD-9).
 *
 * Exposure history is append-only event data: each `heard`, `tapped`, and
 * `found` moment is a distinct record, and repeated encounters accumulate.
 * Word IDs are global rather than per-game, so a word used by two games still
 * has exactly one garden entry with the combined counts. Nothing here touches
 * React, storage, or IndexedDB — the profile store owns persistence and the
 * hub derives its cards from these functions.
 */

/** The three ways a word can be encountered, as stored on an exposure. */
export type ExposureType = WordExposure['type'];

/** Per-type totals for one word. */
export type ExposureCounts = Record<ExposureType, number>;

/** A zero count for every exposure type. */
export const emptyExposureCounts = (): ExposureCounts => ({ heard: 0, tapped: 0, found: 0 });

/**
 * Appends one exposure and returns a new array.
 *
 * The record is copied so a caller mutating its input later cannot rewrite
 * history, and repeated exposures are kept rather than deduplicated because
 * repetition is exactly the evidence of how often a word was met.
 */
export const recordExposure = (
  exposures: readonly WordExposure[],
  exposure: WordExposure,
): WordExposure[] => [
  ...exposures,
  { wordId: exposure.wordId, type: exposure.type, at: exposure.at },
];

/**
 * Derives the Word Garden from exposure history.
 *
 * A card is collected only by a `found` exposure, and the returned order is
 * the order of first collection: finding the same word again keeps its
 * original position instead of moving it to the end.
 */
export const deriveGarden = (exposures: readonly WordExposure[]): string[] => {
  const foundWordIds = new Set<string>();

  for (const exposure of exposures) {
    if (exposure.type === 'found') {
      foundWordIds.add(exposure.wordId);
    }
  }

  return [...foundWordIds];
};

/** Counts each exposure type for one word; an unknown word yields all zeros. */
export const getExposureCounts = (
  exposures: readonly WordExposure[],
  wordId: string,
): ExposureCounts => {
  const counts = emptyExposureCounts();

  for (const exposure of exposures) {
    if (exposure.wordId === wordId) {
      counts[exposure.type] += 1;
    }
  }

  return counts;
};

/** Whether the word has ever been collected (has a `found` exposure). */
export const hasFound = (exposures: readonly WordExposure[], wordId: string): boolean =>
  exposures.some((exposure) => exposure.wordId === wordId && exposure.type === 'found');