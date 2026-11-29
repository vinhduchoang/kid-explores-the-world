/**
 * Word Garden coverage across games (CK-16).
 *
 * Each game declares six to eight target word IDs. The product promise is that
 * the union across enabled launch games reaches at least ten distinct English
 * words, so one game can teach an overlap without shrinking the garden. This
 * module owns both the union and the threshold so the content test and any
 * future parent preview cannot disagree about what "enough words" means.
 */

import type { GameManifest } from '../contract';
import { compareStrings } from './wordRules';

/** The minimum distinct collectible English words required by CK-16. */
export const WORD_GARDEN_TARGET = 10;

/** The union needs only the declared word IDs, not the rest of a manifest. */
type WordDeclaringManifest = Pick<GameManifest, 'targetWordIds'>;

/**
 * Every distinct target-word ID declared across the given games.
 *
 * Code-unit ordering keeps the result identical on every machine, matching
 * catalogue ordering. A word shared by two games appears once here; its card
 * and exposures accumulate across games in the word bank.
 */
export const distinctCollectibleWordIds = (
  manifests: readonly WordDeclaringManifest[],
): string[] =>
  [...new Set(manifests.flatMap((manifest) => manifest.targetWordIds))].toSorted(compareStrings);

/** True when the distinct declared words reach the Word Garden target. */
export const meetsWordGardenTarget = (wordCount: number): boolean =>
  wordCount >= WORD_GARDEN_TARGET;