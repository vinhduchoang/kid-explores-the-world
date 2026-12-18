import { describe, expect, it } from 'vitest';

import { FULL_RUN, afterRounds, aiming, run } from './__fixtures__/storyFixtures';
import { createStoryState, restoreState, advance } from './storyMachine';
import { validSave } from './__fixtures__/storySaveFixtures';
import { parseStorySave, toSave } from './storySave';

/**
 * The machine's commit discipline (CK-2, CK-10, CK-8 restore half,
 * BR-RESCUE-08): every committing transition ends with exactly one `save`
 * effect, each chapter closing beat saves its checkpoint state, and a restored
 * run rebuilds the run-only spoken words from the saved progress.
 */

describe('the one-save-per-commit rule', () => {
  it('fires exactly one save per committing transition and none for no-ops', () => {
    let state = createStoryState();
    for (const event of FULL_RUN) {
      const { state: next, effects } = advance(state, event);
      const saves = effects.filter((effect) => effect.type === 'save').length;
      expect(saves, event.type).toBe(saves > 0 ? 1 : 0);
      if (next === state) {
        expect(saves, `${event.type} must not save a no-op`).toBe(0);
      }
      state = next;
    }
  });

  it('allows the only unsaved state change: pump taps 1-4 of a refill', () => {
    let state = createStoryState();
    const unsavedTapCounts: number[] = [];
    for (const event of FULL_RUN) {
      const { state: next, effects } = advance(state, event);
      if (next !== state && effects.length === 0) {
        expect(event.type).toBe('pumpTapped');
        unsavedTapCounts.push(next.pumpTaps);
      }
      state = next;
    }
    expect(unsavedTapCounts).toEqual([1, 2, 3, 4, 1, 2, 3, 4]);
  });

  it('emits zero saves for the no-fail wrong-drop event', () => {
    const state = aiming();
    const result = advance(state, { type: 'wrongPartDrop', part: 'wheels', slot: 'tank' });
    expect(result).toEqual({ state, effects: [] });
  });
});

describe('chapter closing beats and their checkpoint states', () => {
  it('saves the chapter-1 checkpoint exactly once at the cart ride', () => {
    const runUpTo = run(createStoryState(), FULL_RUN.slice(0, 4));
    expect(runUpTo.state.beat).toBe('ch1-rescue');

    const closing = advance(runUpTo.state, { type: 'cartRideStarted' });
    expect(closing.effects.filter((effect) => effect.type === 'save')).toHaveLength(1);
    expect(closing.state).toMatchObject({
      chapter: 2,
      zone: 'repair-station',
      beat: 'ch2-trail',
      chaptersDone: [1],
    });
  });

  it('saves the chapter-2 checkpoint exactly once at the truck drive', () => {
    const runUpTo = run(createStoryState(), FULL_RUN.slice(0, 16));
    expect(runUpTo.state.beat).toBe('ch2-truck-drive');

    const closing = advance(runUpTo.state, { type: 'truckDriveStarted' });
    expect(closing.effects.filter((effect) => effect.type === 'save')).toHaveLength(1);
    expect(closing.state).toMatchObject({
      chapter: 3,
      zone: 'lava-front',
      beat: 'ch3-arrival',
      chaptersDone: [1, 2],
    });
  });

  it('saves after every chapter start and after every Big Fix round', () => {
    const saves: { event: string; chapter: number; beat: string; roundsDone: number }[] = [];
    let state = createStoryState();
    for (const event of FULL_RUN) {
      const result = advance(state, event);
      if (result.effects.some((effect) => effect.type === 'save')) {
        saves.push({
          event: event.type,
          chapter: result.state.chapter,
          beat: result.state.beat,
          roundsDone: result.state.roundsDone,
        });
      }
      state = result.state;
    }

    expect(saves).toEqual([
      { event: 'ongTamTalked', chapter: 1, beat: 'ch1-rumble', roundsDone: 0 },
      { event: 'mountainTapped', chapter: 1, beat: 'ch1-lava', roundsDone: 0 },
      { event: 'lavaSeen', chapter: 1, beat: 'ch1-crossing', roundsDone: 0 },
      { event: 'crossingComplete', chapter: 1, beat: 'ch1-rescue', roundsDone: 0 },
      { event: 'cartRideStarted', chapter: 2, beat: 'ch2-trail', roundsDone: 0 },
      { event: 'partCollected', chapter: 2, beat: 'ch2-trail', roundsDone: 0 },
      { event: 'partCollected', chapter: 2, beat: 'ch2-trail', roundsDone: 0 },
      { event: 'partCollected', chapter: 2, beat: 'ch2-wrench', roundsDone: 0 },
      { event: 'wrenchFound', chapter: 2, beat: 'ch2-assembly', roundsDone: 0 },
      { event: 'partPlaced', chapter: 2, beat: 'ch2-assembly', roundsDone: 0 },
      { event: 'partPlaced', chapter: 2, beat: 'ch2-assembly', roundsDone: 0 },
      { event: 'partPlaced', chapter: 2, beat: 'ch2-assembly', roundsDone: 0 },
      { event: 'partPlaced', chapter: 2, beat: 'ch2-hose', roundsDone: 0 },
      { event: 'hoseConnected', chapter: 2, beat: 'ch2-pump-test', roundsDone: 0 },
      { event: 'tankFilled', chapter: 2, beat: 'ch2-pump-test', roundsDone: 0 },
      { event: 'pumpCycled', chapter: 2, beat: 'ch2-truck-drive', roundsDone: 0 },
      { event: 'truckDriveStarted', chapter: 3, beat: 'ch3-arrival', roundsDone: 0 },
      { event: 'lavaAimTapped', chapter: 3, beat: 'ch3-spray', roundsDone: 0 },
      { event: 'sprayCompleted', chapter: 3, beat: 'ch3-spray', roundsDone: 1 },
      { event: 'pumpTapped', chapter: 3, beat: 'ch3-spray', roundsDone: 1 },
      { event: 'sprayCompleted', chapter: 3, beat: 'ch3-spray', roundsDone: 2 },
      { event: 'pumpTapped', chapter: 3, beat: 'ch3-spray', roundsDone: 2 },
      { event: 'sprayCompleted', chapter: 3, beat: 'celebration-bread', roundsDone: 3 },
      { event: 'celebrationBeatDone', chapter: 3, beat: 'celebration-animals', roundsDone: 3 },
      { event: 'celebrationBeatDone', chapter: 3, beat: 'celebration-apology', roundsDone: 3 },
      { event: 'celebrationBeatDone', chapter: 3, beat: 'celebration-badge', roundsDone: 3 },
      { event: 'celebrationBeatDone', chapter: 3, beat: 'complete', roundsDone: 3 },
    ]);
  });
});

