/**
 * Pure Big Fix rules for the three-round spray (BR-RESCUE-06, CK-6, CK-15).
 *
 * The module owns the round cap, the five-tap pump boundary, the per-round
 * feedback flags, the lava safe-line clamp, and the auto-aim. Every export is
 * a plain value over the machine state slice, so the whole sub-loop is
 * unit-tested without Phaser: a spray advances only with a full tank, four
 * pump taps refill nothing, the fifth refills, a sixth leaves the tank full,
 * and the flow stops only when the round reaches three.
 */

import type { PumpTapCount, RoundCount, StoryState } from './storyState';

/** Hand-pump taps needed for one refill: 4 leave it empty, the 5th fills it. */
export const REFILL_TAPS = 5;

/** The three spray rounds the design pins; the flow stops only at round 3. */
export const MAX_ROUNDS = 3;

/**
 * The fixed safe line, in lava-front progress units: the flow advances from 0
 * toward 1 and clamps there however long the child idles, so it never reaches
 * the village (BR-RESCUE-15). The scene maps this unit to the front band.
 */
export const LAVA_SAFE_LINE = 1;

/** What the child sees after each round, derived from the completed rounds. */
export type FeedbackFlags = {
  darken: boolean;
  steamPlume: boolean;
  rockBarrier: boolean;
  flowStopped: boolean;
};

/** Per-round feedback: darken and steam from round 1, rock barrier at round 3. */
export const feedbackFor = (roundsDone: RoundCount): FeedbackFlags => ({
  darken: roundsDone >= 1,
  steamPlume: roundsDone >= 1,
  rockBarrier: roundsDone >= MAX_ROUNDS,
  flowStopped: roundsDone >= MAX_ROUNDS,
});

/** True once the third round has stopped the flow. */
export const flowStopped = (roundsDone: RoundCount): boolean => roundsDone >= MAX_ROUNDS;

/** The spray advances only with a full tank and a still-flowing front. */
export const canSpray = (view: Pick<StoryState, 'tankFull' | 'roundsDone'>): boolean =>
  view.tankFull && !flowStopped(view.roundsDone);

/** The round after one spray, or undefined when the flow has stopped. */
export const nextRound = (roundsDone: RoundCount): RoundCount | undefined =>
  flowStopped(roundsDone) ? undefined : (roundsDone + 1) as RoundCount;

/** What one pump tap does: taps 1-4 count up, the 5th refills and resets. */
export type PumpTapOutcome = { pumpTaps: PumpTapCount; tankFull: boolean; refilled: boolean };

/**
 * The five-tap boundary (BVA): four taps leave the tank empty, the fifth
 * refills it, a sixth finds it already full and changes nothing.
 */
export const pumpTapOutcome = (
  pumpTaps: PumpTapCount,
  tankFull: boolean,
): PumpTapOutcome | undefined => {
  if (tankFull) {
    return undefined;
  }
  const taps = (pumpTaps + 1) as PumpTapCount;
  if (taps >= REFILL_TAPS) {
    return { pumpTaps: 0, tankFull: true, refilled: true };
  }
  return { pumpTaps: taps, tankFull: false, refilled: false };
};

/** The lava front never advances past the fixed safe line, idle or not. */
export const clampLavaAdvance = (advance: number): number =>
  Math.max(0, Math.min(advance, LAVA_SAFE_LINE));

/** A tap point in design pixels; the aim rule reads none of them. */
export type AimPoint = { x: number; y: number };

/**
 * The spray auto-aims at the lava front, so no precision is required: every
 * tap point resolves to the same authored target (BR-RESCUE-15, CK-15).
 */
export const resolveSprayAim = (_point: AimPoint): { kind: 'lava-front' } => ({
  kind: 'lava-front',
});