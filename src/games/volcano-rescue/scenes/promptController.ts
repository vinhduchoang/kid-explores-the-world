/**
 * The guide prompts, the BR-8 escalation wiring, and the one-demo gate.
 *
 * The platform GuideEngine owns the timing: it re-speaks the shorter line and
 * pulses the target at about 6 s, shows the ghost hand at about 12 s, and
 * auto-advances only a non-critical prompt. This controller feeds it the
 * authored step content — line, action, drag destination, and the critical
 * flag read from `content/steps.ts`, the single source of criticality — and
 * performs the scene's own turn only when the guide's demonstration settled
 * and the step is non-critical (BR-RESCUE-15).
 *
 * The guide's ghost hand and the scene's own demonstrations share the contract
 * `storyDemoGate`, so a new demo supersedes an older one instead of leaving a
 * step awaiting a killed tween forever (CK-24).
 */

import type Phaser from 'phaser';

import {
  createDemoGate,
  gameRectToViewport,
  type DemoGate,
  type GameHost,
  type GuideStep,
  type TargetRect,
} from '../../../platform/contract';
import { RESCUE_LINES } from '../content/lines';
import type { RescueStepContent } from '../content/steps';
import { TARGET_RECTS, type RescueTargetId } from '../content/targets';
import { RESCUE_HEIGHT, RESCUE_WIDTH } from '../designSurface';
import { logDev } from './storyPorts';

/** The measured canvas box, in viewport CSS pixels. */
const canvasRectOf = (scene: Phaser.Scene): TargetRect => {
  const rect = scene.game.canvas.getBoundingClientRect();
  return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
};

/** The FIT mapping inputs for the current canvas size. */
const fitOptions = (scene: Phaser.Scene) => ({
  baseWidth: RESCUE_WIDTH,
  baseHeight: RESCUE_HEIGHT,
  canvasRect: canvasRectOf(scene),
});

/** Converts one fixed game-space rect to viewport pixels. */
const staticViewportRect = (scene: Phaser.Scene, rect: TargetRect): TargetRect =>
  gameRectToViewport(rect, fitOptions(scene));

/** Live sprites for the targets the scene has art for; absent keys fall back. */
export type PromptSprites = Partial<Record<RescueTargetId, Phaser.GameObjects.Image>>;

/** Converts a sprite's live bounds, so a cue follows a moving or pulsed sprite. */
const spriteViewportRect = (
  scene: Phaser.Scene,
  sprite: Phaser.GameObjects.Image,
): TargetRect => {
  const bounds = sprite.getBounds();
  return gameRectToViewport(
    { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height },
    fitOptions(scene),
  );
};

/** Resolves one target through its live sprite when the scene has one. */
const targetViewportRect = (
  scene: Phaser.Scene,
  sprites: PromptSprites | undefined,
  id: RescueTargetId,
): TargetRect => {
  const sprite = sprites?.[id];
  return sprite === undefined
    ? staticViewportRect(scene, TARGET_RECTS[id])
    : spriteViewportRect(scene, sprite);
};

/** How one authored step escalates while the child stays idle (BR-8). */
export type StepEscalation = {
  /** Passed to the guide unchanged: a critical step waits for the child. */
  critical: boolean;
  /** Only a non-critical step may auto-advance after its demonstration. */
  autoAdvancesAfterDemo: boolean;
};

/** The authored decision table for one step; criticality has one owner. */
export const escalationFor = (step: Pick<RescueStepContent, 'critical'>): StepEscalation => ({
  critical: step.critical,
  autoAdvancesAfterDemo: !step.critical,
});

/** What the game does after a demonstration settles for a step. */
export type DemoOutcome = 'auto-advance' | 'wait-for-child';

/**
 * The demo decision table: a critical step always waits for the child; a
 * non-critical step is performed by the scene only after the ghost hand ran.
 */
export const demoOutcomeFor = (
  step: Pick<RescueStepContent, 'critical'>,
  demoCompleted: boolean,
): DemoOutcome => (demoCompleted && !step.critical ? 'auto-advance' : 'wait-for-child');

/** Everything the prompt layer needs from one mount. */
export type PromptControllerOptions = {
  scene: Phaser.Scene;
  host: GameHost;
  /** Live sprites for the resolved targets; authored rects cover the rest. */
  sprites?: PromptSprites;
  /** Performs a non-critical step after the guide's ghost-hand demonstration. */
  onAutoAdvance?(step: RescueStepContent): void;
};

/** What the scene and the story loop can ask of the prompt layer. */
export type PromptController = {
  viewportRect(id: RescueTargetId): TargetRect;
  promptStep(step: RescueStepContent): GuideStep;
  completeStep(id: string): void;
  cancelActiveSteps(): void;
  activeStepIds(): string[];
  /** The contract gate the scene's own demonstrations serialize through. */
  demoGate: DemoGate;
};

/** Performs an auto-advanced step without letting a scene bug stop the run. */
const performAutoAdvance = (
  options: PromptControllerOptions,
  step: RescueStepContent,
): void => {
  try {
    options.onAutoAdvance?.(step);
  } catch (error) {
    // A failed scene action must not strand the story; development keeps the
    // evidence for the fix (log-before-swallowing).
    logDev(`auto-advance failed for step "${step.id}".`, error);
  }
};

/** Builds the prompt layer for one scene. */
export const createPromptController = (options: PromptControllerOptions): PromptController => {
  const { scene, host } = options;
  const activeSteps = new Map<string, GuideStep>();
  const demoGate = createDemoGate();

  const promptStep = (step: RescueStepContent): GuideStep => {
    // Re-prompting the same step must replace the old prompt; leaving it
    // pending would keep a stale outcome that can settle later by surprise.
    activeSteps.get(step.id)?.cancel();
    const line = RESCUE_LINES[step.lineId];
    const dragToId = step.dragToId;
    const prompted = options.sprites?.[step.targetId];
    if (prompted !== undefined) {
      scene.children.bringToTop(prompted);
    }
    const guideStep = host.guide.prompt({
      id: step.id,
      target: () => targetViewportRect(scene, options.sprites, step.targetId),
      action: step.action,
      dragTo:
        dragToId === undefined
          ? undefined
          : () => targetViewportRect(scene, options.sprites, dragToId),
      line,
      wordIds: line.keyWords,
      critical: escalationFor(step).critical,
    });

    activeSteps.set(step.id, guideStep);
    void guideStep.outcome.then((outcome) => {
      // A superseded prompt settles too; only the current one may act.
      const isCurrent = activeSteps.get(step.id) === guideStep;
      if (!isCurrent) {
        return;
      }
      activeSteps.delete(step.id);
      // The guide settles `auto` only after the ghost-hand demonstration, so
      // the outcome is the demonstration fact the decision table reads.
      if (demoOutcomeFor(step, outcome === 'auto') === 'auto-advance') {
        performAutoAdvance(options, step);
      }
    });
    return guideStep;
  };

  return {
    viewportRect: (id) => targetViewportRect(scene, options.sprites, id),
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
    demoGate,
  };
};