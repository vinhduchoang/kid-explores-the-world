/**
 * Pure Big Fix visual data: the safe line, the tank gauge, and the steam pool.
 *
 * Every rendered value is derived from `bigFixRules.ts` — the three-round
 * feedback flags, the five-tap refill boundary, and the fixed safe-line clamp
 * — so the view can never draw a round or a tank level the rules would not
 * allow. The steam pool is a fixed, pre-created spec table: no random source,
 * no per-frame allocation (CK-28, CK-6, CK-15).
 */

import { REFILL_TAPS, clampLavaAdvance, feedbackFor, type FeedbackFlags } from '../bigFixRules';
import { TARGET_RECTS } from '../content/targets';
import type { PumpTapCount, RoundCount } from '../storyState';

/** The left edge of the lava-front band, in design px. */
export const LAVA_BAND_START_X = TARGET_RECTS['lava-front'].x;

/** The fixed safe line the flow never passes, in design px. */
export const LAVA_SAFE_LINE_X = 800;

/** The lava river's vertical centre, in design px. */
export const LAVA_RIVER_Y = 430;

/** The reticle/jet footprint; the impact marker's width. */
export const SPRAY_MARKER_SIZE = 120;

/**
 * The spray impact point: the lava's leading edge on the safe line. The
 * reticle, jet, and steam anchor here; the aim band stays the full
 * `lava-front` rect for taps.
 */
export const SPRAY_IMPACT = { x: LAVA_SAFE_LINE_X, y: LAVA_RIVER_Y } as const;

/** Per-round tints: white is untouched, then progressively darker rock. */
export const LAVA_TINTS = [0xffffff, 0xd08858, 0xa65a3a, 0x7a3f2a] as const;

/** How long the spray button must be held for one completed spray. */
export const SPRAY_HOLD_MS = 500;

/** The tank gauge column, right of the blueprint and above the pump. */
export const GAUGE_RECT = { x: 1056, y: 180, width: 44, height: 180 } as const;

/** The hand-pump control's rest centre; its art fills the 120-unit target. */
export const HANDLE_REST_Y = TARGET_RECTS.pump.y + TARGET_RECTS.pump.height / 2;
/** The pump art's downward press on a pull pose. */
export const HANDLE_PULL_PX = 6;
/** The pump art display size; the pump target is 120 design units. */
export const PUMP_ART_SIZE = TARGET_RECTS.pump.width;
/** The water-splash footprint; wider than the reticle so the burst reads. */
export const SPRAY_ART_WIDTH = SPRAY_MARKER_SIZE + 40;
export const SPRAY_ART_HEIGHT = 80;
/** Generated HUD texture keys; `drawnArt.ts` creates them once per scene. */
export const HUD_ART = {
  gaugeFrame: 'rescue-gauge',
  reticle: 'rescue-reticle',
  spray: 'rescue-spray',
} as const;

/** One steam puff in the pre-created pool. */
export type SteamPuffSpec = {
  readonly dx: number;
  readonly rise: number;
  readonly scaleFrom: number;
  readonly scaleTo: number;
  readonly delayMs: number;
  readonly durationMs: number;
};

/** Five staggered puffs read as one rising plume. */
export const STEAM_POOL_SPECS: readonly SteamPuffSpec[] = [
  { dx: -84, rise: 130, scaleFrom: 0.5, scaleTo: 1.3, delayMs: 0, durationMs: 900 },
  { dx: -40, rise: 160, scaleFrom: 0.45, scaleTo: 1.15, delayMs: 90, durationMs: 1000 },
  { dx: 0, rise: 190, scaleFrom: 0.55, scaleTo: 1.4, delayMs: 180, durationMs: 1100 },
  { dx: 44, rise: 150, scaleFrom: 0.4, scaleTo: 1.1, delayMs: 270, durationMs: 950 },
  { dx: 88, rise: 125, scaleFrom: 0.5, scaleTo: 1.25, delayMs: 360, durationMs: 900 },
];

/** The steam pool size, derived so the pool and the specs cannot drift. */
export const STEAM_POOL_SIZE = STEAM_POOL_SPECS.length;

/** The per-round render state: flags plus the authored darkening tint. */
export type RoundVisuals = FeedbackFlags & { tint: number };

/** The tint and feedback a completed round count renders. */
export const roundVisuals = (roundsDone: RoundCount): RoundVisuals => ({
  ...feedbackFor(roundsDone),
  tint: LAVA_TINTS[Math.min(roundsDone, LAVA_TINTS.length - 1)],
});

/** The tank gauge fill, 0..1: full, or the partial taps toward the refill. */
export const pumpFillLevel = (pumpTaps: PumpTapCount, tankFull: boolean): number =>
  tankFull ? 1 : pumpTaps / REFILL_TAPS;

/** The handle pose: pulled on odd taps, resting on even ones, full when full. */
export type PumpPose = 'rest' | 'pull' | 'full';

/** The handle pose for the current tap count. */
export const pumpPose = (pumpTaps: PumpTapCount, tankFull: boolean): PumpPose => {
  if (tankFull) return 'full';
  return pumpTaps % 2 === 1 ? 'pull' : 'rest';
};

/** True only on the transition that the fifth tap performs. */
export const refillHappened = (wasFull: boolean, isFull: boolean): boolean => !wasFull && isFull;

/**
 * The river's leading edge for an advance amount, clamped at the safe line.
 *
 * The story never advances the lava (ADR-8 shape), and this clamp is the
 * second lock: however large an advance a caller invents, the edge stays on
 * or before `LAVA_SAFE_LINE_X` (BR-RESCUE-15, CK-15).
 */
export const lavaEdgeX = (advance: number): number =>
  LAVA_BAND_START_X + (LAVA_SAFE_LINE_X - LAVA_BAND_START_X) * clampLavaAdvance(advance);