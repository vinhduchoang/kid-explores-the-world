import { describe, expect, it } from 'vitest';

import type { SortExample } from './classifier';
import { GUESS_PROBE, GUESS_PROBE_CORRECT_BIN, TEACH_TOYS } from './content/steps';
import {
  addExample,
  beginCorrection,
  canGuess,
  correct,
  createInitialState,
  guess,
  replay,
  TEACH_EXAMPLE_MAX,
  TEACH_EXAMPLE_MIN,
  type TeachCogState,
} from './logic';
import manifest from './manifest';

/**
 * The phase machine is deliberately boring: one fixed order, one acceptance
 * path per phase, and no fail/lives/timer state at all. A wrong guess flows
 * straight into the correction instead of ending the play.
 */

type ScriptedToy = (typeof TEACH_TOYS)[number];

const exampleOf = (toy: ScriptedToy): SortExample => ({
  shape: toy.shape,
  color: toy.color,
  bin: toy.bin,
});

const correction = (): SortExample => ({ ...GUESS_PROBE, bin: GUESS_PROBE_CORRECT_BIN });

const taught = (): TeachCogState =>
  TEACH_TOYS.reduce<TeachCogState>(
    (state, toy) => addExample(state, exampleOf(toy)),
    createInitialState(),
  );

const completed = (): TeachCogState => {
  const guessing = guess(taught(), GUESS_PROBE, GUESS_PROBE_CORRECT_BIN);
  return correct(beginCorrection(guessing), correction());
};

describe('logic: the fixed lesson order', () => {
  it('runs teach → guess → correct → celebration', () => {
    const teaching = taught();
    expect(teaching.phase).toBe('teach');
    expect(teaching.examples).toHaveLength(TEACH_EXAMPLE_MIN);
    expect(canGuess(teaching)).toBe(true);

    const guessing = guess(teaching, GUESS_PROBE, GUESS_PROBE_CORRECT_BIN);
    expect(guessing.phase).toBe('guess');
    expect(guessing.prediction?.bin).toBe('B');
    expect(guessing.designedWrong).toBe(true);

    const correcting = beginCorrection(guessing);
    expect(correcting.phase).toBe('correct');

    const celebrating = correct(correcting, correction());
    expect(celebrating.phase).toBe('celebration');
    expect(celebrating.completed).toBe(true);
    expect(celebrating.prediction?.bin).toBe(GUESS_PROBE_CORRECT_BIN);
    expect(celebrating.examples).toHaveLength(TEACH_EXAMPLE_MIN + 1);
  });

  it('treats a wrong guess as a lesson, never a failure or dead end', () => {
    const guessing = guess(taught(), GUESS_PROBE, GUESS_PROBE_CORRECT_BIN);
    expect(guessing.designedWrong).toBe(true);

    const corrected = correct(beginCorrection(guessing), correction());
    expect(corrected.completed).toBe(true);
    expect(corrected.designedWrong).toBe(false);
  });
});

describe('logic: example boundaries', () => {
  it('accepts 4 to 6 examples and stops at the maximum', () => {
    expect(TEACH_EXAMPLE_MIN).toBe(4);
    expect(TEACH_EXAMPLE_MAX).toBe(6);

    let state = createInitialState();
    for (let index = 0; index < TEACH_EXAMPLE_MAX + 2; index += 1) {
      state = addExample(state, { shape: 'circle', color: 'red', bin: 'A' });
    }

    expect(state.examples).toHaveLength(TEACH_EXAMPLE_MAX);
  });

  it('waits for the minimum before guessing, with no dead end', () => {
    const empty = createInitialState();
    expect(canGuess(empty)).toBe(false);
    expect(guess(empty, GUESS_PROBE, GUESS_PROBE_CORRECT_BIN)).toBe(empty);

    const three = TEACH_TOYS.slice(0, 3).reduce<TeachCogState>(
      (state, toy) => addExample(state, exampleOf(toy)),
      createInitialState(),
    );
    expect(canGuess(three)).toBe(false);
    expect(guess(three, GUESS_PROBE, GUESS_PROBE_CORRECT_BIN)).toBe(three);
  });

  it('ignores actions that belong to another phase', () => {
    const guessing = guess(taught(), GUESS_PROBE, GUESS_PROBE_CORRECT_BIN);
    expect(addExample(guessing, correction())).toBe(guessing);
    expect(correct(guessing, correction())).toBe(guessing);

    const initial = createInitialState();
    expect(correct(initial, correction())).toBe(initial);
    expect(beginCorrection(initial)).toBe(initial);
  });
});

describe('logic: replay and declared words', () => {
  it('replays from a clean teach phase while completion stays in the past', () => {
    const finished = completed();
    const restarted = replay();

    expect(finished.completed).toBe(true);
    expect(restarted).toEqual(createInitialState());
    expect(restarted.phase).toBe('teach');
    expect(restarted.completed).toBe(false);
    expect(restarted.examples).toHaveLength(0);
  });

  it('declares exactly six unique target words', () => {
    expect(manifest.targetWordIds).toEqual(['robot', 'learn', 'shape', 'sort', 'color', 'toy']);
    expect(new Set(manifest.targetWordIds).size).toBe(6);
  });

  it('has no fail, lives, penalty, or timer fields', () => {
    const state = completed();

    expect(Object.keys(state).toSorted()).toEqual([
      'completed',
      'correctBin',
      'designedWrong',
      'examples',
      'phase',
      'prediction',
      'probe',
    ]);
    expect(JSON.stringify(state)).not.toMatch(/fail|lives|penalty|timer|deadline/i);
  });
});