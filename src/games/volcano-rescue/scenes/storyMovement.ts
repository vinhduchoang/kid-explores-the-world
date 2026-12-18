/**
 * The movement slot: one movement view per movement beat, wired to the machine.
 *
 * `storyKit.ts` opens this slot on the two movement beats (`ch1-crossing`,
 * `ch2-trail`); the rest of the story hides the walker and Pip. The view is
 * created on the commit path, never per frame, and the reducer's facts become
 * machine events: reaching the far bank commits the crossing, walking past a
 * trail spot collects that part. Movement position stays run-only (ADR-8).
 */

import type { PartKind } from '../assemblyRules';
import {
  ANIMAL_LOG_PATH,
  ARRIVAL_EPSILON,
  type MovementPath,
} from '../movementRules';
import { TRAIL_PARTS } from '../storyRepair';
import type { StoryState } from '../storyState';
import { createMovementView, type MovementView } from './movementView';
import { applyQuietly, type KitCore, type KitLayers } from './storyKitState';
import { logDev } from './storyPorts';

/** The two beats that open the walker controls, each with its authored path. */
export type MovementBeat = 'ch1-crossing' | 'ch2-trail';

/** The workshop trail is flat ground; collection is a position fold. */
const TRAIL_PATH: MovementPath = { ground: [{ from: 0, to: 1280 }] };

/** The path each movement beat walks (ADR-3 keeps both in one scene). */
const MOVEMENT_PATHS: Readonly<Record<MovementBeat, MovementPath>> = {
  'ch1-crossing': ANIMAL_LOG_PATH,
  'ch2-trail': TRAIL_PATH,
};

/** The far bank's path x; reaching it completes the animal crossing. */
const CROSSING_END_X = 1280 - ARRIVAL_EPSILON;

/** The trail x each part waits at, so a walk past it collects the part. */
const TRAIL_PART_SPOTS: Readonly<Partial<Record<PartKind, number>>> = {
  wheels: 340,
  hose: 680,
  tank: 1020,
};

/** The movement beat a story beat opens, or null outside movement. */
const movementBeatAt = (beat: StoryState['beat']): MovementBeat | null => {
  if (beat === 'ch1-crossing') {
    return 'ch1-crossing';
  }
  return beat === 'ch2-trail' ? 'ch2-trail' : null;
};

/** One mount's movement view lifecycle: open per beat, closed on exit. */
export type MovementSlot = {
  syncFor(state: StoryState): void;
  step(dt: number): void;
  dispose(): void;
};

/** Folds the reducer's movement facts onto the machine. */
const commitMovementFacts = (
  core: KitCore,
  layers: KitLayers,
  view: MovementView,
  beat: MovementBeat,
): void => {
  const state = core.story;
  const movement = view.getState();
  core.options.onMovementPose?.(
    core.options.art.walker.x,
    core.options.art.walker.y,
    movement.facing,
  );
  if (beat === 'ch1-crossing' && movement.x >= CROSSING_END_X) {
    applyQuietly(core, layers, { type: 'crossingComplete' });
    return;
  }
  if (state.beat === 'ch2-trail') {
    for (const part of TRAIL_PARTS) {
      const spot = TRAIL_PART_SPOTS[part];
      if (spot !== undefined && !state.parts.includes(part) && movement.x >= spot) {
        applyQuietly(core, layers, { type: 'partCollected', part });
      }
    }
  }
};

/** Owns the movement view for the kit; created per movement beat. */
export const createMovementSlot = (core: KitCore, layers: KitLayers): MovementSlot => {
  let view: MovementView | null = null;
  let beat: MovementBeat | null = null;

  const openView = (next: MovementBeat): void => {
    view = createMovementView({
      scene: core.options.scene,
      walker: core.options.art.walker,
      path: MOVEMENT_PATHS[next],
      reducedMotion: core.options.reducedMotion,
      onEvent: () => {
        if (view !== null) {
          commitMovementFacts(core, layers, view, next);
        }
      },
      onFallCheer: () => {
        // Cheer the bounce back so a fall reads as play, never as a failure.
        try {
          core.options.host.guide.celebrate();
        } catch (error) {
          logDev('the fall cheer could not play.', error);
        }
      },
    });
    view.setEnabled(true);
    core.options.onMovementPose?.(core.options.art.walker.x, core.options.art.walker.y, view.getState().facing);
  };

  const closeView = (): void => {
    view?.dispose();
    view = null;
    beat = null;
  };

  return {
    syncFor(state) {
      const wanted = movementBeatAt(state.beat);
      core.options.art.walker.setVisible(wanted !== null);
      core.options.art.pip.setVisible(wanted !== null);
      if (wanted === beat) {
        return;
      }
      closeView();
      if (wanted !== null) {
        beat = wanted;
        openView(wanted);
      }
    },
    step: (dt) => view?.step(dt),
    dispose: closeView,
  };
};