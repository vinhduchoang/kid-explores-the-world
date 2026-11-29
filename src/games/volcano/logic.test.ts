import { describe, expect, it } from 'vitest';

import {
  addStone,
  addWater,
  canAddWater,
  canErupt,
  createVolcanoState,
  erupt,
  lavaLevel,
  magmaLevel,
  replay,
  STARS_PER_GAME,
  STONES_TO_ERUPT,
  WATER_DROPS_TO_COOL,
  type StageStar,
  type VolcanoState,
} from './logic';

/** Repeats one transition until its own action is refused, keeping each star. */
const applyAll = (
  state: VolcanoState,
  transition: (current: VolcanoState) => { state: VolcanoState; star: StageStar | null },
  times: number,
): { state: VolcanoState; stars: StageStar[] } => {
  const stars: StageStar[] = [];
  let current = state;
  for (let index = 0; index < times; index += 1) {
    const result = transition(current);
    current = result.state;
    if (result.star !== null) stars.push(result.star);
  }
  return { state: current, stars };
};

/** A play whose heat stage is complete and whose eruption is waiting. */
const atEruption = (): VolcanoState =>
  applyAll(createVolcanoState(), addStone, STONES_TO_ERUPT).state;

/** A play that has erupted and is waiting for water. */
const atCool = (): VolcanoState => erupt(atEruption()).state;

/** A play whose cool-down stage is complete. */
const atComplete = (): VolcanoState =>
  applyAll(atCool(), addWater, WATER_DROPS_TO_COOL).state;

describe('volcano stage machine', () => {
  it('starts in the heat stage with nothing added and no stars', () => {
    expect(createVolcanoState()).toEqual({
      stage: 'heat',
      stones: 0,
      waterDrops: 0,
      starred: { heat: false, eruption: false, cool: false },
    });
  });

  it('brightens the magma with each stone and moves to eruption at three', () => {
    const first = addStone(createVolcanoState());
    const second = addStone(first.state);
    const third = addStone(second.state);

    expect(first).toMatchObject({ star: null, state: { stage: 'heat', stones: 1 } });
    expect(second).toMatchObject({ star: null, state: { stage: 'heat', stones: 2 } });
    expect(third).toMatchObject({ star: 'heat', state: { stage: 'eruption', stones: 3 } });
    expect([magmaLevel(first.state), magmaLevel(second.state), magmaLevel(third.state)])
      .toEqual([1, 2, 3]);
  });

  it('never accepts a fourth stone or awards the heat star twice', () => {
    const third = addStone(atEruption());
    const fourth = addStone(third.state);

    expect(third.star).toBeNull();
    expect(fourth.star).toBeNull();
    expect(fourth.state).toEqual(third.state);
  });

  it('enables the eruption control only after three stones', () => {
    expect(canErupt(createVolcanoState())).toBe(false);
    expect(canErupt(addStone(addStone(createVolcanoState()).state).state)).toBe(false);
    expect(canErupt(atEruption())).toBe(true);
    expect(canErupt(atCool())).toBe(false);
  });

  it('refuses to erupt before the heat stage is complete', () => {
    const early = erupt(addStone(createVolcanoState()).state);

    expect(early.star).toBeNull();
    expect(early.state.stage).toBe('heat');
  });

  it('erupts once, awards the eruption star, and moves to cool-down', () => {
    const first = erupt(atEruption());
    const second = erupt(first.state);

    expect(first.star).toBe('eruption');
    expect(first.state.stage).toBe('cool');
    expect(second.star).toBeNull();
    expect(second.state).toEqual(first.state);
  });

  it('refuses water before the eruption', () => {
    expect(canAddWater(atEruption())).toBe(false);
    expect(addWater(atEruption()).star).toBeNull();
    expect(canAddWater(atCool())).toBe(true);
  });

  it('cools the lava with each drop and completes at three', () => {
    const first = addWater(atCool());
    const second = addWater(first.state);
    const third = addWater(second.state);

    expect(first).toMatchObject({ star: null, state: { waterDrops: 1, stage: 'cool' } });
    expect(second).toMatchObject({ star: null, state: { waterDrops: 2, stage: 'cool' } });
    expect(third).toMatchObject({ star: 'cool', state: { waterDrops: 3, stage: 'complete' } });
    expect([lavaLevel(first.state), lavaLevel(second.state), lavaLevel(third.state)])
      .toEqual([1, 2, 3]);
  });

  it('never accepts a fourth water drop or awards the cool star twice', () => {
    const fourth = addWater(atComplete());

    expect(fourth.star).toBeNull();
    expect(fourth.state).toEqual(atComplete());
  });

  it('awards exactly one star per stage across a full play', () => {
    const heat = applyAll(createVolcanoState(), addStone, STONES_TO_ERUPT);
    const eruption = erupt(heat.state);
    const cool = applyAll(eruption.state, addWater, WATER_DROPS_TO_COOL);

    expect([...heat.stars, eruption.star, ...cool.stars]).toEqual([
      'heat',
      'eruption',
      'cool',
    ]);
    expect(cool.state.starred).toEqual({ heat: true, eruption: true, cool: true });
    expect(STARS_PER_GAME).toBe(3);
  });

  it('replays to a fresh heat stage without mutating the finished play', () => {
    const finished = atComplete();
    const snapshot = structuredClone(finished);
    const restarted = replay(finished);

    expect(restarted).toEqual(createVolcanoState());
    expect(restarted.stage).toBe('heat');
    expect(finished).toEqual(snapshot);
  });

  it('a replayed play can earn one star per stage again in its own flags', () => {
    const restarted = replay(atComplete());
    const heat = applyAll(restarted, addStone, STONES_TO_ERUPT);
    const eruption = erupt(heat.state);

    expect(heat.stars).toEqual(['heat']);
    expect(eruption.star).toBe('eruption');
    expect(eruption.state.starred.eruption).toBe(true);
  });

  it('carries no fail, lives, penalty, or timer fields', () => {
    const state = createVolcanoState();

    expect(Object.keys(state).toSorted()).toEqual([
      'stage',
      'starred',
      'stones',
      'waterDrops',
    ]);
    expect(JSON.stringify(state)).not.toMatch(/fail|lives|penalt|timer/i);
    expect(STONES_TO_ERUPT).toBe(3);
    expect(WATER_DROPS_TO_COOL).toBe(3);
  });
});