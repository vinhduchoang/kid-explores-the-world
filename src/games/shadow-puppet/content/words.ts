/**
 * The Shadow Puppet Festival's six shared-lexicon word IDs, in brief order.
 *
 * This module exports ID LITERALS ONLY. The `WordEntry` records (display and
 * mother text, topic, card image) are owned by the shared lexicon in
 * `src/platform/content/lexicon/light.ts`; a game-local copy would split the
 * Word Garden's single source and trip the centralization audit (CK-13).
 * The manifest imports this array, so its target list can never drift.
 */

/** The six shared word IDs the brief names, in manifest order. */
export const SHADOW_WORD_IDS = [
  'shadow',
  'light',
  'puppet',
  'screen',
  'block',
  'stage',
] as const;

/** One stable ID from the shared lexicon; never a game-local word record. */
export type ShadowWordId = (typeof SHADOW_WORD_IDS)[number];