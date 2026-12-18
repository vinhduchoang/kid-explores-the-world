import { describe, expect, it, vi } from 'vitest';
import type Phaser from 'phaser';

import {
  createPromptHost,
  fakeScene,
  flush,
} from '../__fixtures__/promptControllerFixtures';
import { RESCUE_LINES } from '../content/lines';
import { RESCUE_STEPS, type RescueStepContent } from '../content/steps';
import { TARGET_RECTS, type RescueTargetId } from '../content/targets';
import {
  createPromptController,
  demoOutcomeFor,
  escalationFor,
} from './promptController';

/**
 * The prompt escalation decision table (CK-35, BR-RESCUE-15).
 *
 * Criticality comes from the authored step table and reaches the guide
 * unchanged: a critical step never auto-advances; a non-critical step is
 * performed only after the ghost-hand demonstration. The one-demo gate is the
 * contract seam, not a game-local copy.
 */

/** The authored step with this ID; a miss is a test bug, so it throws. */
const stepById = (id: string): RescueStepContent => {
  const step = RESCUE_STEPS.find((candidate) => candidate.id === id);
  if (step === undefined) throw new Error(`missing authored step: ${id}`);
  return step;
};

describe('the escalation decision table', () => {
  it.each(RESCUE_STEPS.map((step) => [step.id, step] as const))(
    'passes %s criticality from the single step table to the guide',
    (_id, step) => {
      const { host, prompts } = createPromptHost();
      const controller = createPromptController({ scene: fakeScene(), host });

      controller.promptStep(step);

      expect(prompts[0].critical).toBe(step.critical);
      expect(prompts[0].line).toBe(RESCUE_LINES[step.lineId]);
      expect(prompts[0].action).toBe(step.action);
      expect(escalationFor(step).autoAdvancesAfterDemo).toBe(!step.critical);
    },
  );

  it('never auto-advances a critical step, even if the guide settles it auto', () => {
    for (const step of RESCUE_STEPS.filter((candidate) => candidate.critical)) {
      expect(demoOutcomeFor(step, true)).toBe('wait-for-child');
      expect(demoOutcomeFor(step, false)).toBe('wait-for-child');
    }
  });

  it('advances a non-critical step only after a completed demonstration', () => {
    for (const step of RESCUE_STEPS.filter((candidate) => !candidate.critical)) {
      expect(demoOutcomeFor(step, false)).toBe('wait-for-child');
      expect(demoOutcomeFor(step, true)).toBe('auto-advance');
    }
  });
});

