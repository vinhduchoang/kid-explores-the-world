import { describe, expect, it } from 'vitest';

import type { WordExposure } from '../contract';
import { deriveGarden, getExposureCounts, hasFound, recordExposure } from './WordBank';

const exposure = (
  wordId: string,
  type: WordExposure['type'],
  at: number,
): WordExposure => ({ wordId, type, at });

describe('recordExposure', () => {
  it('appends to a new array without mutating the input', () => {
    const original: WordExposure[] = [];

    const next = recordExposure(original, exposure('magma', 'heard', 10));

    expect(original).toEqual([]);
    expect(next).toEqual([{ wordId: 'magma', type: 'heard', at: 10 }]);
    expect(next).not.toBe(original);
  });

  it('copies the exposure so the caller cannot rewrite history later', () => {
    const input = exposure('magma', 'heard', 10);

    const exposures = recordExposure([], input);
    input.type = 'found';

    expect(exposures).toEqual([{ wordId: 'magma', type: 'heard', at: 10 }]);
  });

  it('records heard, tapped and found as three distinct exposure types', () => {
    const exposures = [
      exposure('magma', 'heard', 1),
      exposure('magma', 'tapped', 2),
      exposure('magma', 'found', 3),
    ];

    expect(getExposureCounts(exposures, 'magma')).toEqual({ heard: 1, tapped: 1, found: 1 });
  });

  it('accumulates repeated exposures of the same type', () => {
    const exposures = [
      exposure('lava', 'heard', 1),
      exposure('lava', 'heard', 2),
      exposure('lava', 'tapped', 3),
      exposure('lava', 'tapped', 4),
      exposure('lava', 'found', 5),
    ];

    expect(getExposureCounts(exposures, 'lava')).toEqual({ heard: 2, tapped: 2, found: 1 });
  });

  it('counts one word at a time and ignores every other word', () => {
    const exposures = [
      exposure('lava', 'heard', 1),
      exposure('rock', 'found', 2),
    ];

    expect(getExposureCounts(exposures, 'lava')).toEqual({ heard: 1, tapped: 0, found: 0 });
    expect(getExposureCounts(exposures, 'rock')).toEqual({ heard: 0, tapped: 0, found: 1 });
  });

  it('returns zero counts for a word that was never encountered', () => {
    expect(getExposureCounts([exposure('lava', 'found', 1)], 'volcano')).toEqual({
      heard: 0,
      tapped: 0,
      found: 0,
    });
  });
});

describe('deriveGarden', () => {
  it('collects only words with a found exposure', () => {
    const exposures = [
      exposure('lava', 'heard', 1),
      exposure('lava', 'tapped', 2),
      exposure('rock', 'heard', 3),
    ];

    expect(deriveGarden(exposures)).toEqual([]);

    const afterFind = recordExposure(exposures, exposure('lava', 'found', 4));
    expect(deriveGarden(afterFind)).toEqual(['lava']);
  });

  it('keeps first-found order stable when a word is found again', () => {
    const exposures = [
      exposure('lava', 'found', 1),
      exposure('rock', 'found', 2),
      exposure('lava', 'found', 3),
      exposure('boom', 'found', 4),
    ];

    expect(deriveGarden(exposures)).toEqual(['lava', 'rock', 'boom']);
  });

  it('resolves a word ID shared by two games into one accumulated entry', () => {
    // The same word is heard and tapped in one game and found in the other.
    const gameOne = [exposure('lava', 'heard', 1), exposure('lava', 'tapped', 2)];
    const gameTwo = [exposure('lava', 'found', 3), exposure('lava', 'found', 4)];
    const exposures = [...gameOne, ...gameTwo];

    expect(deriveGarden(exposures)).toEqual(['lava']);
    expect(getExposureCounts(exposures, 'lava')).toEqual({ heard: 1, tapped: 1, found: 2 });
  });

  it('is deterministic for the same exposure history', () => {
    const exposures = [
      exposure('sort', 'found', 1),
      exposure('shape', 'heard', 2),
      exposure('color', 'found', 3),
    ];

    expect(deriveGarden(exposures)).toEqual(deriveGarden([...exposures]));
    expect(deriveGarden(exposures)).toEqual(['sort', 'color']);
  });
});

describe('hasFound', () => {
  it('is true only after a found exposure', () => {
    const heard = recordExposure([], exposure('robot', 'heard', 1));
    const found = recordExposure(heard, exposure('robot', 'found', 2));

    expect(hasFound(heard, 'robot')).toBe(false);
    expect(hasFound(found, 'robot')).toBe(true);
    expect(hasFound(found, 'learn')).toBe(false);
  });
});