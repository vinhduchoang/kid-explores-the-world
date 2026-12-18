import { describe, expect, it } from 'vitest';

import { pumpTapOutcome } from '../bigFixRules';
import { TARGET_RECTS } from '../content/targets';
import {
  GAUGE_RECT,
  HANDLE_REST_Y,
  LAVA_BAND_START_X,
  LAVA_RIVER_Y,
  LAVA_SAFE_LINE_X,
  LAVA_TINTS,
  SPRAY_HOLD_MS,
  SPRAY_IMPACT,
  SPRAY_MARKER_SIZE,
  STEAM_POOL_SPECS,
  STEAM_POOL_SIZE,
  lavaEdgeX,
  pumpFillLevel,
  pumpPose,
  refillHappened,
  roundVisuals,
} from './bigFixVisuals';

/**
 * Big Fix rendering flags (CK-6, CK-15).
 *
 * The pure rules own the round machine and the five-tap boundary; these tests
 * pin what the view must render from them: the safe-line clamp, the per-round
 * darkening/steam/barrier flags, and the tank's 4-no / 5-refill / 6-stays-full
 * visual boundary.
 */

/** Sum of the RGB channels, used to prove the tint darkens each round. */
const luminance = (tint: number): number =>
  ((tint >> 16) & 0xff) + ((tint >> 8) & 0xff) + (tint & 0xff);

describe('the fixed safe line', () => {
  it('clamps the river edge at or before the safe line for any advance', () => {
    expect(lavaEdgeX(0)).toBe(LAVA_BAND_START_X);
    expect(lavaEdgeX(0.5)).toBe(LAVA_BAND_START_X + (LAVA_SAFE_LINE_X - LAVA_BAND_START_X) / 2);
    expect(lavaEdgeX(1)).toBe(LAVA_SAFE_LINE_X);
    expect(lavaEdgeX(5)).toBe(LAVA_SAFE_LINE_X);
    expect(lavaEdgeX(Number.POSITIVE_INFINITY)).toBe(LAVA_SAFE_LINE_X);
    expect(lavaEdgeX(-2)).toBe(LAVA_BAND_START_X);
  });
});

describe('per-round feedback flags', () => {
  it('darkens and steams from round one and builds the barrier only at round three', () => {
    expect(roundVisuals(0)).toEqual({
      darken: false,
      steamPlume: false,
      rockBarrier: false,
      flowStopped: false,
      tint: LAVA_TINTS[0],
    });
    expect(roundVisuals(1)).toEqual({
      darken: true,
      steamPlume: true,
      rockBarrier: false,
      flowStopped: false,
      tint: LAVA_TINTS[1],
    });
    expect(roundVisuals(2).rockBarrier).toBe(false);
    expect(roundVisuals(3)).toEqual({
      darken: true,
      steamPlume: true,
      rockBarrier: true,
      flowStopped: true,
      tint: LAVA_TINTS[3],
    });
  });

  it('darkens the tint monotonically across the three rounds', () => {
    expect(luminance(LAVA_TINTS[1])).toBeGreaterThan(luminance(LAVA_TINTS[2]));
    expect(luminance(LAVA_TINTS[2])).toBeGreaterThan(luminance(LAVA_TINTS[3]));
  });
});

describe('the five-tap pump rendering boundary (B-1, B, B+1)', () => {
  it('renders four taps as a partial tank with no refill', () => {
    const fourth = pumpTapOutcome(3, false);

    expect(fourth).toEqual({ pumpTaps: 4, tankFull: false, refilled: false });
    expect(pumpFillLevel(4, false)).toBeCloseTo(0.8, 5);
    expect(pumpPose(4, false)).toBe('rest');
    expect(refillHappened(false, fourth?.tankFull ?? false)).toBe(false);
  });

  it('renders the fifth tap as the refill transition to a full tank', () => {
    const fifth = pumpTapOutcome(4, false);

    expect(fifth).toEqual({ pumpTaps: 0, tankFull: true, refilled: true });
    expect(pumpFillLevel(fifth?.pumpTaps ?? 0, fifth?.tankFull ?? false)).toBe(1);
    expect(pumpPose(fifth?.pumpTaps ?? 0, fifth?.tankFull ?? false)).toBe('full');
    expect(refillHappened(false, fifth?.tankFull ?? false)).toBe(true);
  });

  it('renders a sixth tap as no change on the full tank', () => {
    const sixth = pumpTapOutcome(0, true);

    expect(sixth).toBeUndefined();
    expect(refillHappened(true, true)).toBe(false);
    expect(pumpFillLevel(0, true)).toBe(1);
  });
});

describe('the authored steam pool and HUD layout', () => {
  it('keeps five fixed puffs with unique, rising paths', () => {
    expect(STEAM_POOL_SIZE).toBe(5);
    expect(STEAM_POOL_SPECS).toHaveLength(STEAM_POOL_SIZE);
    expect(new Set(STEAM_POOL_SPECS.map((spec) => spec.delayMs)).size).toBe(STEAM_POOL_SIZE);
    for (const spec of STEAM_POOL_SPECS) {
      expect(spec.rise).toBeGreaterThan(0);
      expect(spec.scaleTo).toBeGreaterThan(spec.scaleFrom);
      expect(spec.durationMs).toBeGreaterThanOrEqual(600);
      expect(spec.durationMs).toBeLessThanOrEqual(1500);
    }
  });

  it('keeps the HUD inside the right column and above the pump', () => {
    expect(GAUGE_RECT.x).toBeGreaterThan(1000);
    expect(GAUGE_RECT.y + GAUGE_RECT.height).toBeLessThan(TARGET_RECTS.pump.y);
    expect(HANDLE_REST_Y).toBeGreaterThan(TARGET_RECTS.pump.y);
    expect(HANDLE_REST_Y).toBeLessThan(TARGET_RECTS.pump.y + TARGET_RECTS.pump.height);
    expect(SPRAY_HOLD_MS).toBeGreaterThanOrEqual(300);
    expect(SPRAY_HOLD_MS).toBeLessThanOrEqual(800);
  });

  it('anchors the spray marker on the lava leading edge, not the aim-band centre', () => {
    expect(SPRAY_IMPACT).toEqual({ x: LAVA_SAFE_LINE_X, y: LAVA_RIVER_Y });
    expect(SPRAY_IMPACT.x).toBe(LAVA_SAFE_LINE_X);
    expect(SPRAY_MARKER_SIZE).toBeGreaterThanOrEqual(120);
    expect(LAVA_RIVER_Y).toBe(
      TARGET_RECTS['lava-front'].y + TARGET_RECTS['lava-front'].height / 2,
    );
    // The old anchor was the 640-wide aim-band centre, 160 px left of the lava.
    expect(SPRAY_IMPACT.x).toBeGreaterThan(TARGET_RECTS['lava-front'].x + 160);
  });
});