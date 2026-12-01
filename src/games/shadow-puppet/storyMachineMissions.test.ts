import { describe, expect, it } from 'vitest';

import { afterMissionOne, afterMissionTwo, afterSizes, apply, run } from './__fixtures__/storyFixtures';

/**
 * Missions 2 and 3 of the story machine (TC-SHADOW-04, 10..13; HR-5, HR-9).
 *
 * The rack moments fire at exactly the brief's actions, any depth detent is
 * allowed, and only the full size match arms the bell.
 */

describe('mission 2 word moments', () => {
  it('fires puppet on the first rack exit only', () => {
    const first = apply(afterMissionOne(), { type: 'puppetLeftRack', puppet: 'rabbit' });

    expect(first.effects).toEqual([
      { type: 'say', lineId: 'wordPuppet' },
      { type: 'word', wordId: 'puppet' },
    ]);
    expect(first.state.wordsSpoken).toContain('puppet');

    const second = apply(first.state, { type: 'puppetLeftRack', puppet: 'bird' });
    expect(second.effects).toEqual([]);
    expect(second.state).toBe(first.state);
  });

  it('fires block when the rabbit enters the beam and screen when the bird lands', () => {
    const rabbit = apply(afterMissionOne(), {
      type: 'puppetPlaced',
      puppet: 'rabbit',
      rail: 'bottom',
    });
    expect(rabbit.effects).toEqual([
      { type: 'say', lineId: 'wordBlock' },
      { type: 'word', wordId: 'block' },
      { type: 'save' },
    ]);

    const bird = apply(rabbit.state, { type: 'puppetPlaced', puppet: 'bird', rail: 'middle' });
    expect(bird.effects).toEqual([
      { type: 'say', lineId: 'wordScreen' },
      { type: 'word', wordId: 'screen' },
      { type: 'say', lineId: 'm2ThreeShadows' },
      { type: 'awardStar', mission: 2 },
      { type: 'save' },
    ]);
    expect(bird.state).toMatchObject({ mission: 3, beat: 'm3-detents', missionsDone: [1, 2] });
  });

  it('completes mission 2 in either placement order', () => {
    const birdFirst = run(afterMissionOne(), [
      { type: 'puppetPlaced', puppet: 'bird', rail: 'middle' },
      { type: 'puppetPlaced', puppet: 'rabbit', rail: 'bottom' },
    ]).state;

    expect(birdFirst.mission).toBe(3);
    expect(birdFirst.missionsDone).toEqual([1, 2]);
    expect(birdFirst.detents).toEqual({ moon: 'middle', bird: 'middle', rabbit: 'middle' });
  });
});

describe('mission 3: the big fix and the show', () => {
  it('accepts a wrong detent as its own shadow size', () => {
    const result = apply(afterMissionTwo(), {
      type: 'detentChanged',
      puppet: 'moon',
      detent: 'near-screen',
    });

    expect(result.state.detents.moon).toBe('near-screen');
    expect(result.state.beat).toBe('m3-detents');
    expect(result.effects).toEqual([{ type: 'save' }]);
  });

  it('says one size matched and arms the bell only when all three match', () => {
    const moon = apply(afterMissionTwo(), {
      type: 'detentChanged',
      puppet: 'moon',
      detent: 'near-lamp',
    });
    expect(moon.effects).toEqual([{ type: 'say', lineId: 'm3SizeMatch' }, { type: 'save' }]);
    expect(moon.state.beat).toBe('m3-detents');

    const rabbit = apply(moon.state, {
      type: 'detentChanged',
      puppet: 'rabbit',
      detent: 'near-screen',
    });
    expect(rabbit.state.beat).toBe('m3-ready');
    expect(rabbit.effects).toEqual([{ type: 'say', lineId: 'm3SizeMatch' }, { type: 'save' }]);
  });

  it('fires stage when the bell starts the show', () => {
    const result = apply(afterSizes(), { type: 'bellTapped' });

    expect(result.state.beat).toBe('show');
    expect(result.state.wordsSpoken).toContain('stage');
    expect(result.effects).toEqual([
      { type: 'say', lineId: 'm3Show' },
      { type: 'say', lineId: 'wordStage' },
      { type: 'word', wordId: 'stage' },
      { type: 'save' },
    ]);
  });

  it('awards the third star and the badge when the show finishes', () => {
    const result = apply(run(afterSizes(), [{ type: 'bellTapped' }]).state, {
      type: 'showFinished',
    });

    expect(result.state).toMatchObject({
      beat: 'complete',
      missionsDone: [1, 2, 3],
      badgeEarned: true,
    });
    expect(result.effects).toEqual([
      { type: 'say', lineId: 'celebrationThanks' },
      { type: 'awardStar', mission: 3 },
      { type: 'say', lineId: 'celebrationBadge' },
      { type: 'celebrate' },
      { type: 'save' },
    ]);
  });
});