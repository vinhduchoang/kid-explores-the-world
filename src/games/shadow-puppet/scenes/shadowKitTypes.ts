/**
 * The story kit's public contract: options in, seam out.
 *
 * Kept beside the implementation so `storyKit.ts` stays focused on the state
 * and effect mechanics, and so the boot step imports one stable seam type
 * without reaching into the kit's internals.
 */

import type Phaser from 'phaser';

import type { GameHost, GuideStep, TargetRect } from '../../../platform/contract';
import type { ShadowLineId } from '../content/lines';
import type { ShadowStepContent } from '../content/steps';
import type { ShadowTargetId } from '../content/targets';
import type { DragPoint, DraggedItem } from '../dragRules';
import type { StoryEvent, StoryState } from '../storyMachine';
import type { StorySave } from '../storySave';
import type { FestivalArt } from './art';
import type { ProjectionShadows } from './projectionShadows';

/** Everything one mount hands the kit. */
export type ShadowKitOptions = {
  scene: Phaser.Scene;
  host: GameHost;
  art: FestivalArt;
  /** True once the host has begun tearing this mount down. */
  isCancelled: () => boolean;
  /** True when the OS asks for reduced motion; decorative loops stay off. */
  reducedMotion: boolean;
  /** A line is about to be spoken; the dialogue card presents it (no text). */
  onSay?: (lineId: ShadowLineId) => void;
  /** The line settled; the dialogue card may leave the stage. */
  onSayEnd?: (lineId: ShadowLineId) => void;
  /** The celebration trigger the boot step wires to the UI layer. */
  onCelebrate?: () => void;
};

/** The seam the scene and the mission flow consume. */
export type ShadowStoryKit = {
  scene: Phaser.Scene;
  art: FestivalArt;
  shadows: ProjectionShadows;
  getState(): StoryState;
  /** Advances the machine, syncs the stage, and dispatches its effects. */
  apply(event: StoryEvent): Promise<StoryState>;
  /** Fire-and-forget apply for scene handlers; a failure is logged in DEV. */
  applyQuietly(event: StoryEvent): void;
  /** Restores a validated save without effects (the resume path). */
  restore(save: StorySave): void;
  /** The shutdown reset: cancels prompts, disposes input, keeps committed state. */
  reset(): void;
  isCancelled(): boolean;
  viewportRect(id: ShadowTargetId): TargetRect;
  promptStep(step: ShadowStepContent): GuideStep;
  completeStep(id: string): void;
  cancelActiveSteps(): void;
  activeStepIds(): string[];
  sayLine(lineId: ShadowLineId): Promise<void>;
  onStateChange(listener: (state: StoryState) => void): () => void;
  /** The guide's demonstration motion; it never emits a commit. */
  dragTo(item: DraggedItem, to: DragPoint): Promise<boolean>;
};