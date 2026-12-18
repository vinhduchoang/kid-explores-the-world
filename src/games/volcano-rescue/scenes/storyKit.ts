/**
 * The one scene-facing seam of Volcano Rescue (ADR-1).
 *
 * The kit holds the pure story state, dispatches every typed effect the
 * machine returns, keeps the zones, art, belt, bench, big-fix, and movement
 * views in step with the committed state, and wires every input layer to the
 * machine. It never re-implements a story rule: transitions are
 * `storyMachine.advance`, saves are `storySave.commit`, and a wrong drop is a
 * scene-authored wobble with NO machine event.
 *
 * The state and effect mechanics live in `storyKitState.ts`, the movement
 * slot in `storyMovement.ts`, and the tap/demo action tables in
 * `storyActions.ts`; this module owns the one assembly of those halves.
 */

import type { PartKind } from '../assemblyRules';
import { createAssemblyBench, type AssemblyBench, type PartReleaseOutcome } from './assemblyBench';
import { createBigFix } from './bigFix';
import { createToolBelt } from './toolBelt';
import { performStepAction, installStoryInput } from './storyActions';
import {
  applyEvent,
  applyQuietly,
  cleanupKit,
  createKitCore,
  createKitLayers,
  isKitCancelled,
  restoreKit,
  syncViews,
  type KitCore,
  type KitLayers,
  type KitViews,
} from './storyKitState';
import { createMovementSlot } from './storyMovement';
import { logDev } from './storyPorts';
import type { ScenePoint } from './targetGeometry';
import { assemblyBenchVisible } from './zoneVisibility';
import type { RescueKitOptions, RescueStoryKit } from './rescueKitTypes';

export type { RescueKitOptions, RescueStoryKit } from './rescueKitTypes';

/** The assembly bench release path; the pure 4x4 table decides each drop. */
const releaseToBench = (
  bench: AssemblyBench,
) => (part: PartKind, point: ScenePoint): PartReleaseOutcome => bench.dropAt(part, point);

/** Builds the input views one mount owns: bench, belt, big fix, movement. */
const buildKitViews = (core: KitCore, layers: KitLayers): KitViews => {
  const { scene } = core.options;
  const bench = createAssemblyBench({
    scene,
    getView: () => core.story,
    onSnap: (part) => applyQuietly(core, layers, { type: 'partPlaced', part }),
    onWobble: () => {
      // The wrong drop changes nothing: the machine never hears it, so no
      // state can drift; the guide re-prompts and the line re-explains.
      void layers
        .say('wrongPart')
        .catch((error: unknown) => logDev('the wrong-part line could not be spoken.', error));
    },
    zoneVisible: () => assemblyBenchVisible(core.story),
    reducedMotion: core.options.reducedMotion,
  });

  return {
    belt: createToolBelt({
      scene,
      getView: () => core.story,
      onRelease: releaseToBench(bench),
      onGlow: (part) => bench.glow(part),
      reducedMotion: core.options.reducedMotion,
    }),
    bench: bench,
    bigFix: createBigFix({
      scene,
      getState: () => core.story,
      lavaRiver: core.options.art.lavaRiver,
      barrier: core.options.art.barrier,
      onAim: () => applyQuietly(core, layers, { type: 'lavaAimTapped' }),
      onSprayComplete: () => applyQuietly(core, layers, { type: 'sprayCompleted' }),
      onPumpTap: () => applyQuietly(core, layers, { type: 'pumpTapped' }),
      zoneVisible: () => core.story.zone === 'lava-front',
      reducedMotion: core.options.reducedMotion,
    }),
    movement: createMovementSlot(core, layers),
  };
};

/** The one seam object the scene and the story loop consume. */
const createKitSurface = (core: KitCore, layers: KitLayers, views: KitViews): RescueStoryKit => ({
  scene: core.options.scene,
  art: core.options.art,
  getState: () => core.story,
  apply: (event) => applyEvent(core, layers, event),
  applyQuietly: (event) => applyQuietly(core, layers, event),
  restore: (save) => restoreKit(core, save),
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
  stepMovement: (dt) => views.movement.step(dt),
});

/** Builds the one kit for a scene, including its mutable story state. */
export const createStoryKit = (options: RescueKitOptions): RescueStoryKit => {
  const core = createKitCore(options);
  const layers = createKitLayers(core, (step) => performStepAction(core, layers, step));
  const views = buildKitViews(core, layers);
  core.views = views;
  core.disposeInput = installStoryInput(core, layers);

  syncViews(core);
  return createKitSurface(core, layers, views);
};