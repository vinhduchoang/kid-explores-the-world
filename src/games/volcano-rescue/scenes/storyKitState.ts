/**
 * One mounted kit's mutable core and the ordered application of its events.
 *
 * This is the kit's scene-independent half: the story state, the listener set,
 * the serialized apply queue, and the effect ports. Apply order is one place:
 * advance → view sync → effect dispatch (awaited) → listener notify.
 * Save discipline: `commit` is reachable ONLY through the machine's `save`
 * effect, awaited once per committed action (BR-RESCUE-08).
 */

import {
  advance,
  createStoryState,
  restoreState,
  type StoryEvent,
  type StoryState,
} from '../storyMachine';
import type { RescueStepContent } from '../content/steps';
import { runStoryEffects } from './storyEffectDispatch';
import type { StorySave } from '../storySave';
import { playZoneMotif } from './zoneMusic';
import { createPromptController, type PromptController } from './promptController';
import type { RescueKitOptions } from './rescueKitTypes';
import { createStoryPorts, logDev, type StoryPorts } from './storyPorts';
import type { ToolBelt } from './toolBelt';
import type { AssemblyBench } from './assemblyBench';
import type { BigFix } from './bigFix';

/** Receives every committed state, in commit order. */
type StoryStateListener = (state: StoryState) => void;

/** The movement slot surface; `storyKit.ts` owns its lifecycle. */
type MovementSlotView = {
  syncFor(state: StoryState): void;
  step(dt: number): void;
  dispose(): void;
};

/** The views one kit mount builds and tears down. */
export type KitViews = {
  belt: ToolBelt;
  bench: AssemblyBench;
  bigFix: BigFix;
  movement: MovementSlotView;
};

/** The mutable state one kit mount owns for its whole lifetime. */
export type KitCore = {
  options: RescueKitOptions;
  story: StoryState;
  listeners: Set<StoryStateListener>;
  /** Serializes applies so one commit's effects finish before the next. */
  applyQueue: Promise<unknown>;
  /** The views, attached once `storyKit.ts` has built them all. */
  views: KitViews | null;
  /** Removes the scene-level tap router; attached by `storyKit.ts`. */
  disposeInput: (() => void) | null;
  disposed: boolean;
};

/** The prompt and host-port layers one kit mount builds around its core. */
export type KitLayers = StoryPorts & {
  prompts: PromptController;
};

/** Creates the core for one mount; the views are attached later. */
export const createKitCore = (options: RescueKitOptions): KitCore => ({
  options,
  story: createStoryState(),
  listeners: new Set(),
  applyQueue: Promise.resolve(),
  views: null,
  disposeInput: null,
  disposed: false,
});

/** True once the mount is disposed or the host began tearing it down. */
export const isKitCancelled = (core: KitCore): boolean =>
  core.disposed || core.options.isCancelled();

/** Builds the prompt and host-port layers for one core. */
export const createKitLayers = (
  core: KitCore,
  onAutoAdvance: (step: RescueStepContent) => void,
): KitLayers => {
  const { scene, host, art } = core.options;
  const prompts = createPromptController({ scene, host, sprites: art.byTarget, onAutoAdvance });
  const { ports, say } = createStoryPorts({
    host,
    getState: () => core.story,
    isCancelled: () => isKitCancelled(core),
    onSay: core.options.onSay,
    onSayEnd: core.options.onSayEnd,
    onCelebrate: core.options.onCelebrate,
  });

  return { prompts, ports, say };
};

/** Brings every view in line with the committed state. */
export const syncViews = (core: KitCore): void => {
  const state = core.story;
  core.options.zones.setZone(state.zone);
  core.options.art.syncStory(state);
  // The motif call is idempotent per zone: repeating it on every commit only
  // resumes a locked audio context, never restarting the notes.
  playZoneMotif(state.zone);
  if (core.views === null) {
    return;
  }
  core.views.belt.sync();
  core.views.bench.sync();
  core.views.bigFix.sync();
  core.views.movement.syncFor(state);
};

/** Notifies every subscribed listener with the committed state. */
const notifyListeners = (core: KitCore): void => {
  for (const listener of core.listeners) {
    listener(core.story);
  }
};

/** Applies one event immediately: advance, sync, dispatch, then notify. */
const applyNow = async (core: KitCore, layers: KitLayers, event: StoryEvent): Promise<StoryState> => {
  // A transition queued behind a word card never touches a torn-down stage.
  if (core.disposed) {
    return core.story;
  }
  const result = advance(core.story, event);
  core.story = result.state;
  syncViews(core);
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

/** Restores a validated save: syncs every view, plays no effects (resume). */
export const restoreKit = (core: KitCore, save: StorySave): void => {
  core.story = restoreState(save);
  syncViews(core);
  notifyListeners(core);
};

/** SHUTDOWN cleanup: cancels prompts, releases views, keeps committed state. */
export const cleanupKit = (core: KitCore, layers: KitLayers): void => {
  if (core.disposed) {
    return;
  }
  core.disposed = true;
  layers.prompts.cancelActiveSteps();
  core.disposeInput?.();
  core.views?.belt.dispose();
  core.views?.bench.dispose();
  core.views?.bigFix.dispose();
  core.views?.movement.dispose();
  core.listeners.clear();
};