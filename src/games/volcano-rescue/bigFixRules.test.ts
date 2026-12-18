import { describe, expect, it } from 'vitest';

import { afterRounds, aiming, run } from './__fixtures__/storyFixtures';
import {
  MAX_ROUNDS,
  REFILL_TAPS,
  canSpray,
  clampLavaAdvance,
  feedbackFor,
  flowStopped,
  nextRound,
  pumpTapOutcome,
  resolveSprayAim,
} from './bigFixRules';

/**
 * Big Fix rules (CK-6, CK-15; BR-RESCUE-06, BR-RESCUE-15).
 *
 * The three-round state machine, the five-tap pump boundary (4 taps refill
 * nothing, the 5th refills, a 6th leaves the tank full), the per-round
 * feedback flags with the rock barrier on round 3, the lava safe-line clamp,
 * and the auto-aim that needs no precision.
 */

describe('the three-round state machine', () => {
  it('sprays only with a full tank while the flow is still running', () => {
    expect(canSpray({ tankFull: true, roundsDone: 0 })).toBe(true);
    expect(canSpray({ tankFull: true, roundsDone: 1 })).toBe(true);
    expect(canSpray({ tankFull: true, roundsDone: 2 })).toBe(true);
    expect(canSpray({ tankFull: true, roundsDone: 3 })).toBe(false);
    expect(canSpray({ tankFull: false, roundsDone: 2 })).toBe(false);
  });

  it('sprays with a full tank empty it and advance the round (machine)', () => {
    const start = aiming();
    expect(start.tankFull).toBe(true);
    expect(start.roundsDone).toBe(0);

    const sprayed = run(start, [{ type: 'sprayCompleted' }]);
    expect(sprayed.state.roundsDone).toBe(1);
    expect(sprayed.state.tankFull).toBe(false);
  });

  it('moves the round exactly 0 -> 1 -> 2 -> 3 and then stops', () => {
    expect(nextRound(0)).toBe(1);
    expect(nextRound(1)).toBe(2);
    expect(nextRound(2)).toBe(3);
    expect(nextRound(3)).toBeUndefined();
    expect(flowStopped(3)).toBe(true);
    expect(flowStopped(2)).toBe(false);
    expect(MAX_ROUNDS).toBe(3);
  });
});

describe('the five-tap pump boundary (BVA: B-1, B, B+1)', () => {
  it('leaves the tank empty for the first four taps', () => {
    expect(pumpTapOutcome(0, false)).toEqual({ pumpTaps: 1, tankFull: false, refilled: false });
    expect(pumpTapOutcome(1, false)).toEqual({ pumpTaps: 2, tankFull: false, refilled: false });
    expect(pumpTapOutcome(2, false)).toEqual({ pumpTaps: 3, tankFull: false, refilled: false });
    expect(pumpTapOutcome(3, false)).toEqual({ pumpTaps: 4, tankFull: false, refilled: false });
  });

  it('refills on exactly the fifth tap and resets the count', () => {
    expect(pumpTapOutcome(4, false)).toEqual({ pumpTaps: 0, tankFull: true, refilled: true });
  });

  it('leaves the now-full tank full on a sixth tap', () => {
    expect(pumpTapOutcome(0, true)).toBeUndefined();
    // The machine-level sixth tap changes nothing and never saves.
    const refilled = run(afterRounds(1), [
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
    ]).state;
    expect(refilled.tankFull).toBe(true);
    const sixth = run(refilled, [{ type: 'pumpTapped' }]);
    expect(sixth.state).toBe(refilled);
    expect(sixth.effects).toEqual([]);
  });

  it('pins the authored constants', () => {
    expect(REFILL_TAPS).toBe(5);
  });
});

describe('per-round feedback flags', () => {
  it('darkens and steams from round 1, and the rock barrier waits for round 3', () => {
    expect(feedbackFor(0)).toEqual({
      darken: false,
      steamPlume: false,
      rockBarrier: false,
      flowStopped: false,
    });
    expect(feedbackFor(1)).toEqual({
      darken: true,
      steamPlume: true,
      rockBarrier: false,
      flowStopped: false,
    });
    expect(feedbackFor(2)).toEqual({
      darken: true,
      steamPlume: true,
      rockBarrier: false,
      flowStopped: false,
    });
    expect(feedbackFor(3)).toEqual({
      darken: true,
      steamPlume: true,
      rockBarrier: true,
      flowStopped: true,
    });
  });
});

describe('the lava safe line and the auto-aim', () => {
  it('clamps the advance at the fixed safe line for an arbitrarily long idle', () => {
    expect(clampLavaAdvance(0)).toBe(0);
    expect(clampLavaAdvance(0.5)).toBe(0.5);
    expect(clampLavaAdvance(1)).toBe(1);
    expect(clampLavaAdvance(1.4)).toBe(1);
    expect(clampLavaAdvance(Number.POSITIVE_INFINITY)).toBe(1);
    expect(clampLavaAdvance(-3)).toBe(0);
  });

  it('auto-aims every tap point at the lava front: no precision required', () => {
    for (const point of [
      { x: 0, y: 0 },
      { x: 200, y: 500 },
      { x: 999, y: 12 },
    ]) {
      expect(resolveSprayAim(point)).toEqual({ kind: 'lava-front' });
    }
  });
});