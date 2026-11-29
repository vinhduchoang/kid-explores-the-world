/**
 * Pure projections for the E2E adapter.
 *
 * The bridge receives a stable per-game adapter record and the game registers
 * these three read/drive functions on it. Keeping the projection here (rather
 * than inside the Phaser scene) makes the shape easy to read and lets the
 * scene file stay focused on lifecycle and input.
 */

import type { TargetRect } from '../../../platform/contract';
import type { BinId, SortExample, ToySpec } from '../classifier';
import { TEACH_STEPS, TEACH_TOYS } from '../content/steps';
import type { TeachCogState, TeachPhase } from '../logic';
import type { TeachBoard } from './board';
import type { SceneTarget } from './phaseContext';

/** The serialisable snapshot Playwright reads through `getGameState`. */
export type TeachTestState = {
  phase: TeachPhase;
  examples: readonly SortExample[];
  exampleCount: number;
  probe: ToySpec | null;
  predictionBin: BinId | null;
  correctBin: BinId | null;
  designedWrong: boolean;
  completed: boolean;
  /** The step or object a test should complete or drag next. */
  activeTargetId: string | null;
  /** Every word moment surfaced during this play, in order. */
  wordsShown: readonly string[];
};

/** Everything a test projection needs from the live scene. */
export type TestAccessSource = {
  state: TeachCogState;
  board: TeachBoard | null;
  wordsShown: readonly string[];
  viewportRectOf(target: SceneTarget): TargetRect;
  completeStep(id: string): void;
  restart(): void;
};

/** The next step/object for the current phase, or `null` between phases. */
const activeTargetIdOf = (state: TeachCogState): string | null => {
  switch (state.phase) {
    case 'teach':
      return TEACH_STEPS[state.examples.length]?.targetId ?? null;
    case 'guess':
    case 'correct':
      return 'guess-toy';
    case 'celebration':
      return 'replay';
  }
};

/** Builds the serialisable snapshot the E2E bridge exposes. */
export const describeTestState = (source: TestAccessSource): TeachTestState => ({
  phase: source.state.phase,
  examples: source.state.examples,
  exampleCount: source.state.examples.length,
  probe: source.state.probe,
  predictionBin: source.state.prediction?.bin ?? null,
  correctBin: source.state.correctBin,
  designedWrong: source.state.designedWrong,
  completed: source.state.completed,
  activeTargetId: activeTargetIdOf(source.state),
  wordsShown: source.wordsShown,
});

/** Maps a step id, target id, or phase alias to its live viewport rectangle. */
export const resolveTestTarget = (
  source: TestAccessSource,
  id: string,
): TargetRect | null => {
  const board = source.board;
  if (board === null) {
    return null;
  }

  if (id === 'cog') {
    return source.viewportRectOf(board.cog);
  }
  if (id === 'bin-red') {
    return source.viewportRectOf(board.bins.A);
  }
  if (id === 'bin-blue') {
    return source.viewportRectOf(board.bins.B);
  }
  if (id === 'guess-toy' || id === 'correct-toy') {
    return board.guessToy.visible ? source.viewportRectOf(board.guessToy) : null;
  }
  if (id === 'replay') {
    return board.replayButton.visible ? source.viewportRectOf(board.replayButton) : null;
  }

  // Teach step ids are `teach-<toyId>`; accept either the step or the toy id.
  const toyId = id.startsWith('teach-') ? id.slice('teach-'.length) : id;
  const toyIndex = TEACH_TOYS.findIndex((toy) => toy.id === toyId);
  if (toyIndex < 0) {
    return null;
  }

  const toy = board.toys[toyIndex];
  return toy.visible ? source.viewportRectOf(toy) : null;
};

/** Drives one controlled completion; replay restarts the whole lesson. */
export const completeTestStep = (source: TestAccessSource, id: string): void => {
  if (id === 'replay') {
    source.restart();
    return;
  }
  source.completeStep(id);
};