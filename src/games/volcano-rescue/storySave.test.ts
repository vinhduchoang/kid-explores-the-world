import { describe, expect, it } from 'vitest';

import { validSave, without } from './__fixtures__/storySaveFixtures';
import { createStoryState } from './storyMachine';
import { SAVE_VERSION, STORY_SAVE_KEY, parseStorySave, toSave } from './storySave';

/**
 * The story save's pinned shape and structural guard (CK-10, CK-11, CK-26;
 * BR-RESCUE-08, BR-RESCUE-09, BR-RESCUE-10).
 *
 * The exact keys, the pinned v1 version, the injected clock, the detached
 * copies, and every corrupt variant are pinned here; load and commit behavior
 * lives in the sibling suites, and the manifest-version pin lands with the
 * manifest in step 08.
 */

describe('the save contract', () => {
  it('uses the relative game key story and the pinned version 1', () => {
    expect(STORY_SAVE_KEY).toBe('story');
    expect(STORY_SAVE_KEY).not.toContain(':');
    expect(SAVE_VERSION).toBe(1);
    expect(validSave().v).toBe(SAVE_VERSION);
  });

  it('writes the exact v1 shape with an injected clock', () => {
    const save = toSave(createStoryState(), () => 42_000);

    expect(Object.keys(save).toSorted()).toEqual([
      'badgeEarned',
      'beat',
      'chapter',
      'chaptersDone',
      'hoseConnected',
      'parts',
      'placedParts',
      'pumpTaps',
      'roundsDone',
      'stickerEarned',
      'tankFull',
      'updatedAt',
      'v',
      'zone',
    ]);
    expect(save).toEqual({
      v: 1,
      chapter: 1,
      zone: 'village',
      beat: 'ch1-arrival',
      parts: [],
      placedParts: {},
      hoseConnected: false,
      tankFull: false,
      roundsDone: 0,
      pumpTaps: 0,
      chaptersDone: [],
      badgeEarned: false,
      stickerEarned: false,
      updatedAt: 42_000,
    });
  });

  it('detaches the written save from the live state', () => {
    const state = createStoryState();
    const save = toSave(state, () => 1);
    state.parts.push('wheels');
    state.placedParts.hose = true;
    state.chaptersDone.push(1);

    expect(save.parts).toEqual([]);
    expect(save.placedParts).toEqual({});
    expect(save.chaptersDone).toEqual([]);

    save.placedParts.pump = true;
    expect(state.placedParts.pump).toBeUndefined();
  });
});

describe('parseStorySave', () => {
  it('round-trips every v1 field', () => {
    const save = validSave({
      badgeEarned: true,
      stickerEarned: true,
      roundsDone: 3,
      pumpTaps: 5,
      chaptersDone: [1, 2, 3],
    });

    expect(parseStorySave(save)).toEqual(save);
  });

  it.each([
    'v',
    'chapter',
    'zone',
    'beat',
    'parts',
    'placedParts',
    'hoseConnected',
    'tankFull',
    'roundsDone',
    'pumpTaps',
    'chaptersDone',
    'badgeEarned',
    'stickerEarned',
    'updatedAt',
  ] as const)('rejects a record missing %s', (key) => {
    expect(parseStorySave(without(validSave(), key))).toBeUndefined();
  });

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['a string', 'story'],
    ['an array', []],
    ['an extra field', { ...validSave(), next: true }],
    ['a newer version', { ...validSave(), v: 2 }],
    ['an unknown chapter', { ...validSave(), chapter: 4 }],
    ['an unknown zone', { ...validSave(), zone: 'the-moon' }],
    ['an empty beat', { ...validSave(), beat: '' }],
    ['a duplicated part', { ...validSave(), parts: ['wheels', 'wheels'] }],
    ['an unknown part', { ...validSave(), parts: ['dragon'] }],
    ['a non-boolean placement', { ...validSave(), placedParts: { wheels: 'yes' } }],
    ['a placement on an unknown part', { ...validSave(), placedParts: { wing: true } }],
    ['an unknown round', { ...validSave(), roundsDone: 9 }],
    ['a decimal round', { ...validSave(), roundsDone: 1.5 }],
    ['too many pump taps', { ...validSave(), pumpTaps: 6 }],
    ['a negative pump tap count', { ...validSave(), pumpTaps: -1 }],
    ['a duplicate completed chapter', { ...validSave(), chaptersDone: [1, 1] }],
    ['an unknown completed chapter', { ...validSave(), chaptersDone: [1, 9] }],
    ['a non-boolean hose flag', { ...validSave(), hoseConnected: 'yes' }],
    ['a non-boolean tank flag', { ...validSave(), tankFull: 1 }],
    ['a non-boolean badge', { ...validSave(), badgeEarned: 'yes' }],
    ['a non-boolean sticker', { ...validSave(), stickerEarned: 'yes' }],
    ['a non-numeric timestamp', { ...validSave(), updatedAt: 'yesterday' }],
    ['an infinite timestamp', { ...validSave(), updatedAt: Number.POSITIVE_INFINITY }],
  ])('rejects %s', (_label, value) => {
    expect(parseStorySave(value)).toBeUndefined();
  });

  it('returns a detached copy of the stored record', () => {
    const raw = validSave();
    const parsed = parseStorySave(raw);
    if (parsed === undefined) throw new Error('expected a parsed save');

    parsed.parts.push('tank');
    parsed.placedParts.hose = true;
    parsed.chaptersDone.push(2);
    expect(raw.parts).toEqual(['wheels', 'hose', 'tank', 'pump']);
    expect(raw.placedParts).toEqual({ wheels: true });
    expect(raw.chaptersDone).toEqual([1]);

    raw.placedParts.pump = true;
    expect(parsed.placedParts.pump).toBeUndefined();
  });
});