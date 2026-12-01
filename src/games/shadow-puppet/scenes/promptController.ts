/**
 * The festival's guide prompts and the live step registry.
 *
 * Every prompt carries the same viewport resolver the guide overlay and the
 * E2E adapter use, so a pulse lands on the sprite at every viewport. Settled
 * handles remove themselves; `cancelActiveSteps` settles the rest during a
 * replay or teardown. Critical flags are read from `content/steps.ts`, so the
 * four critical goals (lamp, first shadow, first size match, bell) wait for
 * the child while the other steps may auto-advance (BR-SHADOW-10).
 */

import type Phaser from 'phaser';

import {
  gameRectToViewport,
  type GameHost,
  type GuideStep,
  type TargetRect,
} from '../../../platform/contract';
import { SHADOW_LINES } from '../content/lines';
import type { ShadowStepContent } from '../content/steps';
import { TARGET_RECTS, type ShadowTargetId } from '../content/targets';
import { FESTIVAL_HEIGHT, FESTIVAL_WIDTH } from '../designSurface';
import type { FestivalArt } from './art';

/** The measured canvas box, in viewport CSS pixels. */
const canvasRectOf = (scene: Phaser.Scene): TargetRect => {
  const rect = scene.game.canvas.getBoundingClientRect();
  return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
};

/** The FIT mapping inputs for the current canvas size. */
const fitOptions = (scene: Phaser.Scene) => ({
  baseWidth: FESTIVAL_WIDTH,
  baseHeight: FESTIVAL_HEIGHT,
  canvasRect: canvasRectOf(scene),
});

/** Converts one fixed game-space rect to viewport pixels. */
const staticViewportRect = (scene: Phaser.Scene, rect: TargetRect): TargetRect =>
  gameRectToViewport(rect, fitOptions(scene));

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

/**
 * Resolves one declared target through its live sprite when the scene has one.
 *
 * The sprite is authoritative while it exists: it reflects a drag in progress
 * or a moved puppet. Falling back to the authored rect keeps a cue usable
 * before the art exists.
 */
const targetViewportRect = (
  scene: Phaser.Scene,
  art: FestivalArt,
  id: ShadowTargetId,
): TargetRect => {
  const sprite = art.byTarget[id];
  return sprite === undefined
    ? staticViewportRect(scene, TARGET_RECTS[id])
    : spriteViewportRect(scene, sprite);
};

/** What the mission controllers and the kit can ask of the prompt layer. */
export type PromptController = {
  viewportRect(id: ShadowTargetId): TargetRect;
  promptStep(step: ShadowStepContent): GuideStep;
  completeStep(id: string): void;
  cancelActiveSteps(): void;
  activeStepIds(): string[];
};

/** Everything the prompt layer needs from one mount. */
export type PromptControllerOptions = {
  scene: Phaser.Scene;
  host: GameHost;
  art: FestivalArt;
};

/** Builds the prompt layer for one scene. */
export const createPromptController = ({
  scene,
  host,
  art,
}: PromptControllerOptions): PromptController => {
  const activeSteps = new Map<string, GuideStep>();

  const promptStep = (step: ShadowStepContent): GuideStep => {
    const line = SHADOW_LINES[step.lineId];
    const dragToId = step.dragToId;
    // The guide points at one sprite; bring it above any other puppet it
    // overlaps (the three rails are 40 px apart), so pressing the target the
    // child is shown grabs that puppet and not its neighbour.
    const prompted = art.byTarget[step.targetId];
    if (prompted !== undefined) {
      scene.children.bringToTop(prompted);
    }
    const guideStep = host.guide.prompt({
      id: step.id,
      target: () => targetViewportRect(scene, art, step.targetId),
      action: step.action,
      dragTo:
        dragToId === undefined ? undefined : () => targetViewportRect(scene, art, dragToId),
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