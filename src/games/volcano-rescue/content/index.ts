/**
 * The one entry point for Volcano Rescue content.
 *
 * The story machine imports the specific modules it needs; this barrel lets
 * the content test and the registry's content lint consume one complete
 * `GameContent`-shaped record without re-declaring the game's target list.
 */

import type { GuideLine } from '../../../platform/contract';
import { RESCUE_LINES } from './lines';
import { RESCUE_WORD_LINES } from './moments';
import { RESCUE_STEPS, type RescueStepContent } from './steps';
import { TARGET_IDS } from './targets';

export * from './lines';
export * from './moments';
export * from './steps';
export * from './targets';
export * from './words';

/** Alias for the target table under the game-prefixed name other games use. */
export { TARGET_RECTS as RESCUE_TARGETS } from './targets';

/** The subset of `GameContent` a game may build without importing it. */
export type RescueGameContent = {
  gameId: string;
  lines: Record<string, GuideLine>;
  steps: RescueStepContent[];
  targetIds: string[];
};

/** The rescue's complete content, in the shared validator's input shape. */
export const RESCUE_CONTENT: RescueGameContent = {
  gameId: 'volcano-rescue',
  lines: { ...RESCUE_LINES, ...RESCUE_WORD_LINES },
  steps: [...RESCUE_STEPS],
  targetIds: [...TARGET_IDS],
};