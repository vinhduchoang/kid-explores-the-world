/**
 * The E2E-only test adapter binding (CK-22, step 20 seam).
 *
 * The shell's bridge owns a stable per-game adapter record and hands it to the
 * game as `host.test`; the game installs its live readers into that same
 * object. Outside an E2E build `host.test` is `undefined`, so this module is
 * inert in production. Playwright reads canvas-independent state and the same
 * viewport rects the guide uses, and can complete a pending step by ID.
 */

import type { GameTestAdapter, TargetRect } from '../../platform/contract';
import {
  canErupt,
  createVolcanoState,
  type StageStars,
  type VolcanoStage,
} from './logic';

/** How far the current mount has progressed. */
export type VolcanoTestStatus = 'loading' | 'playing' | 'complete';

/** The JSON-safe snapshot the bridge exposes through `getGameState('volcano')`. */
export type VolcanoTestSnapshot = {
  status: VolcanoTestStatus;
  stage: VolcanoStage;
  pressure: number;
  waterDrops: number;
  canErupt: boolean;
  hasFlower: boolean;
  starred: StageStars;
  activeStepIds: string[];
};

/** The scene readers the adapter needs; the scene structurally satisfies this. */
export type VolcanoTestTarget = {
  snapshotForTest(): VolcanoTestSnapshot;
  targetRectForTest(id: string): TargetRect | null;
  completeTestStep(id: string): void;
};

/** The state before the scene exists, and after it is torn down. */
export const loadingVolcanoSnapshot = (): VolcanoTestSnapshot => {
  const state = createVolcanoState();
  return {
    status: 'loading',
    stage: state.stage,
    pressure: state.pressure,
    waterDrops: state.waterDrops,
    canErupt: canErupt(state),
    hasFlower: false,
    starred: { ...state.starred },
    activeStepIds: [],
  };
};

/**
 * Installs the live readers into the bridge-owned adapter and returns a
 * teardown that restores the loading answers.
 *
 * Mutating the handed-in record is the contract's only seam: the record's
 * identity is what makes `getGameState` and `host.test` the same object.
 */
export const bindGameTestAdapter = (
  adapter: GameTestAdapter | undefined,
  getTarget: () => VolcanoTestTarget | null,
): (() => void) => {
  if (adapter === undefined) {
    return () => undefined;
  }

  adapter.state = () => getTarget()?.snapshotForTest() ?? loadingVolcanoSnapshot();
  adapter.targetRect = (id) => getTarget()?.targetRectForTest(id) ?? null;
  adapter.complete = (id) => {
    getTarget()?.completeTestStep(id);
  };

  return () => {
    adapter.state = () => loadingVolcanoSnapshot();
    adapter.targetRect = () => null;
    adapter.complete = () => undefined;
  };
};