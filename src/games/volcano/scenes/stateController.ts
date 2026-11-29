/**
 * The pure stage state held by one scene mount.
 *
 * `apply` is the only place Volcano Lab awards a star: it reads the star event
 * carried by a logic transition, so a repeated action or a replay can never
 * award twice within one play. Persisted profile stars live outside this state.
 */

import type { GameHost } from '../../../platform/contract';
import {
  createVolcanoState,
  STARS_PER_GAME,
  type VolcanoState,
  type VolcanoTransition,
} from '../logic';

/** The state surface the stage controllers and the E2E adapter read. */
export type VolcanoStateController = {
  getState(): VolcanoState;
  apply(transition: VolcanoTransition): void;
  reset(): void;
};

/** Creates the one mutable play state for a scene. */
export const createStateController = (host: GameHost): VolcanoStateController => {
  let state = createVolcanoState();

  return {
    getState: () => state,
    apply: (transition) => {
      state = transition.state;
      if (transition.star !== null) {
        host.progress.awardStar(STARS_PER_GAME);
      }
    },
    reset: () => {
      state = createVolcanoState();
    },
  };
};