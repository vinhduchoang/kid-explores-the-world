/**
 * Volcano Rescue's six shared-lexicon word IDs, in story order.
 *
 * This module exports ID LITERALS ONLY. The `WordEntry` records (display and
 * mother text, topic, card image) are owned by the shared lexicon in
 * `src/platform/content/lexicon/rescue.ts` (lava lives in `science.ts`); a
 * game-local copy would split the Word Garden's single source and trip the
 * centralization audit. The manifest (step 08) imports this array, so its
 * target list can never drift from the authored moments.
 */

/** The six shared word IDs the design pins, in story order. */
export const RESCUE_WORD_IDS = [
  'lava',
  'steam',
  'hose',
  'pump',
  'wheel',
  'cool',
] as const;

/** One stable ID from the shared lexicon; never a game-local word record. */
export type RescueWordId = (typeof RESCUE_WORD_IDS)[number];