describe('restoreState', () => {
  it('restores the saved chapter, beat, zone, parts, and round state exactly', () => {
    const save = validSave({ chapter: 3, zone: 'lava-front', beat: 'ch3-spray', roundsDone: 2, pumpTaps: 4 });
    const state = restoreState(save);

    expect(state).toMatchObject({
      chapter: 3,
      zone: 'lava-front',
      beat: 'ch3-spray',
      roundsDone: 2,
      pumpTaps: 4,
      parts: ['wheels', 'hose', 'tank', 'pump'],
      placedParts: { wheels: true },
      chaptersDone: [1],
    });
  });

  it('falls back to the chapter first beat when a stored beat is foreign', () => {
    const save = validSave({ chapter: 1, beat: 'ch3-spray' });
    expect(restoreState(save).beat).toBe('ch1-arrival');
  });

  it('reconstructs the run-only spoken words from the saved progress', () => {
    expect(restoreState(validSave({ chapter: 1, beat: 'ch1-arrival' })).wordsSpoken).toEqual([]);
    expect(restoreState(validSave({ chapter: 1, beat: 'ch1-lava' })).wordsSpoken).toEqual([
      'lava',
    ]);
    expect(restoreState(validSave({ chapter: 2, beat: 'ch2-assembly' })).wordsSpoken).toEqual([
      'lava',
    ]);
    expect(restoreState(validSave({ chapter: 2, beat: 'ch2-pump-test', hoseConnected: true })).wordsSpoken).toEqual([
      'lava',
      'hose',
    ]);
    expect(restoreState(validSave({ chapter: 2, beat: 'ch2-truck-drive', hoseConnected: true })).wordsSpoken).toEqual([
      'lava',
      'hose',
      'pump',
    ]);
    expect(restoreState(validSave({ chapter: 3, beat: 'ch3-arrival', hoseConnected: true })).wordsSpoken).toEqual([
      'lava',
      'hose',
      'pump',
      'wheel',
    ]);
    expect(
      restoreState(validSave({ chapter: 3, beat: 'ch3-spray', hoseConnected: true, roundsDone: 1 }))
        .wordsSpoken,
    ).toEqual(['lava', 'hose', 'pump', 'wheel', 'steam', 'cool']);
  });

  it('copies nested values so later mutations never touch the record', () => {
    const save = parseStorySave(validSave({ beat: 'ch2-assembly' }));
    if (save === undefined) throw new Error('expected the fixture to parse');

    const state = restoreState(save);
    state.parts.push('tank');
    state.placedParts.hose = true;
    state.chaptersDone.unshift(3);

    expect(save.parts).toEqual(['wheels', 'hose', 'tank', 'pump']);
    expect(save.placedParts).toEqual({ wheels: true });
    expect(save.chaptersDone).toEqual([1]);
  });

  it('round-trips a mid-run save through toSave, parse, and restore', () => {
    const afterRoundOne = afterRounds(1);
    const save = toSave(afterRoundOne, () => 99);

    expect(parseStorySave(save)).toEqual(save);
    expect(toSave(restoreState(save), () => 99)).toEqual(save);
  });
});