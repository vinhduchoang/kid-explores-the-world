import { describe, expect, it } from 'vitest';

import { validSave, without } from './__fixtures__/storySaveFixtures';
import manifest from './manifest';
import { createStoryState } from './storyMachine';
import {
  parseStorySave,
  STORY_SAVE_KEY,
  STORY_SAVE_VERSION,
  toSave,
} from './storySave';

/**
 * The story save's pinned shape and structural guard (TC-SHADOW-08; HR-6).
 *
 * The exact keys, the injected clock, the detached copies, and every corrupt
 * variant are pinned here; load and commit behavior lives in the sibling
 * suites.
 */

describe('the save contract', () => {
  it('uses the relative game key story and schema version 1', () => {
    expect(STORY_SAVE_KEY).toBe('story');
    expect(STORY_SAVE_KEY).not.toContain(':');
    expect(STORY_SAVE_VERSION).toBe(1);
  });

  it('keeps the save version equal to manifest.version', () => {
    expect(manifest.version).toBe(STORY_SAVE_VERSION);
    expect(validSave().v).toBe(manifest.version);
  });

  it('writes the exact v1 shape with an injected clock', () => {
    const state = createStoryState();
    const save = toSave(state, () => 42_000);

    expect(Object.keys(save).toSorted()).toEqual([
      'badgeEarned',
      'beat',
      'detents',
      'lamp',
      'mission',
      'missionsDone',
      'placed',
      'updatedAt',
      'v',
    ]);
    expect(save).toEqual({
      v: 1,
      mission: 1,
      beat: 'ready',
      lamp: 'floor',
      placed: {},
      detents: {},
      missionsDone: [],
      badgeEarned: false,
      updatedAt: 42_000,
    });
  });

  it('detaches the written save from the live state', () => {
    const state = createStoryState();
    const save = toSave(state, () => 1);
    state.placed.moon = 'top';
    state.missionsDone.push(1);

    expect(save.placed.moon).toBeUndefined();
    expect(save.missionsDone).toEqual([]);

    save.detents.moon = 'middle';
    expect(state.detents.moon).toBeUndefined();
  });
});

describe('parseStorySave', () => {
  it('round-trips every v1 field', () => {
    const save = validSave({ badgeEarned: true, missionsDone: [1, 2] });

    expect(parseStorySave(save)).toEqual(save);
  });

  it.each(['v', 'mission', 'beat', 'lamp', 'placed', 'detents', 'missionsDone', 'badgeEarned', 'updatedAt'] as const)(
    'rejects a record missing %s',
    (key) => {
      expect(parseStorySave(without(validSave(), key))).toBeUndefined();
    },
  );

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['a string', 'story'],
    ['an array', []],
    ['an extra field', { ...validSave(), next: true }],
    ['a newer version', { ...validSave(), v: 2 }],
    ['an unknown mission', { ...validSave(), mission: 4 }],
    ['an empty beat', { ...validSave(), beat: '' }],
    ['an unknown lamp spot', { ...validSave(), lamp: 'ceiling' }],
    ['a placement on an unknown puppet', { ...validSave(), placed: { dragon: 'top' } }],
    ['a placement on an unknown rail', { ...validSave(), placed: { moon: 'left' } }],
    ['a detent on an unknown puppet', { ...validSave(), detents: { dragon: 'middle' } }],
    ['an unknown detent', { ...validSave(), detents: { moon: 'far' } }],
    ['a duplicate mission', { ...validSave(), missionsDone: [1, 1] }],
    ['an unknown completed mission', { ...validSave(), missionsDone: [1, 4] }],
    ['a non-boolean badge', { ...validSave(), badgeEarned: 'yes' }],
    ['a non-numeric timestamp', { ...validSave(), updatedAt: 'yesterday' }],
    ['an infinite timestamp', { ...validSave(), updatedAt: Number.POSITIVE_INFINITY }],
  ])('rejects %s', (_label, value) => {
    expect(parseStorySave(value)).toBeUndefined();
  });

  it('returns a detached copy of the stored record', () => {
    const raw = validSave();
    const parsed = parseStorySave(raw);
    if (parsed === undefined) throw new Error('expected a parsed save');

    parsed.placed.rabbit = 'bottom';
    parsed.missionsDone.push(2);
    expect(raw.placed.rabbit).toBeUndefined();
    expect(raw.missionsDone).toEqual([1]);

    raw.detents.moon = 'near-lamp';
    expect(parsed.detents.moon).toBe('middle');
  });
});