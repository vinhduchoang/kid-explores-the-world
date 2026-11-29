/**
 * Builds the phase-facing context from the live scene.
 *
 * The scene stays the owner of state, phases, and teardown; this adapter
 * exposes exactly the narrow `PhaseContext` surface controllers are allowed to
 * use, delegating geometry and motion to the board helpers. Keeping it here
 * prevents the scene from growing into a mixed input/geometry/state class.
 */

import type Phaser from 'phaser';

import { gameRectToViewport } from '../../../platform/contract';
import type { GameHost, TargetRect } from '../../../platform/contract';
import type { TeachBoard } from './board';
import {
  binAt,
  moveGuessToyIntoBin,
  moveToyIntoBin,
  returnGuessToyHome,
  returnToyHome,
  showGuessToy,
  showReplay,
} from './boardMotion';
import { GAME_HEIGHT, GAME_WIDTH } from '../content/targets';
import type { TeachCogState } from '../logic';
import type { PhaseContext, SceneTarget } from './phaseContext';

/** The scene-owned operations the adapter forwards; no behaviour lives here. */
export type PhaseContextCallbacks = {
  host: GameHost;
  board: () => TeachBoard;
  getState: () => TeachCogState;
  setState: (next: TeachCogState) => void;
  isCurrent: (runId: number) => boolean;
  setToyDraggable: (toy: Phaser.GameObjects.Image, draggable: boolean) => void;
  noteWordShown: (wordId: string) => void;
  startGuessPhase: (runId: number) => void;
  startCorrectPhase: (runId: number) => void;
  restartGame: () => void;
  guardTask: (task: Promise<void>, runId: number) => void;
};

/** Maps live game-space bounds to viewport CSS pixels for the DOM guide. */
export const viewportRectOf = (scene: Phaser.Scene, target: SceneTarget): TargetRect => {
  const bounds = target.getBounds();
  const canvasRect = scene.game.canvas.getBoundingClientRect();
  return gameRectToViewport(
    { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height },
    { baseWidth: GAME_WIDTH, baseHeight: GAME_HEIGHT, canvasRect },
  );
};

/** Composes the one phase context for this scene lifetime. */
export const createPhaseContext = (
  scene: Phaser.Scene,
  callbacks: PhaseContextCallbacks,
): PhaseContext => ({
  host: callbacks.host,
  get board(): TeachBoard {
    return callbacks.board();
  },
  getState: callbacks.getState,
  setState: callbacks.setState,
  isCurrent: callbacks.isCurrent,
  viewportRectOf: (target) => viewportRectOf(scene, target),
  setToyDraggable: callbacks.setToyDraggable,
  binAt: (x, y) => binAt(callbacks.board(), x, y),
  returnToyHome: (toy) => returnToyHome(scene, toy),
  moveToyIntoBin: (toy, image) => moveToyIntoBin(scene, callbacks.board(), toy, image),
  showGuessToy: () => showGuessToy(scene, callbacks.board()),
  returnGuessToyHome: () => returnGuessToyHome(scene, callbacks.board()),
  moveGuessToyIntoBin: (bin) => moveGuessToyIntoBin(scene, callbacks.board(), bin),
  setGuessToyDraggable: (draggable) =>
    callbacks.setToyDraggable(callbacks.board().guessToy, draggable),
  showReplay: () => showReplay(scene, callbacks.board()),
  noteWordShown: callbacks.noteWordShown,
  startGuessPhase: callbacks.startGuessPhase,
  startCorrectPhase: callbacks.startCorrectPhase,
  restartGame: callbacks.restartGame,
  guardTask: callbacks.guardTask,
});