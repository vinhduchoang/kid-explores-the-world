/**
 * One mounted kit's mutable core and the ordered application of its events.
 *
 * This is the kit's scene-independent half: it owns the story state, the
 * listener set, the serialized apply queue, and the effect ports. The scene
 * surface (input wiring, cleanup, and the seam object) lives in `storyKit.ts`,
 * so each module stays small and the apply order is readable in one place.
 *
 * Save discipline: `commit` is reachable ONLY through the machine's `save`
 * effect, so a raw drag tick can never write; each save effect is awaited
 * once by the effect dispatcher before the transition's listeners run.
 */

import {
  advance,
  createStoryState,
  restoreState,
  type StoryEvent,
  type StoryState,
} from '../storyMachine';
import { runStoryEffects } from '../storyEffectDispatch';
import type { StorySave } from '../storySave';
import type { DragControls } from './dragControls';
import { createProjectionShadows, type ProjectionShadows } from './projectionShadows';
import { createPromptController, type PromptController } from './promptController';
import type { ShadowKitOptions } from './shadowKitTypes';
import { createStageSync, type StageSync } from './stageSync';
import { createStoryPorts, logDev, type StoryPorts } from './storyPorts';

/** Receives every committed state, in commit order. */
type StoryStateListener = (state: StoryState) => void;

/** The mutable state one kit mount owns for its whole lifetime. */
export type KitCore = {
  options: ShadowKitOptions;
  story: StoryState;
  listeners: Set<StoryStateListener>;
  /** Serializes applies so one commit's effects finish before the next. */
  applyQueue: Promise<unknown>;
  /** The input layer, attached once the layers exist. */
  drag: DragControls | null;
  disposed: boolean;
};

/** The scene layers and host ports one kit mount builds around its core. */
export type KitLayers = StoryPorts & {
  prompts: PromptController;
  shadows: ProjectionShadows;
  stage: StageSync;
};

/** Creates the core for one mount; the drag layer is attached later. */
export const createKitCore = (options: ShadowKitOptions): KitCore => ({
  options,
  story: createStoryState(),
  listeners: new Set(),
  applyQueue: Promise.resolve(),
  drag: null,
  disposed: false,
});

/** True once the mount is disposed or the host began tearing it down. */
export const isKitCancelled = (core: KitCore): boolean =>
  core.disposed || core.options.isCancelled();

/** Builds the prompt, shadow, stage, and host-port layers for one core. */
export const createKitLayers = (core: KitCore): KitLayers => {
  const { scene, host, art } = core.options;
  const prompts = createPromptController({ scene, host, art });
  const shadows = createProjectionShadows(scene, { reducedMotion: core.options.reducedMotion });
  const stage = createStageSync({ art, shadows });
  const { ports, say } = createStoryPorts({
    host,
    getState: () => core.story,
    isCancelled: () => isKitCancelled(core),
    onSay: core.options.onSay,
    onSayEnd: core.options.onSayEnd,
    onCelebrate: core.options.onCelebrate,
  });

  return { prompts, shadows, stage, ports, say };
};

/** Notifies every subscribed listener with the committed state. */
const notifyListeners = (core: KitCore): void => {
  // A listener may unsubscribe itself while being notified; Set iteration
  // tolerates deleting the current entry, so no copy is needed.
  for (const listener of core.listeners) {
    listener(core.story);
  }
};

/** Applies one event immediately: advance, sync, dispatch, then notify. */
const applyNow = async (
  core: KitCore,
  layers: KitLayers,
  event: StoryEvent,
): Promise<StoryState> => {
  // A transition queued behind a word card must not touch a torn-down stage;
  // the committed progress it would have recorded is simply not committed.
  if (core.disposed) {
    return core.story;
  }
  const result = advance(core.story, event);
  core.story = result.state;
  layers.stage.apply(core.story);
  core.drag?.sync();
  await runStoryEffects(result.effects, layers.ports);
  notifyListeners(core);
  return core.story;
};

/** Queues one event behind the previous commit; each commit stays awaited. */
export const applyEvent = (
  core: KitCore,
  layers: KitLayers,
  event: StoryEvent,
): Promise<StoryState> => {
  const run = core.applyQueue.then(() => applyNow(core, layers, event));
  core.applyQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
};

/** Fire-and-forget apply for scene handlers; a failure is logged in DEV. */
export const applyQuietly = (core: KitCore, layers: KitLayers, event: StoryEvent): void => {
  void applyEvent(core, layers, event).catch((error: unknown) =>
    logDev('a story transition failed; continuing.', error),
  );
};

/** Restores a validated save without effects (the resume path). */
export const restoreKit = (core: KitCore, layers: KitLayers, save: StorySave): void => {
  core.story = restoreState(save);
  layers.stage.apply(core.story);
  core.drag?.sync();
  notifyListeners(core);
};