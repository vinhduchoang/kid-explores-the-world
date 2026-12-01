/**
 * The one scene-facing seam of the Shadow Puppet Festival (ADR-1).
 *
 * The kit holds the pure story state, dispatches every typed effect the
 * machine returns, keeps the stage and the input layer in step with the
 * committed state, and exposes the prompt, drag, and viewport callbacks the
 * mission flow needs. It never re-implements a story rule: transitions are
 * `storyMachine.advance`, saves are `storySave.commit`, and a wrong drop is
 * the machine's own no-op plus the scene-authored wobble (CK-15).
 *
 * The state and effect mechanics live in `storyKitState.ts`; this module
 * wires the scene's input layer and assembles the seam object the scene and
 * the mission flow consume.
 */

import { commitEventFor, type SnapDecision } from '../dragRules';
import { createDragControls, type DragControls } from './dragControls';
import type { ShadowKitOptions, ShadowStoryKit } from './shadowKitTypes';
import {
  applyEvent,
  applyQuietly,
  createKitCore,
  createKitLayers,
  isKitCancelled,
  restoreKit,
  type KitCore,
  type KitLayers,
} from './storyKitState';

export type { ShadowKitOptions, ShadowStoryKit } from './shadowKitTypes';

/** Wires the input layer to the machine: a snap commits, a wrong drop wobbles. */
const createKitDrag = (core: KitCore, layers: KitLayers): DragControls =>
  createDragControls({
    scene: core.options.scene,
    art: core.options.art,
    getState: () => core.story,
    isCancelled: () => isKitCancelled(core),
    onCommit: (decision: SnapDecision) => {
      if (decision.kind === 'puppet-snap' && decision.placement) {
        // The machine ignores this outside mission 2; in mission 2 it is the
        // first-rack-exit `puppet` moment. It is reported at the commit rather
        // than at drag start because the platform word card is modal and would
        // interrupt a drag still under the child's finger.
        applyQuietly(core, layers, { type: 'puppetLeftRack', puppet: decision.puppet });
      }
      applyQuietly(core, layers, commitEventFor(decision));
    },
    onWrongDrop: () => {
      applyQuietly(core, layers, { type: 'wrongDrop' });
      void layers.say('wrongRail');
    },
  });

/** SHUTDOWN cleanup: cancels prompts and input but keeps committed run state. */
const cleanupKit = (core: KitCore, layers: KitLayers): void => {
  if (core.disposed) {
    return;
  }
  core.disposed = true;
  layers.prompts.cancelActiveSteps();
  core.drag?.dispose();
  core.listeners.clear();
};

/** Builds the seam object the scene consumes from the core and its layers. */
const createKitSurface = (core: KitCore, layers: KitLayers): ShadowStoryKit => ({
  scene: core.options.scene,
  art: core.options.art,
  shadows: layers.shadows,
  getState: () => core.story,
  apply: (event) => applyEvent(core, layers, event),
  applyQuietly: (event) => applyQuietly(core, layers, event),
  restore: (save) => restoreKit(core, layers, save),
  // The run state is intentionally kept: a save effect still resolving on
  // navigation must persist the committed state, never a fresh replacement.
  reset: () => cleanupKit(core, layers),
  isCancelled: () => isKitCancelled(core),
  viewportRect: layers.prompts.viewportRect,
  promptStep: layers.prompts.promptStep,
  completeStep: layers.prompts.completeStep,
  cancelActiveSteps: layers.prompts.cancelActiveSteps,
  activeStepIds: layers.prompts.activeStepIds,
  sayLine: (lineId) => layers.say(lineId),
  onStateChange: (listener) => {
    core.listeners.add(listener);
    return () => {
      core.listeners.delete(listener);
    };
  },
  dragTo: (item, to) => (core.drag === null ? Promise.resolve(false) : core.drag.dragTo(item, to)),
});

/** Builds the one kit for a scene, including its mutable story state. */
export const createStoryKit = (options: ShadowKitOptions): ShadowStoryKit => {
  const core = createKitCore(options);
  const layers = createKitLayers(core);
  core.drag = createKitDrag(core, layers);
  core.drag.sync();
  layers.stage.apply(core.story);
  return createKitSurface(core, layers);
};