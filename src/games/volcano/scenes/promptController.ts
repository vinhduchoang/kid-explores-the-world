/**
 * Volcano Lab's guide prompts and the live step registry.
 *
 * Every prompt carries the same viewport resolver the guide overlay and the
 * E2E adapter use, and registers its handle so the bridge can complete it by
 * ID. Settled handles remove themselves; `cancelActiveSteps` settles the rest
 * during a replay or teardown.
 */

import type Phaser from 'phaser';

import type { GameHost, GuideStep, TargetRect } from '../../../platform/contract';
import { VOLCANO_LINES } from '../content/lines';
import type { VolcanoStepContent } from '../content/steps';
import type { VolcanoTargetId } from '../content/targets';
import type { VolcanoArt } from './art';
import { targetViewportRect } from './viewport';

/** What the stage controllers can ask of the prompt layer. */
export type PromptController = {
  viewportRect(id: VolcanoTargetId): TargetRect;
  promptStep(step: VolcanoStepContent, dragToId?: VolcanoTargetId): GuideStep;
  completeStep(id: string): void;
  cancelActiveSteps(): void;
  activeStepIds(): string[];
};

export type PromptControllerOptions = {
  scene: Phaser.Scene;
  host: GameHost;
  art: VolcanoArt;
};

/** Builds the prompt layer for one scene. */
export const createPromptController = ({
  scene,
  host,
  art,
}: PromptControllerOptions): PromptController => {
  const activeSteps = new Map<string, GuideStep>();

  const promptStep = (
    step: VolcanoStepContent,
    dragToId?: VolcanoTargetId,
  ): GuideStep => {
    const line = VOLCANO_LINES[step.lineId];
    const guideStep = host.guide.prompt({
      id: step.id,
      target: () => targetViewportRect(scene, art, step.targetId),
      action: step.action,
      dragTo: dragToId === undefined ? undefined : () => targetViewportRect(scene, art, dragToId),
      line,
      wordIds: line.keyWords,
      critical: step.critical,
    });

    activeSteps.set(step.id, guideStep);
    void guideStep.outcome.then(() => activeSteps.delete(step.id));
    return guideStep;
  };

  return {
    viewportRect: (id) => targetViewportRect(scene, art, id),
    promptStep,
    completeStep: (id) => {
      activeSteps.get(id)?.complete();
    },
    cancelActiveSteps: () => {
      for (const step of activeSteps.values()) {
        step.cancel();
      }
      activeSteps.clear();
    },
    activeStepIds: () => [...activeSteps.keys()],
  };
};