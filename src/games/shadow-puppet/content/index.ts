/**
 * The one entry point for Shadow Puppet Festival content.
 *
 * The story machine imports the specific modules it needs; this barrel lets
 * the content test, the platform's content-lint integration, and the registry
 * fixture consume one complete `GameContent`-shaped record without
 * re-declaring the game's target list.
 */

import type { GuideLine } from '../../../platform/contract';
import { SHADOW_LINES } from './lines';
import { SHADOW_STEPS, type ShadowStepContent } from './steps';
import { TARGET_IDS } from './targets';

export * from './lines';
export * from './steps';
export * from './targets';
export * from './words';

/** Alias for the target table under the game-prefixed name other games use. */
export { TARGET_RECTS as SHADOW_TARGETS } from './targets';

/** The subset of `GameContent` a game may build without importing it. */
export type ShadowGameContent = {
  gameId: string;
  lines: Record<string, GuideLine>;
  steps: ShadowStepContent[];
  targetIds: string[];
};

/** The festival's complete content, in the shared validator's input shape. */
export const SHADOW_CONTENT: ShadowGameContent = {
  gameId: 'shadow-puppet',
  lines: SHADOW_LINES,
  steps: [...SHADOW_STEPS],
  targetIds: [...TARGET_IDS],
};