/**
 * Waits that combine one guide prompt with one real Phaser input.
 *
 * A step settles on whichever comes first: the child's drag/tap (which also
 * completes the guide prompt) or the guide's own escalation. A non-critical
 * prompt may auto-advance, which counts as completed so the stage keeps its
 * no-dead-end rule; a cancelled prompt is the only false result.
 */

import Phaser from 'phaser';

import type { GuideStep } from '../../../platform/contract';
import type { VolcanoStepContent } from '../content/steps';
import type { VolcanoTargetId } from '../content/targets';

/** Opens a prompt for one authored step. */
export type PromptOpener = (
  step: VolcanoStepContent,
  dragToId?: VolcanoTargetId,
) => GuideStep;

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