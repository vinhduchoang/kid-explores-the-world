import { describe, expect, it } from 'vitest';

import {
  afterChapterOne,
  afterRescue,
  atLavaFront,
  run,
} from './__fixtures__/storyFixtures';
import { validSave } from './__fixtures__/storySaveFixtures';
import { RESCUE_STEPS } from './content';
import { advance, createStoryState, restoreState, STORY_BEATS } from './storyMachine';

/**
 * The machine's chapter guards and no-fail events (CK-2, BR-RESCUE-02,
 * BR-RESCUE-15). Chapter 2 opens only after the chapter-1 closing beat, and
 * chapter 3 only after the assembled truck AND the connected hose. An event
 * outside its authored beat — and every wrong-drop event — returns the state
 * unchanged so the scene can replay its wobble without corrupting progress.
 */

describe('the beat tables', () => {
  it('names an authored guide step for every beat that prompts one', () => {
    const stepIds = new Set(RESCUE_STEPS.map((step) => step.id));
    for (const beat of STORY_BEATS) {
      if (beat.stepId !== undefined) {
        expect(stepIds.has(beat.stepId), beat.id).toBe(true);
      }
    }
  });
});

describe('chapter guards', () => {
  it('keeps every chapter-2 event closed while chapter 1 runs', () => {
    const state = afterRescue();
    for (const event of [
      { type: 'partCollected', part: 'wheels' },
      { type: 'wrenchFound' },
      { type: 'partPlaced', part: 'wheels' },
      { type: 'hoseConnected' },
      { type: 'truckDriveStarted' },
    ] as const) {
      expect(advance(state, event).state, event.type).toBe(state);
    }
  });

  it('opens chapter 2 only through the cart ride at the chapter-1 closing beat', () => {
    expect(advance(createStoryState(), { type: 'cartRideStarted' }).state).toEqual(
      createStoryState(),
    );
    const result = advance(afterRescue(), { type: 'cartRideStarted' });
    expect(result.state.chapter).toBe(2);
    expect(result.state.zone).toBe('repair-station');
    expect(result.state.beat).toBe('ch2-trail');
  });

  it('keeps chapter-3 travel closed before the closing beat of chapter 2', () => {
    const midAssembly = afterChapterOne();
    expect(advance(midAssembly, { type: 'truckDriveStarted' })).toEqual({
      state: midAssembly,
      effects: [],
    });
  });

  it('refuses the truck drive without the assembled truck (hand-edited save)', () => {
    // A hand-edited record could only fake readiness: the machine re-checks.
    const missingOnePart = restoreState(
      validSave({
        beat: 'ch2-truck-drive',
        placedParts: { wheels: true, hose: true, tank: true },
        hoseConnected: true,
        tankFull: true,
      }),
    );
    expect(missingOnePart.beat).toBe('ch2-truck-drive');
    expect(advance(missingOnePart, { type: 'truckDriveStarted' }).state).toBe(missingOnePart);
  });

  it('refuses the truck drive without the connected hose (hand-edited save)', () => {
    const noHose = restoreState(
      validSave({
        beat: 'ch2-truck-drive',
        placedParts: { wheels: true, hose: true, tank: true, pump: true },
        hoseConnected: false,
        tankFull: true,
      }),
    );
    expect(noHose.beat).toBe('ch2-truck-drive');
    expect(advance(noHose, { type: 'truckDriveStarted' }).state).toBe(noHose);
  });

  it('refuses the celebration walk without three sprayed rounds (hand-edited save)', () => {
    // A hand-edited record could only claim the celebration: the machine
    // re-checks the roundsDone invariant on every celebration beat.
    for (const beat of [
      'celebration-bread',
      'celebration-animals',
      'celebration-apology',
      'celebration-badge',
    ] as const) {
      const state = restoreState(
        validSave({ chapter: 3, zone: 'lava-front', beat, roundsDone: 0 }),
      );
      expect(state.beat, beat).toBe(beat);
      expect(advance(state, { type: 'celebrationBeatDone' }).state, beat).toBe(state);
    }
  });

  it('walks the celebration on a restored save once all three rounds are done', () => {
    const state = restoreState(
      validSave({ chapter: 3, zone: 'lava-front', beat: 'celebration-bread', roundsDone: 3 }),
    );
    expect(advance(state, { type: 'celebrationBeatDone' }).state.beat).toBe(
      'celebration-animals',
    );
  });

  it('leaves chapter-2 events closed while chapter 3 runs', () => {
    const state = atLavaFront();
    for (const event of [
      { type: 'partCollected', part: 'wheels' },
      { type: 'partPlaced', part: 'wheels' },
      { type: 'hoseConnected' },
    ] as const) {
      expect(advance(state, event).state, event.type).toBe(state);
    }
  });
});

describe('no-fail events and out-of-place events', () => {
  it('changes nothing on a wrong part drop, whatever the part and slot', () => {
    const state = afterChapterOne();
    for (const part of ['wheels', 'hose', 'tank', 'pump'] as const) {
      for (const slot of ['wheels', 'hose', 'tank', 'pump'] as const) {
        expect(advance(state, { type: 'wrongPartDrop', part, slot })).toEqual({
          state,
          effects: [],
        });
      }
    }
  });

  it('changes nothing for an event fired at the wrong beat inside its chapter', () => {
    const state = afterChapterOne();
    const misplaced: Parameters<typeof advance>[1][] = [
      { type: 'hoseConnected' },
      { type: 'partPlaced', part: 'wheels' },
      { type: 'pumpCycled' },
      { type: 'wrenchFound' },
    ];
    for (const event of misplaced) {
      expect(advance(state, event)).toEqual({ state, effects: [] });
    }
  });

  it('rejects a trail part collected twice or after the trail', () => {
    const collectWheels = run(afterChapterOne(), [{ type: 'partCollected', part: 'wheels' }]);
    expect(collectWheels.state.parts).toEqual(['wheels']);
    const again = advance(collectWheels.state, { type: 'partCollected', part: 'wheels' });
    expect(again.state.parts).toEqual(['wheels']);
    expect(again.state).toBe(collectWheels.state);
  });

  it('rejects the pump side-quest part before the wrench opens the toolbox', () => {
    const state = afterChapterOne();
    const before = advance(state, { type: 'partCollected', part: 'pump' });
    expect(before.state).toBe(state);
  });
});