/**
 * The narrow scene surface each phase controller needs.
 *
 * Phases never import Phaser directly and never touch input plumbing: they ask
 * the scene for geometry, motion, state changes, and phase transitions. This
 * keeps every controller pure orchestration and makes the scene the single
 * owner of display objects and drag input (CK-33).
 */

import type Phaser from 'phaser';

import type { GameHost, TargetRect } from '../../../platform/contract';
import type { BinId } from '../classifier';
import type { TeachToy } from '../content/steps';
import type { TeachCogState } from '../logic';
import type { TeachBoard } from './board';

/** The scene objects a guide target or the E2E adapter may measure. */
export type SceneTarget = Phaser.GameObjects.Image | Phaser.GameObjects.Container;

/** One phase of the lesson; the scene swaps controllers on transitions. */
export type PhaseController = {
  start(): void;
  cancel(): void;
  /** A toy was released; only the teach and correction phases react. */
  handleDrop?(object: Phaser.GameObjects.Image, pointer: Phaser.Input.Pointer): void;
  /** E2E-only controlled completion, keyed by step, target, or phase name. */
  completeStep?(id: string): void;
};

/** Everything a phase may ask the scene to do, and nothing else. */
export type PhaseContext = {
  host: GameHost;
  board: TeachBoard;
  getState(): TeachCogState;
  setState(next: TeachCogState): void;
  /** False after a reset or unmount, so late async work stops silently. */
  isCurrent(runId: number): boolean;
  /** Converts live game-space bounds into viewport CSS pixels for the guide. */
  viewportRectOf(target: SceneTarget): TargetRect;
  /** Enables/disables drag input on one toy without creating any object. */
  setToyDraggable(toy: Phaser.GameObjects.Image, draggable: boolean): void;
  /** Which bin contains a point, or `null` for a miss. */
  binAt(x: number, y: number): BinId | null;
  returnToyHome(toy: Phaser.GameObjects.Image): void;
  moveToyIntoBin(toy: TeachToy, image: Phaser.GameObjects.Image): void;
  showGuessToy(): void;
  returnGuessToyHome(): void;
  moveGuessToyIntoBin(bin: BinId): void;
  setGuessToyDraggable(draggable: boolean): void;
  showReplay(): void;
  /** Records that a word moment was surfaced, for the lesson's six-word set. */
  noteWordShown(wordId: string): void;
  startGuessPhase(runId: number): void;
  startCorrectPhase(runId: number): void;
  restartGame(): void;
  /** Routes an async failure to the shell's "this game is napping" screen. */
  guardTask(task: Promise<void>, runId: number): void;
};