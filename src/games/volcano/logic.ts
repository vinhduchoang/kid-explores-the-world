/**
 * The Volcano Lab stage machine (BR-VOL-1..BR-VOL-5; CK-19, CK-22).
 *
 * Pure and framework-free: the scene renders this state and the tests pin every
 * transition. One play runs heat -> eruption -> cool -> complete. Each function
 * returns a new state plus the stage star it earned, so the scene can award
 * exactly one star per stage and a repeated action or a replay can never
 * double-award. There are deliberately no lives, timers, or losing fields:
 * every action is repeatable and the play has no fail state (BR-7).
 */

/** The four stages of one play, in their fixed order. */
export type VolcanoStage = 'heat' | 'eruption' | 'cool' | 'complete';

/** A stage that can earn one star; the final `complete` stage awards none. */
export type StageStar = Exclude<VolcanoStage, 'complete'>;

/** Stones needed to heat the magma and unlock the eruption control. */
export const STONES_TO_ERUPT = 3;

/** Water drops needed to cool the lava into rock. */
export const WATER_DROPS_TO_COOL = 3;

/** The platform caps stars at three per game, one for each stage. */
export const STARS_PER_GAME = 3;

/** Per-play award flags; `replay` clears them while persisted stars stay. */
export type StageStars = Record<StageStar, boolean>;

/** Everything the scene needs to render one play. */
export type VolcanoState = {
  stage: VolcanoStage;
  /** Hot stones added, 0..3. */
  stones: number;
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
const freshStars = (): StageStars => ({ heat: false, eruption: false, cool: false });

/** The start of a play: heat stage, nothing added, no stars yet. */
export const createVolcanoState = (): VolcanoState => ({
  stage: 'heat',
  stones: 0,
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

/** The eruption control is usable only after all three stones are in. */
export const canErupt = (state: VolcanoState): boolean =>
  state.stage === 'eruption' && state.stones === STONES_TO_ERUPT;

/** Water is accepted only once the lava has erupted. */
export const canAddWater = (state: VolcanoState): boolean => state.stage === 'cool';

/** The magma art level: dark at the start and bright after three stones. */
export const magmaLevel = (state: VolcanoState): number => Math.max(1, state.stones);

/** The lava darkness level: 0 is bright lava, 3 is fully cooled rock. */
export const lavaLevel = (state: VolcanoState): number => state.waterDrops;

/**
 * Adds one hot stone.
 *
 * The third stone brightens the magma fully, completes the heat stage, and
 * earns its star; the state moves to eruption so the control becomes usable.
 */
export const addStone = (state: VolcanoState): VolcanoTransition => {
  if (state.stage !== 'heat' || state.stones >= STONES_TO_ERUPT) {
    return unchanged(state);
  }

  const stones = state.stones + 1;
  if (stones < STONES_TO_ERUPT) {
    return changed({ ...state, stones });
  }

  const earnsStar = !state.starred.heat;
  return changed(
    {
      ...state,
      stones,
      stage: 'eruption',
      starred: { ...state.starred, heat: true },
    },
    earnsStar ? 'heat' : null,
  );
};

/**
 * Erupts the volcano once.
 *
 * The action is refused before three stones or after the play has already
 * erupted, so the eruption star is paid exactly once per play.
 */
export const erupt = (state: VolcanoState): VolcanoTransition => {
  if (!canErupt(state) || state.starred.eruption) {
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