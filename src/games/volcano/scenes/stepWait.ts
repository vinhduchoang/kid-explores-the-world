/**
 * Waits that combine one guide prompt with one real Phaser input.
 *
 * A step settles on whichever comes first: the child's drag/tap/hold (which
 * also completes the guide prompt) or the guide's own escalation. A
 * non-critical prompt may auto-advance, which counts as completed so the stage
 * keeps its no-dead-end rule; a cancelled prompt is the only false result.
 */

import Phaser from 'phaser';

import { artScale, type GuideStep } from '../../../platform/contract';
import type { VolcanoStepContent } from '../content/steps';
import type { VolcanoTargetId } from '../content/targets';

/** Opens a prompt for one authored step. */
export type PromptOpener = (
  step: VolcanoStepContent,
  dragToId?: VolcanoTargetId,
) => GuideStep;

/** The pump's pressed pose, relative to its authored display scale. */
const PRESSED_SCALE = artScale(0.94);

/**
 * Waits for the active drag on `sprite` or the guide's auto-advance.
 *
 * The guide's auto-advance is treated as success because a non-critical step
 * must never strand the child; only a cancelled prompt returns `false`.
 */
export const waitForDragStep = (
  open: PromptOpener,
  step: VolcanoStepContent,
  sprite: Phaser.GameObjects.Image,
  dragToId: VolcanoTargetId,
): Promise<boolean> => {
  const guideStep = open(step, dragToId);

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const dragEvent = Phaser.Input.Events.GAMEOBJECT_DRAG;
    const endEvent = Phaser.Input.Events.GAMEOBJECT_DRAG_END;

    const finish = (completed: boolean): void => {
      if (settled) return;
      settled = true;
      sprite.off(dragEvent, onDrag);
      sprite.off(endEvent, onDragEnd);
      resolve(completed);
    };
    const onDrag = (
      _pointer: Phaser.Input.Pointer,
      dragX: number,
      dragY: number,
    ): void => {
      sprite.setPosition(dragX, dragY);
    };
    const onDragEnd = (): void => {
      guideStep.complete();
      finish(true);
    };

    sprite.on(dragEvent, onDrag);
    sprite.once(endEvent, onDragEnd);
    void guideStep.outcome.then((outcome) => finish(outcome !== 'cancelled'));
  });
};

/**
 * Waits for a tap on a critical control or for the guide to cancel the step.
 *
 * Critical prompts never auto-advance, so an outcome other than `acted` can
 * only be navigation or teardown; both return `false`.
 */
export const waitForTapStep = (
  open: PromptOpener,
  step: VolcanoStepContent,
  sprite: Phaser.GameObjects.Image,
): Promise<boolean> => {
  const guideStep = open(step);

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const event = Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN;

    const finish = (completed: boolean): void => {
      if (settled) return;
      settled = true;
      sprite.off(event, onPress);
      resolve(completed);
    };
    const onPress = (): void => {
      guideStep.complete();
      finish(true);
    };

    sprite.once(event, onPress);
    void guideStep.outcome.then((outcome) => finish(outcome !== 'cancelled'));
  });
};

/** The hold schedule and the per-tick pressure callback. */
export type HoldOptions = {
  /** Seconds of held input needed to reach a full ratio. */
  holdMs: number;
  /** The accumulation step; one `onProgress` call per tick while held. */
  tickMs: number;
  /** Receives the held ratio in 0..1; a guide/bridge completion receives 1. */
  onProgress: (ratio: number) => void;
};

/**
 * Waits for a press-and-wait hold on `sprite`.
 *
 * The pump is pressed down and accumulates only while the pointer is held.
 * Releasing anywhere pauses accumulation and keeps the elapsed time, so the
 * next press resumes from the same pressure; there is no failure path. A
 * bridge `complete(id)` or a guide auto-advance calls `onProgress(1)` before
 * resolving, so a completed step always leaves the gauge full. Only a
 * cancelled prompt resolves `false`.
 */
export const waitForHoldStep = (
  scene: Phaser.Scene,
  open: PromptOpener,
  step: VolcanoStepContent,
  sprite: Phaser.GameObjects.Image,
  options: HoldOptions,
): Promise<boolean> => {
  const guideStep = open(step);

  return new Promise<boolean>((resolve) => {
    let settled = false;
    let holding = false;
    let accumulatedMs = 0;
    let heldSince: number | null = null;
    let activePointer: Phaser.Input.Pointer | null = null;

    const downEvent = Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN;
    const outEvent = Phaser.Input.Events.GAMEOBJECT_POINTER_OUT;
    const upEvent = Phaser.Input.Events.GAMEOBJECT_POINTER_UP;
    const sceneUpEvent = Phaser.Input.Events.POINTER_UP;

    /** Held wall-clock time, including the current press when one is active. */
    const heldMs = (): number =>
      accumulatedMs + (heldSince === null ? 0 : performance.now() - heldSince);

    const finish = (completed: boolean): void => {
      if (settled) return;
      settled = true;
      holding = false;
      heldSince = null;
      ticker.remove(false);
      sprite.off(downEvent, press);
      sprite.off(outEvent, release);
      sprite.off(upEvent, release);
      scene.input.off(sceneUpEvent, release);
      sprite.setScale(artScale(1));
      resolve(completed);
    };

    /**
     * Reports the held ratio, completing at full.
     *
     * The ratio uses wall-clock time rather than a tick count: a throttled
     * frame loop (a busy device, a background tab, or an automated browser)
     * must not make a real hold take longer than the authored duration.
     */
    const report = (): void => {
      const ratio = Math.min(1, heldMs() / options.holdMs);
      options.onProgress(ratio);
      if (ratio >= 1) {
        guideStep.complete();
        finish(true);
      }
    };

    /** Pauses accumulation, keeps it for the next press, and reports it. */
    const release = (): void => {
      if (!holding) return;
      holding = false;
      if (heldSince !== null) {
        accumulatedMs += performance.now() - heldSince;
        heldSince = null;
      }
      sprite.setScale(artScale(1));
      if (!settled) {
        report();
      }
    };

    const press = (pointer: Phaser.Input.Pointer): void => {
      if (settled || holding) return;
      holding = true;
      activePointer = pointer;
      heldSince = performance.now();
      sprite.setScale(PRESSED_SCALE);
    };

    const tick = (): void => {
      if (settled || !holding) return;
      if (activePointer !== null && !activePointer.isDown) {
        release();
        return;
      }
      report();
    };

    const ticker = scene.time.addEvent({
      delay: options.tickMs,
      loop: true,
      callback: tick,
    });

    sprite.on(downEvent, press);
    sprite.on(outEvent, release);
    sprite.on(upEvent, release);
    scene.input.on(sceneUpEvent, release);
    void guideStep.outcome.then((outcome) => {
      if (outcome === 'cancelled') {
        finish(false);
        return;
      }
      options.onProgress(1);
      finish(true);
    });
  });
};