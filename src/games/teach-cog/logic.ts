/**
 * Teach Cog's fail-free phase machine (BR-COG-1, BR-COG-4, CK-19, CK-23).
 *
 * The game is a one-way lesson: teach four to six examples, let Cog guess,
 * let the child correct it, then celebrate. Every transition is a pure state
 * update; the scene owns animation and speech. There is deliberately no life,
 * score, timer, penalty, or failure field: a wrong guess is part of the lesson
 * and can always be corrected.
 */

import type { BinId, Prediction, SortExample, ToySpec } from './classifier';
import { learn, predictBin } from './classifier';

/** The teach phase needs at least this many examples before Cog guesses. */
export const TEACH_EXAMPLE_MIN = 4;

/** The teach phase stops accepting examples after this many. */
export const TEACH_EXAMPLE_MAX = 6;

/** The fixed lesson order; the celebration ends the game. */
export type TeachPhase = 'teach' | 'guess' | 'correct' | 'celebration';

/** Everything the pure game logic remembers between actions. */
export type TeachCogState = {
  phase: TeachPhase;
  examples: readonly SortExample[];
  /** The new toy Cog must place; `null` until the guess starts. */
  probe: ToySpec | null;
  /** Cog's answer, recomputed after the correction. */
  prediction: Prediction | null;
  /** The bin the child will use to correct Cog; `null` until the guess. */
  correctBin: BinId | null;
  /** True when Cog's current answer is wrong by design. */
  designedWrong: boolean;
  completed: boolean;
};

/** A fresh game: no examples, no guess, nothing completed. */
export const createInitialState = (): TeachCogState => ({
  phase: 'teach',
  examples: [],
  probe: null,
  prediction: null,
  correctBin: null,
  designedWrong: false,
  completed: false,
});

/**
 * Records one taught toy while the child is still teaching.
 *
 * Outside the teach phase, or once the maximum is reached, the state is
 * returned unchanged so a late drop cannot reopen a finished lesson.
 */
export const addExample = (state: TeachCogState, example: SortExample): TeachCogState => {
  if (state.phase !== 'teach' || state.examples.length >= TEACH_EXAMPLE_MAX) {
    return state;
  }

  return { ...state, examples: [...state.examples, example] };
};

/** True when enough examples were taught for Cog to make a guess. */
export const canGuess = (state: TeachCogState): boolean =>
  state.phase === 'teach' && state.examples.length >= TEACH_EXAMPLE_MIN;

/**
 * Asks the classifier for an answer and enters the guess phase.
 *
 * A request before enough examples is a no-op: the lesson waits for the child
 * instead of dead-ending.
 */
export const guess = (
  state: TeachCogState,
  probe: ToySpec,
  correctBin: BinId,
): TeachCogState => {
  if (!canGuess(state)) {
    return state;
  }

  const prediction = predictBin(state.examples, probe);
  return {
    ...state,
    phase: 'guess',
    probe,
    prediction,
    correctBin,
    designedWrong: prediction.bin !== correctBin,
  };
};

/** Moves from the announced guess to the child's correction. */
export const beginCorrection = (state: TeachCogState): TeachCogState =>
  state.phase === 'guess' ? { ...state, phase: 'correct' } : state;

/**
 * Applies the child's correction, absorbs the new example, and completes.
 *
 * The prediction is recomputed from the corrected examples so the state shows
 * the lesson actually changed Cog's next answer.
 */
export const correct = (state: TeachCogState, correction: SortExample): TeachCogState => {
  if (state.phase !== 'correct' || state.probe === null || state.correctBin === null) {
    return state;
  }

  const examples = learn(state.examples, correction);
  const prediction = predictBin(examples, state.probe);
  return {
    ...state,
    phase: 'celebration',
    examples,
    prediction,
    designedWrong: prediction.bin !== state.correctBin,
    completed: true,
  };
};

/** Starts the same lesson again without touching persisted stars or words. */
export const replay = (): TeachCogState => createInitialState();