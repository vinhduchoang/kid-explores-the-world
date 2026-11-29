/**
 * The one entry point for Volcano Lab content.
 *
 * The scene imports the specific modules it needs; this barrel exists so the
 * content test, the registry discovery fixture, and the platform content-lint
 * integration test consume one complete `GameContent`-shaped record without
 * re-declaring the game's target list.
 */

import type { GuideLine } from '../../../platform/contract';
import { VOLCANO_LINES } from './lines';
import { VOLCANO_STEPS, type VolcanoStepContent } from './steps';
import { TARGET_IDS } from './targets';

export * from './lines';
export * from './steps';
export * from './targets';

/** The subset of `GameContent` a game may build without importing it. */
export type VolcanoGameContent = {
  gameId: string;
  lines: Record<string, GuideLine>;
  steps: VolcanoStepContent[];
  targetIds: string[];
};

/** Volcano Lab's complete content, in the shared validator's input shape. */
export const VOLCANO_CONTENT: VolcanoGameContent = {
  gameId: 'volcano',
  lines: VOLCANO_LINES,
  steps: [...VOLCANO_STEPS],
  targetIds: [...TARGET_IDS],
};