/**
 * Applies the committed story state to the stage's existing scene objects.
 *
 * The kit calls `apply` after every machine transition, and only then: a drag
 * in progress never re-projects the stage, so a snap tween is the only motion
 * the child sees before the commit. Nothing is created here (all art exists
 * once per mount), which keeps the per-frame loop allocation-free.
 *
 * The audience-screen shadow layer reads the same committed state through
 * `projectionShadows.sync`. The mission-3 ghosts and the bell are the two
 * extra cues this module owns: a matched detent fills its outline gold, and
 * the bell glows once every outline is gold (BR-SHADOW-02/10).
 */

import type { PuppetId } from '../projection';
import { PUPPET_IDS } from '../projection';
import type { StoryState } from '../storyState';
import {
  committedPosition,
  isSizeMatched,
  lampFloorPoint,
  lampStandPoint,
} from '../dragRules';
import { GHOST_ALPHA, type FestivalArt } from './art';
import type { ProjectionShadows } from './projectionShadows';

/** The warm wash the beam leaves on the paper once the lamp is on the stand. */
const SCREEN_GLOW_ALPHA = 0.55;

/** A matched mission-3 outline fills flat gold; the paper still shows through. */
const GHOST_GOLD = 0xffc94d;

/** A matched outline reads clearly above its live shadow. */
const GHOST_MATCHED_ALPHA = 0.6;

/** The ready bell's glow colour; a static cue, so reduced motion needs no branch. */
const BELL_GLOW = 0xffd36e;

/** The one call the kit makes after a committed transition. */
export type StageSync = { apply(state: StoryState): void };

/** Everything the stage sync needs from one mount. */
export type StageSyncOptions = {
  art: FestivalArt;
  shadows: ProjectionShadows;
};

/** Builds the committed-state applier for one scene. */
export const createStageSync = ({ art, shadows }: StageSyncOptions): StageSync => {
  const syncLamp = (state: StoryState): void => {
    const point = state.lamp === 'stand' ? lampStandPoint() : lampFloorPoint();
    const lit = state.lamp === 'stand';

    art.lamp.setPosition(point.x, point.y);
    art.beam.setVisible(lit);
    art.screenGlow.setVisible(lit).setAlpha(lit ? SCREEN_GLOW_ALPHA : 0);
  };

  const syncGhost = (state: StoryState, puppet: PuppetId): void => {
    const inSizeStory = state.mission === 3 && state.beat !== 'show' && state.beat !== 'complete';
    const ghost = art.ghostOutlines[puppet];

    ghost.setVisible(inSizeStory);
    if (inSizeStory && isSizeMatched(state, puppet)) {
      ghost.setTintFill(GHOST_GOLD).setAlpha(GHOST_MATCHED_ALPHA);
    } else {
      ghost.clearTint().setAlpha(GHOST_ALPHA);
    }
  };

  const syncPuppets = (state: StoryState): void => {
    for (const puppet of PUPPET_IDS) {
      const point = committedPosition(state, puppet);
      art.puppets[puppet].setPosition(point.x, point.y);
      syncGhost(state, puppet);
    }
  };

  const syncBell = (state: StoryState): void => {
    if (state.beat === 'm3-ready') {
      art.bell.setTint(BELL_GLOW);
    } else {
      art.bell.clearTint();
    }
  };

  return {
    apply: (state) => {
      syncLamp(state);
      syncPuppets(state);
      syncBell(state);
      shadows.sync(state);
    },
  };
};