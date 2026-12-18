/**
 * The rescue story kit's public contract: options in, seam out.
 *
 * Kept beside the implementation so `storyKit.ts` stays focused on the input
 * wiring and the state mechanics, and so the scene and the story loop import
 * one stable seam type without reaching into the kit's internals.
 */

import type Phaser from 'phaser';

import type { GameHost, GuideStep, TargetRect } from '../../../platform/contract';
import type { RescueStepContent } from '../content/steps';
import type { RescueTargetId } from '../content/targets';
import type { StoryEvent, StoryState } from '../storyMachine';
import type { StorySave } from '../storySave';
import type { RescueArt } from './art';
import type { DialogueLineId } from './dialogueLooks';
import type { ZoneLayers } from './zoneLayers';

/** Everything one mount hands the kit. */
export type RescueKitOptions = {
  scene: Phaser.Scene;
  host: GameHost;
  art: RescueArt;
  /** The phased zone layers; the kit keeps them on the committed zone. */
  zones: ZoneLayers;
  /** True once the host has begun tearing this mount down. */
  isCancelled: () => boolean;
  /** True when the OS asks for reduced motion; decorative loops stay off. */
  reducedMotion: boolean;
  /** A line is about to be spoken; the dialogue card presents it (no text). */
  onSay?: (lineId: DialogueLineId) => void;
  /** The line settled; the dialogue card may leave the stage. */
  onSayEnd?: (lineId: DialogueLineId) => void;
  /** The machine's celebrate effect; the scene wires the platform celebration. */
  onCelebrate?: () => void;
  /** The walker's live pose after movement, for the Pip companion to follow. */
  onMovementPose?: (x: number, y: number, facing: 'left' | 'right') => void;
  /** True while a modal gate (the resume recap) swallows stage input. */
  isInputBlocked?: () => boolean;
};

/** The seam the scene and the story loop consume. */
export type RescueStoryKit = {
  scene: Phaser.Scene;
  art: RescueArt;
  getState(): StoryState;
  /** Advances the machine, syncs the views, and dispatches its effects. */
  apply(event: StoryEvent): Promise<StoryState>;
  /** Fire-and-forget apply for scene handlers; a failure is logged in DEV. */
  applyQuietly(event: StoryEvent): void;
  /** Restores a validated save without effects (the resume path). */
  restore(save: StorySave): void;
  /** The shutdown reset: cancels prompts, disposes views, keeps committed state. */
  reset(): void;
  isCancelled(): boolean;
  viewportRect(id: RescueTargetId): TargetRect;
  promptStep(step: RescueStepContent): GuideStep;
  completeStep(id: string): void;
  cancelActiveSteps(): void;
  activeStepIds(): string[];
  sayLine(lineId: DialogueLineId): Promise<void>;
  onStateChange(listener: (state: StoryState) => void): () => void;
  /** The scene's update feeds ONLY this: one movement reducer frame. */
  stepMovement(dt: number): void;
};