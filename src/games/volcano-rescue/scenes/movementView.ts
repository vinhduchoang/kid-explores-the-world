/**
 * The side-scroll movement view: pads, tap-ground walking, and sprite sync.
 *
 * The view is a thin adapter over the pure `movementRules` reducer: it turns
 * one-finger input (a held 140 px pad or a tapped ground destination) into the
 * reducer's input vocabulary and renders the reducer's output every frame. The
 * auto-jump is never gated here — the reducer fires it at every ledge and the
 * view simply draws the arc. A fall bounces back to the last safe spot, which
 * is the reducer's state; the view adds only the decorative wobble and the
 * cheer (BR-RESCUE-16, BR-RESCUE-15, CK-33).
 *
 * The scene's allocation-free `update()` (built by the integration step) calls
 * `step(dt)`, whose body only mutates pre-created objects.
 */

import type Phaser from 'phaser';

import {
  advance,
  createMovementState,
  type MovementEvent,
  type MovementInput,
  type MovementPath,
  type MovementState,
} from '../movementRules';
import { createMovementControls } from './movementControls';
import {
  FALL_WOBBLE_MS,
  MAX_FRAME_SECONDS,
  fallFeedbackPlan,
  pathXForScreenX,
  walkerPoseFor,
} from './movementLayout';

/** What the scene may ask of one movement view. */
export type MovementView = {
  /** Enables or disables the pads and the tap-ground band. */
  setEnabled(enabled: boolean): void;
  /** Advances one frame and renders the result; the scene's update calls it. */
  step(dt: number): void;
  /** The current reducer state, detached so a caller cannot corrupt the view. */
  getState(): MovementState;
  /** Returns the walker to the path start (a chapter checkpoint restores it). */
  reset(): void;
  /** Removes listeners and destroys the view's own controls. */
  dispose(): void;
};

/** Everything the movement view needs from one mounted scene. */
export type MovementViewOptions = {
  scene: Phaser.Scene;
  /** The An sprite; its origin must be the feet anchor (0.5, 1). */
  walker: Phaser.GameObjects.Image;
  path?: MovementPath;
  reducedMotion?: boolean;
  onEvent?: (event: MovementEvent) => void;
  onFallCheer?: () => void;
};

/** Renders the reducer state onto the walker sprite (a mutation-only sync). */
const syncWalker = (walker: Phaser.GameObjects.Image, state: MovementState): void => {
  const pose = walkerPoseFor(state);
  walker.setPosition(pose.x, pose.y);
  walker.setFlipX(pose.flipX);
};

/** The decorative fall wobble plus the always-on cheer. */
const playFallFeedback = (
  scene: Phaser.Scene,
  walker: Phaser.GameObjects.Image,
  reducedMotion: boolean,
  onCheer: (() => void) | undefined,
): void => {
  const plan = fallFeedbackPlan(reducedMotion);
  if (plan.cheer) onCheer?.();
  if (!plan.bounce) return;
  scene.tweens.killTweensOf(walker);
  scene.tweens.add({
    targets: walker,
    angle: { from: -6, to: 6 },
    duration: FALL_WOBBLE_MS,
    yoyo: true,
    ease: 'Sine.easeInOut',
    onComplete: () => walker.setAngle(0),
  });
};

/** Installs the movement view for one mount. */
export const createMovementView = (options: MovementViewOptions): MovementView => {
  const { scene, walker } = options;
  const reducedMotion = options.reducedMotion ?? false;
  let state = createMovementState(options.path);
  let held: 'left' | 'right' | null = null;
  let pendingTapX: number | undefined;
  let activePointerId: number | undefined;
  let enabled = false;
  let disposed = false;

  const clearInput = (): void => {
    held = null;
    pendingTapX = undefined;
    activePointerId = undefined;
  };

  const controls = createMovementControls(scene, {
    onPad: (direction, pointer) => {
      if (!enabled || disposed) return;
      // One finger drives: a second finger must not hijack the held walk.
      if (activePointerId !== undefined && activePointerId !== pointer.id) return;
      activePointerId = pointer.id;
      held = direction;
    },
    onGround: (pointer) => {
      if (!enabled || disposed) return;
      pendingTapX = pathXForScreenX(pointer.worldX);
    },
    onRelease: (pointer) => {
      if (pointer.id === activePointerId) clearInput();
    },
  });

  const step = (dt: number): void => {
    if (disposed) return;
    const clamped = Math.max(0, Math.min(dt, MAX_FRAME_SECONDS));
    const input: MovementInput =
      held !== null
        ? { type: 'holdPad', direction: held }
        : pendingTapX !== undefined
          ? { type: 'tapDestination', x: pendingTapX }
          : { type: 'none' };
    pendingTapX = undefined;

    const result = advance(state, input, clamped);
    state = result.state;
    syncWalker(walker, state);
    for (const event of result.events) options.onEvent?.(event);
    if (result.events.some((event) => event.type === 'fell')) {
      playFallFeedback(scene, walker, reducedMotion, options.onFallCheer);
    }
  };

  const reset = (): void => {
    state = createMovementState(options.path);
    clearInput();
    syncWalker(walker, state);
  };

  // A fresh view must not swallow taps meant for other views until the
  // integration enables movement for a movement beat.
  controls.setEnabled(false);
  syncWalker(walker, state);
  return {
    setEnabled: (value) => {
      enabled = value;
      controls.setEnabled(value);
      if (!value) clearInput();
    },
    step,
    // A deep clone, so a caller cannot reach the live `path` object through
    // the returned snapshot (`immutable-snapshots`).
    getState: () => structuredClone(state),
    reset,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      controls.dispose();
    },
  };
};