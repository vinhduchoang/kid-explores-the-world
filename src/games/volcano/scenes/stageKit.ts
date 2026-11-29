/**
 * The shared seam between the Volcano scene and its three stage controllers.
 *
 * The kit composes four small collaborators: pure play state, guide prompts,
 * input waits, and word moments. It never creates scene objects — every sprite
 * it touches was created once in `create` — and it is the only place a stage
 * can reach the guide, the progress port, or the target geometry.
 */

import type Phaser from 'phaser';

import type { GameHost, GuideStep, TargetRect } from '../../../platform/contract';
import type { VolcanoLineId, VolcanoWordStage } from '../content/lines';
import type { VolcanoStepContent } from '../content/steps';
import type { VolcanoTargetId } from '../content/targets';
import type { VolcanoState, VolcanoTransition } from '../logic';
import type { VolcanoArt } from './art';
import { createPromptController } from './promptController';
import { createStateController } from './stateController';
import {
  waitForDragStep as waitForDrag,
  waitForHoldStep as waitForHold,
  waitForTapStep as waitForTap,
  type HoldOptions,
} from './stepWait';
import { runWordMoments, sayLine } from './wordMoments';

/** Everything a kit needs; the scene builds exactly one per mount. */
export type StageKitOptions = {
  scene: Phaser.Scene;
  host: GameHost;
  art: VolcanoArt;
  /** True once the host has begun tearing this mount down. */
  isCancelled: () => boolean;
  /** True when the OS asks for reduced motion; decorative loops stay off. */
  reducedMotion: boolean;
};

/** The ability set the stage controllers use. */
export type VolcanoStageKit = {
  scene: Phaser.Scene;
  host: GameHost;
  art: VolcanoArt;
  reducedMotion: boolean;
  getState(): VolcanoState;
  apply(transition: VolcanoTransition): void;
  reset(): void;
  isCancelled(): boolean;
  viewportRect(id: VolcanoTargetId): TargetRect;
  promptStep(step: VolcanoStepContent): GuideStep;
  waitForDragStep(
    step: VolcanoStepContent,
    sprite: Phaser.GameObjects.Image,
    dragToId: VolcanoTargetId,
  ): Promise<boolean>;
  waitForTapStep(step: VolcanoStepContent, sprite: Phaser.GameObjects.Image): Promise<boolean>;
  waitForHoldStep(
    step: VolcanoStepContent,
    sprite: Phaser.GameObjects.Image,
    options: HoldOptions,
  ): Promise<boolean>;
  sayLine(lineId: VolcanoLineId): Promise<void>;
  runWordMoments(stage: VolcanoWordStage): Promise<boolean>;
  completeStep(id: string): void;
  activeStepIds(): string[];
};

/** Builds the one kit for a scene, including its mutable play state. */
export const createStageKit = (options: StageKitOptions): VolcanoStageKit => {
  const { scene, host, art } = options;
  const state = createStateController(host);
  const prompts = createPromptController({ scene, host, art });

  return {
    scene,
    host,
    art,
    reducedMotion: options.reducedMotion,
    getState: state.getState,
    apply: state.apply,
    reset: () => {
      prompts.cancelActiveSteps();
      state.reset();
    },
    isCancelled: options.isCancelled,
    viewportRect: prompts.viewportRect,
    promptStep: (step) => prompts.promptStep(step),
    waitForDragStep: (step, sprite, dragToId) =>
      waitForDrag(prompts.promptStep, step, sprite, dragToId),
    waitForTapStep: (step, sprite) => waitForTap(prompts.promptStep, step, sprite),
    waitForHoldStep: (step, sprite, holdOptions) =>
      waitForHold(scene, prompts.promptStep, step, sprite, holdOptions),
    sayLine: (lineId) => sayLine(host, lineId),
    runWordMoments: (stage) => runWordMoments(host, options.isCancelled, stage),
    completeStep: prompts.completeStep,
    activeStepIds: prompts.activeStepIds,
  };
};