describe('prompt flow', () => {
  it('performs a non-critical step once after the guide auto-advances it', async () => {
    const onAutoAdvance = vi.fn();
    const { host, steps } = createPromptHost();
    const controller = createPromptController({ scene: fakeScene(), host, onAutoAdvance });
    const step = stepById('ch1-cart');

    controller.promptStep(step);
    steps[0].settle('auto');
    await flush();

    expect(onAutoAdvance).toHaveBeenCalledTimes(1);
    expect(onAutoAdvance).toHaveBeenCalledWith(step);
    expect(controller.activeStepIds()).toEqual([]);
  });

  it('does not perform a step the child acted on', async () => {
    const onAutoAdvance = vi.fn();
    const { host, steps } = createPromptHost();
    const controller = createPromptController({ scene: fakeScene(), host, onAutoAdvance });

    controller.promptStep(stepById('ch1-talk'));
    steps[0].settle('acted');
    await flush();

    expect(onAutoAdvance).not.toHaveBeenCalled();
  });

  it('replaces a re-prompted step instead of leaving a stale prompt', async () => {
    const onAutoAdvance = vi.fn();
    const { host, steps } = createPromptHost();
    const controller = createPromptController({ scene: fakeScene(), host, onAutoAdvance });
    const step = stepById('ch1-cart');

    controller.promptStep(step);
    controller.promptStep(step);
    await flush();

    await expect(steps[0].outcome).resolves.toBe('cancelled');
    expect(controller.activeStepIds()).toEqual(['ch1-cart']);
    expect(onAutoAdvance).not.toHaveBeenCalled();

    steps[1].settle('auto');
    await flush();
    expect(onAutoAdvance).toHaveBeenCalledTimes(1);
    expect(controller.activeStepIds()).toEqual([]);
  });

  it('keeps the run alive when a scene auto-advance throws', async () => {
    const { host, steps } = createPromptHost();
    const controller = createPromptController({
      scene: fakeScene(),
      host,
      onAutoAdvance: () => { throw new Error('scene action failed'); },
    });

    controller.promptStep(stepById('ch1-cart'));
    steps[0].settle('auto');
    await expect(flush()).resolves.toBeUndefined();
    expect(controller.activeStepIds()).toEqual([]);
  });

  it('tracks active steps and settles them on complete and cancel', async () => {
    const { host, steps } = createPromptHost();
    const controller = createPromptController({ scene: fakeScene(), host });

    controller.promptStep(stepById('ch1-talk'));
    controller.promptStep(stepById('ch2-wrench'));
    expect(controller.activeStepIds()).toEqual(['ch1-talk', 'ch2-wrench']);

    controller.completeStep('ch1-talk');
    await flush();
    expect(controller.activeStepIds()).toEqual(['ch2-wrench']);

    controller.cancelActiveSteps();
    await flush();
    expect(controller.activeStepIds()).toEqual([]);
    await expect(steps[1].outcome).resolves.toBe('cancelled');
  });

  it('serializes the scene demonstrations through the contract demo gate', () => {
    const { host } = createPromptHost();
    const controller = createPromptController({ scene: fakeScene(), host });
    const superseded = vi.fn();
    const current = vi.fn();

    controller.demoGate.begin(superseded);
    const token = controller.demoGate.begin(current);

    expect(superseded).toHaveBeenCalledTimes(1);
    expect(superseded).toHaveBeenCalledWith(false);
    expect(controller.demoGate.complete(token, true)).toBe(true);
    expect(current).toHaveBeenCalledTimes(1);
    expect(current).toHaveBeenCalledWith(true);
  });
});

describe('target resolution', () => {
  it('falls back to the authored rect when no sprite exists', () => {
    const { host, prompts } = createPromptHost();
    const controller = createPromptController({ scene: fakeScene(), host });

    controller.promptStep(stepById('ch1-mountain'));
    const resolved = (prompts[0].target as () => { x: number; y: number })();

    expect(resolved).toEqual(TARGET_RECTS.mountain);
    expect(controller.viewportRect('pad-left')).toEqual(TARGET_RECTS['pad-left']);
  });

  it('prefers a live sprite measurement and brings it to the top', () => {
    const { host, prompts } = createPromptHost();
    const bounds = { x: 100, y: 50, width: 140, height: 140 };
    const sprite = { getBounds: () => bounds } as unknown as Phaser.GameObjects.Image;
    const sprites: Partial<Record<RescueTargetId, Phaser.GameObjects.Image>> = { mountain: sprite };
    const scene = fakeScene();
    const controller = createPromptController({ scene, host, sprites });

    controller.promptStep(stepById('ch1-mountain'));
    const resolved = (prompts[0].target as () => typeof bounds)();

    expect(resolved).toEqual(bounds);
    expect(scene.children.bringToTop).toHaveBeenCalledWith(sprite);
  });

  it('demonstrates the authored drag destination only for drag steps', () => {
    const { host, prompts } = createPromptHost();
    const controller = createPromptController({ scene: fakeScene(), host });

    controller.promptStep(stepById('ch2-assembly'));
    controller.promptStep(stepById('ch1-talk'));

    const dragTo = prompts[0].dragTo as () => { x: number; y: number };
    expect(dragTo()).toEqual(TARGET_RECTS['slot-wheels']);
    expect(prompts[1].dragTo).toBeUndefined();
  });
});