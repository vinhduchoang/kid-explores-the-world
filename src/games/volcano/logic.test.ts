import { describe, expect, it } from 'vitest';

import {
  addPressure,
  addWater,
  canAddWater,
  canErupt,
  createVolcanoState,
  erupt,
  fillPressure,
  lavaLevel,
  PRESSURE_FULL,
  PRESSURE_PER_TICK,
  pressureFull,
  replay,
  STARS_PER_GAME,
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

/** The number of pump ticks a full gauge needs at the authored tick step. */
const TICKS_TO_FILL = PRESSURE_FULL / PRESSURE_PER_TICK;

/** A play whose pressure stage is complete and whose eruption is waiting. */
const atEruption = (): VolcanoState =>
  applyAll(createVolcanoState(), addPressure, TICKS_TO_FILL).state;

/** A play that has erupted and is waiting for water. */
const atCool = (): VolcanoState => erupt(atEruption()).state;

/** A play whose cool-down stage is complete. */
const atComplete = (): VolcanoState =>
  applyAll(atCool(), addWater, WATER_DROPS_TO_COOL).state;

describe('volcano stage machine', () => {
  it('starts in the pressure stage with an empty gauge and no stars', () => {
    expect(createVolcanoState()).toEqual({
      stage: 'pressure',
      pressure: 0,
      waterDrops: 0,
      starred: { pressure: false, eruption: false, cool: false },
    });
    expect(PRESSURE_FULL).toBe(100);
    expect(PRESSURE_PER_TICK).toBe(5);
  });

  it('adds pressure per pump tick and moves to eruption at full', () => {
    const first = addPressure(createVolcanoState());
    const second = addPressure(first.state);
    const full = addPressure({
      ...createVolcanoState(),
      pressure: PRESSURE_FULL - PRESSURE_PER_TICK,
    });

    expect(first).toMatchObject({ star: null, state: { stage: 'pressure', pressure: 5 } });
    expect(second).toMatchObject({ star: null, state: { pressure: 10 } });
    expect(full).toMatchObject({
      star: 'pressure',
      state: { stage: 'eruption', pressure: PRESSURE_FULL },
    });
  });

  it('clamps the gauge at full and rejects pressure after the stage moves on', () => {
    const overflowing = addPressure(createVolcanoState(), PRESSURE_FULL * 2);
    const extra = addPressure(overflowing.state);
    const zero = addPressure(createVolcanoState(), 0);

    expect(overflowing.state.pressure).toBe(PRESSURE_FULL);
    expect(overflowing.star).toBe('pressure');
    expect(extra.star).toBeNull();
    expect(extra.state).toEqual(overflowing.state);
    expect(zero).toEqual({ state: createVolcanoState(), star: null });
    expect(pressureFull(overflowing.state)).toBe(true);
  });

  it('fills the whole gauge in one step for a bridge-completed hold', () => {
    const filled = fillPressure(createVolcanoState());
    const afterFull = fillPressure(filled.state);

    expect(filled).toMatchObject({
      star: 'pressure',
      state: { stage: 'eruption', pressure: PRESSURE_FULL },
    });
    expect(afterFull).toEqual({ state: filled.state, star: null });
  });

  it('never awards the pressure star twice across a full play', () => {
    const heat = applyAll(createVolcanoState(), addPressure, TICKS_TO_FILL + 3);

    expect(heat.stars).toEqual(['pressure']);
    expect(heat.state.starred.pressure).toBe(true);
  });

  it('enables the eruption only after the gauge is full', () => {
    expect(canErupt(createVolcanoState())).toBe(false);
    expect(canErupt(addPressure(createVolcanoState()).state)).toBe(false);
    expect(canErupt(atEruption())).toBe(true);
    expect(canErupt(atCool())).toBe(false);
  });

  it('refuses to erupt before the pressure stage is complete', () => {
    const early = erupt(addPressure(createVolcanoState()).state);

    expect(early.star).toBeNull();
    expect(early.state.stage).toBe('pressure');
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
    const pressure = applyAll(createVolcanoState(), addPressure, TICKS_TO_FILL);
    const eruption = erupt(pressure.state);
    const cool = applyAll(eruption.state, addWater, WATER_DROPS_TO_COOL);

    expect([...pressure.stars, eruption.star, ...cool.stars]).toEqual([
      'pressure',
      'eruption',
      'cool',
    ]);
    expect(cool.state.starred).toEqual({ pressure: true, eruption: true, cool: true });
    expect(STARS_PER_GAME).toBe(3);
  });

  it('replays to a fresh pressure stage without mutating the finished play', () => {
    const finished = atComplete();
    const snapshot = structuredClone(finished);
    const restarted = replay(finished);

    expect(restarted).toEqual(createVolcanoState());
    expect(restarted.stage).toBe('pressure');
    expect(restarted.pressure).toBe(0);
    expect(finished).toEqual(snapshot);
  });

  it('a replayed play can earn one star per stage again in its own flags', () => {
    const restarted = replay(atComplete());
    const pressure = applyAll(restarted, addPressure, TICKS_TO_FILL);
    const eruption = erupt(pressure.state);

    expect(pressure.stars).toEqual(['pressure']);
    expect(eruption.star).toBe('eruption');
    expect(eruption.state.starred.eruption).toBe(true);
  });

  it('carries no fail, lives, penalty, or timer fields', () => {
    const state = createVolcanoState();

    expect(Object.keys(state).toSorted()).toEqual([
      'pressure',
      'stage',
      'starred',
      'waterDrops',
    ]);
    expect(JSON.stringify(state)).not.toMatch(/fail|lives|penalt|timer/i);
    expect(WATER_DROPS_TO_COOL).toBe(3);
  });

  it('refuses negative pressure so a gesture cannot drain the gauge', () => {
    const state = addPressure(createVolcanoState(), 30).state;

    expect(addPressure(state, -10)).toEqual({ state, star: null });
  });
});