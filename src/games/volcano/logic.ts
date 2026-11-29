/**
 * The Volcano Lab stage machine (BR-VOL-1..BR-VOL-5; CK-19, CK-22).
 *
 * Pure and framework-free: the scene renders this state and the tests pin every
 * transition. One play runs pressure -> eruption -> cool -> complete. The child
 * builds gas pressure by holding the magma pump; at full pressure the volcano
 * erupts automatically. Each function returns a new state plus the stage star it
 * earned, so the scene can award exactly one star per stage and a repeated
 * action or a replay can never double-award. There are deliberately no lives,
 * timers, or losing fields: every action is repeatable and the play has no fail
 * state (BR-7).
 */

/** The four stages of one play, in their fixed order. */
export type VolcanoStage = 'pressure' | 'eruption' | 'cool' | 'complete';

/** A stage that can earn one star; the final `complete` stage awards none. */
export type StageStar = Exclude<VolcanoStage, 'complete'>;

/** The pressure value at which the volcano erupts. */
export const PRESSURE_FULL = 100;

/** Pressure added by one hold tick; the hold wait calls `addPressure` per tick. */
export const PRESSURE_PER_TICK = 5;

/** Water drops needed to cool the lava into rock. */
export const WATER_DROPS_TO_COOL = 3;

/** The platform caps stars at three per game, one for each stage. */
export const STARS_PER_GAME = 3;

/** Per-play award flags; `replay` clears them while persisted stars stay. */
export type StageStars = Record<StageStar, boolean>;

/** Everything the scene needs to render one play. */
export type VolcanoState = {
  stage: VolcanoStage;
  /** Gas pressure built by the pump, 0..100. */
  pressure: number;
  /** Water drops added, 0..3. */
  waterDrops: number;
  /** Which stages already paid their star in this play. */
  starred: StageStars;
};

/** A new state plus the star this action earned (`null` when it changed nothing). */
export type VolcanoTransition = {
  state: VolcanoState;
  star: StageStar | null;
};

/** A fresh set of per-play award flags. */
const freshStars = (): StageStars => ({ pressure: false, eruption: false, cool: false });

/** The start of a play: pressure stage, nothing added, no stars yet. */
export const createVolcanoState = (): VolcanoState => ({
  stage: 'pressure',
  pressure: 0,
  waterDrops: 0,
  starred: freshStars(),
});

/** A transition that keeps the current state and awards nothing. */
const unchanged = (state: VolcanoState): VolcanoTransition => ({ state, star: null });

/** A transition to a new state, optionally earning one stage star. */
const changed = (
  state: VolcanoState,
  star: StageStar | null = null,
): VolcanoTransition => ({ state, star });

/** True once the pump has filled the chamber. */
export const pressureFull = (state: VolcanoState): boolean =>
  state.pressure >= PRESSURE_FULL;

/** The eruption is available only in the stage between pressure and cool-down. */
export const canErupt = (state: VolcanoState): boolean =>
  state.stage === 'eruption' && !state.starred.eruption;

/** Water is accepted only once the lava has erupted. */
export const canAddWater = (state: VolcanoState): boolean => state.stage === 'cool';

/** The lava darkness level: 0 is bright lava, 3 is fully cooled rock. */
export const lavaLevel = (state: VolcanoState): number => state.waterDrops;

/**
 * Adds pressure from one pump tick.
 *
 * The final tick fills the gauge, completes the pressure stage, and earns its
 * star; the state moves to eruption so the automatic eruption can play. Extra
 * pressure after the stage has moved on is refused.
 */
export const addPressure = (
  state: VolcanoState,
  amount: number = PRESSURE_PER_TICK,
): VolcanoTransition => {
  if (state.stage !== 'pressure' || amount <= 0) {
    return unchanged(state);
  }

  const pressure = Math.min(PRESSURE_FULL, state.pressure + amount);
  if (pressure < PRESSURE_FULL) {
    return changed({ ...state, pressure });
  }

  const earnsStar = !state.starred.pressure;
  return changed(
    {
      ...state,
      pressure,
      stage: 'eruption',
      starred: { ...state.starred, pressure: true },
    },
    earnsStar ? 'pressure' : null,
  );
};

/**
 * Fills the gauge in one step.
 *
 * The E2E bridge completes the hold without a real gesture, and the stage uses
 * this path so a bridge-completed step still produces the same pressure state
 * and star as twenty real ticks.
 */
export const fillPressure = (state: VolcanoState): VolcanoTransition =>
  addPressure(state, PRESSURE_FULL);

/**
 * Erupts the volcano once.
 *
 * The scene plays the eruption effects and then calls this, so the eruption star
 * is paid exactly once per play. The action is refused outside the eruption
 * stage, which keeps replay and fast input from double-awarding.
 */
export const erupt = (state: VolcanoState): VolcanoTransition => {
  if (!canErupt(state)) {
    return unchanged(state);
  }

  return changed(
    {
      ...state,
      stage: 'cool',
      starred: { ...state.starred, eruption: true },
    },
    'eruption',
  );
};

/**
 * Adds one water drop.
 *
 * The third drop cools the lava into rock, sprouts the flower, completes the
 * cool-down stage, and earns its star.
 */
export const addWater = (state: VolcanoState): VolcanoTransition => {
  if (!canAddWater(state) || state.waterDrops >= WATER_DROPS_TO_COOL) {
    return unchanged(state);
  }

  const waterDrops = state.waterDrops + 1;
  if (waterDrops < WATER_DROPS_TO_COOL) {
    return changed({ ...state, waterDrops });
  }

  const earnsStar = !state.starred.cool;
  return changed(
    {
      ...state,
      waterDrops,
      stage: 'complete',
      starred: { ...state.starred, cool: true },
    },
    earnsStar ? 'cool' : null,
  );
};

/**
 * Starts a fresh play from any stage.
 *
 * Only the per-play fields reset; persisted profile stars deliberately live
 * outside this state, so a replay can never erase what the child earned.
 */
export const replay = (_state: VolcanoState): VolcanoState => createVolcanoState();