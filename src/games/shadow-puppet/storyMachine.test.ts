import { describe, expect, it } from 'vitest';

import { apply, run } from './__fixtures__/storyFixtures';
import { SHADOW_LINES, SHADOW_STEPS } from './content';
import {
  createStoryState,
  M1_BEATS,
  M2_BEATS,
  M3_BEATS,
  MISSION_BEATS,
  STORY_BEATS,
} from './storyMachine';

/**
 * The story machine's authored behavior (TC-SHADOW-03..05, 10; HR-5).
 *
 * Every case drives the pure reducer with events and asserts the returned
 * state plus the typed effects. No Phaser, no scene, no timers: the scene is a
 * consumer of this table, so the story cannot be re-implemented in input code.
 */

describe('the story machine starts a fresh run', () => {
  it('starts mission 1 at the ready beat with the lamp on the floor', () => {
    expect(createStoryState()).toEqual({
      mission: 1,
      beat: 'ready',
      lamp: 'floor',
      placed: {},
      detents: {},
      missionsDone: [],
      badgeEarned: false,
      wordsSpoken: [],
    });
  });
});

describe('the beat tables describe the three-mission story', () => {
  it('gives each mission its own named beat table', () => {
    expect(MISSION_BEATS).toEqual({ 1: M1_BEATS, 2: M2_BEATS, 3: M3_BEATS });
    expect(STORY_BEATS).toEqual([...M1_BEATS, ...M2_BEATS, ...M3_BEATS]);
    expect(STORY_BEATS.map((beat) => beat.mission)).toEqual([1, 1, 1, 2, 2, 3, 3, 3, 3]);
    const ids = STORY_BEATS.map((beat) => beat.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('maps the four critical beats to the four critical guide steps', () => {
    const criticalSteps = STORY_BEATS.filter((beat) => beat.critical).map((beat) => beat.stepId);
    expect(criticalSteps).toEqual(['m1-lamp', 'm1-moon', 'm3-moon-size', 'm3-bell']);
    const authoredCritical = SHADOW_STEPS.filter((step) => step.critical).map((step) => step.id);
    expect(criticalSteps).toEqual(authoredCritical);
  });

  it('marks the mission checkpoints and resolves every beat reference', () => {
    expect(STORY_BEATS.filter((beat) => beat.checkpoint).map((beat) => beat.id)).toEqual([
      'm1-shadow',
      'm2-three-shadows',
      'm3-ready',
      'complete',
    ]);
    const stepIds = SHADOW_STEPS.map((step) => step.id);
    for (const beat of STORY_BEATS) {
      if (beat.stepId !== undefined) expect(stepIds, beat.id).toContain(beat.stepId);
      if (beat.lineId !== undefined) expect(Object.hasOwn(SHADOW_LINES, beat.lineId), beat.id).toBe(true);
    }
  });
});

describe('mission 1 word moments', () => {
  it('fires light when the lamp lands on the stand', () => {
    const result = apply(createStoryState(), { type: 'lampPlaced' });

    expect(result.state).toMatchObject({
      mission: 1,
      beat: 'm1-lamp',
      lamp: 'stand',
      wordsSpoken: ['light'],
    });
    expect(result.effects).toEqual([
      { type: 'say', lineId: 'wordLight' },
      { type: 'word', wordId: 'light' },
      { type: 'save' },
    ]);
  });

  it('keeps the lamp prompt active when Mr Moon is placed first', () => {
    const moon = apply(createStoryState(), { type: 'puppetPlaced', puppet: 'moon', rail: 'top' });

    expect(moon.state.placed.moon).toBe('top');
    expect(moon.state.beat).toBe('ready');
    expect(moon.state.wordsSpoken).toEqual([]);
    expect(moon.effects).toEqual([{ type: 'save' }]);
  });

  it('fires shadow at the first shadow when the lamp completes the moon-first order', () => {
    const moon = apply(createStoryState(), { type: 'puppetPlaced', puppet: 'moon', rail: 'top' });
    const result = apply(moon.state, { type: 'lampPlaced' });

    expect(result.state).toMatchObject({
      mission: 2,
      beat: 'm2-rack',
      missionsDone: [1],
      wordsSpoken: ['light', 'shadow'],
    });
    expect(result.effects).toEqual([
      { type: 'say', lineId: 'wordLight' },
      { type: 'word', wordId: 'light' },
      { type: 'say', lineId: 'm1FirstShadow' },
      { type: 'say', lineId: 'wordShadow' },
      { type: 'word', wordId: 'shadow' },
      { type: 'awardStar', mission: 1 },
      { type: 'save' },
    ]);
  });

  it('reaches the same mission 2 state in either placement order', () => {
    const lampFirst = run(createStoryState(), [
      { type: 'lampPlaced' },
      { type: 'puppetPlaced', puppet: 'moon', rail: 'top' },
    ]).state;

    expect(lampFirst).toEqual(
      run(createStoryState(), [
        { type: 'puppetPlaced', puppet: 'moon', rail: 'top' },
        { type: 'lampPlaced' },
      ]).state,
    );
  });
});