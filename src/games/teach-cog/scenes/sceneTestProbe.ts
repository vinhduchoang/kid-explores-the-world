/**
 * Composes the contract's E2E adapter from the live scene projections.
 *
 * The bridge owns the stable adapter record; the game registers these three
 * functions on it at mount. Keeping the composition here lets the scene expose
 * only plain getters and leaves the wire shape in one readable place.
 */

import type { GameTestAdapter, TargetRect } from '../../../platform/contract';
import type { TeachBoard } from './board';
import type { TeachCogState } from '../logic';
import type { SceneTarget } from './phaseContext';
import {
  completeTestStep,
  describeTestState,
  resolveTestTarget,
  type TeachTestState,
} from './testAccess';

/** The live scene values each adapter call reads at call time. */
export type SceneProbeSource = {
  state: TeachCogState;
  board: TeachBoard | null;
  wordsShown: readonly string[];
  viewportRectOf: (target: SceneTarget) => TargetRect;
  completeStep: (id: string) => void;
  restart: () => void;
};

/** Builds the three contract hooks over a fresh snapshot of the scene. */
export const createSceneTestProbe = (
  source: () => SceneProbeSource,
): GameTestAdapter => ({
  state: (): TeachTestState => describeTestState(source()),
  targetRect: (id: string): TargetRect | null => resolveTestTarget(source(), id),
  complete: (id: string): void => completeTestStep(source(), id),
});