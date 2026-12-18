/**
 * The single shared word bank. Games reference these stable IDs only; cards and
 * exposure history accumulate across games under one entry (BR-13, AD-9).
 *
 * Order matters: it drives deterministic find-it distractor selection, so new
 * words are appended rather than reordered.
 */

import type { WordEntry } from '../../contract';
import { findDuplicateValues } from '../wordRules';
import { AI_WORDS } from './ai';
import { LIGHT_WORDS } from './light';
import { RESCUE_WORDS } from './rescue';
import { SCIENCE_WORDS } from './science';

/** Every authored word in stable order. Duplicates are preserved here. */
export const WORD_ENTRIES: readonly WordEntry[] = [
  ...SCIENCE_WORDS,
  ...AI_WORDS,
  ...LIGHT_WORDS,
  ...RESCUE_WORDS,
];

/** Builds an ID lookup; the first authored entry for an ID wins. */
const createWordLookup = (entries: readonly WordEntry[]): Readonly<Record<string, WordEntry>> => {
  const lookup: Record<string, WordEntry> = {};

  for (const entry of entries) {
    if (!Object.hasOwn(lookup, entry.id)) {
      lookup[entry.id] = entry;
    }
  }

  return lookup;
};

/**
 * Returns the IDs that appear more than once, in first-duplicate order.
 * Exported so the content validator can report production duplicates even
 * though the bank itself never throws there.
 *
 * Delegates the generic scan to `wordRules.ts`, which owns duplicate
 * detection for every content consumer.
 */
export const findDuplicateWordIds = (entries: readonly WordEntry[]): string[] =>
  findDuplicateValues(entries.map((entry) => entry.id));

/**
 * Turns authored entries into the ID lookup, rejecting a duplicate ID so a bad
 * lexicon fails tests and dev boot instead of silently shadowing a card.
 */
export const buildWordBank = (
  entries: readonly WordEntry[],
): Readonly<Record<string, WordEntry>> => {
  const duplicates = findDuplicateWordIds(entries);

  if (duplicates.length > 0) {
    throw new Error(`Duplicate lexicon word IDs: ${duplicates.join(', ')}`);
  }

  return createWordLookup(entries);
};

/**
 * Load-time guard. Development throws immediately; production keeps every card
 * addressable (the first authored card wins) because a content bug must not
 * blank the app, and the content validator reports the duplicate through
 * WORD_ENTRIES.
 */
const createLaunchWordBank = (): Readonly<Record<string, WordEntry>> => {
  try {
    return buildWordBank(WORD_ENTRIES);
  } catch (error) {
    if (import.meta.env.DEV) {
      throw error;
    }
    return createWordLookup(WORD_ENTRIES);
  }
};

/** All launch words keyed by ID. */
export const WORD_BANK: Readonly<Record<string, WordEntry>> = createLaunchWordBank();

/** Returns the card for a stable word ID, or `undefined` when it is unknown. */
export const getWord = (id: string): WordEntry | undefined => WORD_BANK[id];

/** Returns every card in one topic, preserving the authored order. */
export const getWordsByTopic = (topic: string): WordEntry[] =>
  WORD_ENTRIES.filter((entry) => entry.topic === topic);