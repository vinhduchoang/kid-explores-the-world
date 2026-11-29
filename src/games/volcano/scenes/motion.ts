/**
 * Fixed motion data for the Volcano Lab effects.
 *
 * Every path, offset, and duration is authored here so a replay repeats the
 * same motion and the tests can prove the paths stay inside the design surface.
 * This module imports nothing: it must stay loadable without Phaser or a scene.
 *
 * The two paths trace the shipped SVG art in game-space pixels:
 * - the cutaway's dry right-flank channel, translated by `VOLCANO_RECT (140,40)`
 * - the surface lava river, translated by the `lava` target rect `(680,220)`
 */

/** A point in game-space pixels. */
export type Point = { readonly x: number; readonly y: number };

/** One quadratic segment from the previous point through `control` to `to`. */
export type QuadraticSegment = { readonly control: Point; readonly to: Point };

/** A start point followed by quadratic segments, matching an SVG `Q` path. */
export type PathSpec = { readonly start: Point; readonly segments: readonly QuadraticSegment[] };

/** How many bubbles the chamber pool holds; ambient and hold emissions share it. */
export const BUBBLE_POOL_SIZE = 16;

/** How many steam puffs the cooling pool holds; each drop owns two slots. */
export const STEAM_POOL_SIZE = 6;

/** The bubble lanes inside the chamber, in game-space pixels. */
export const CHAMBER_BUBBLE_LANES = [576, 590, 604, 618, 632, 646, 660, 674] as const;

/** The five fixed resting points of the conduit heat wisps. */
export const CONDUIT_WISP_HOMES: readonly Point[] = [
  { x: 610, y: 380 },
  { x: 628, y: 345 },
  { x: 606, y: 310 },
  { x: 632, y: 275 },
  { x: 614, y: 240 },
];

/** The three offsets from the crater centre used by the fumarole wisps. */
export const CRATER_WISP_OFFSETS: readonly Point[] = [
  { x: -14, y: 0 },
  { x: 0, y: -6 },
  { x: 14, y: 2 },
];

/** One looping smoke-column puff: a fixed lane, rise, scale and rhythm. */
export type SmokePuffSpec = {
  readonly dx: number;
  readonly rise: number;
  readonly scaleFrom: number;
  readonly scaleTo: number;
  readonly duration: number;
  readonly delay: number;
};

/**
 * Four staggered puffs make the column read as billowing, not a static blob.
 * The rises stay inside the ~176 px of sky above the vent, so the column is
 * visible on the 720 px surface instead of leaving through the top edge.
 */
export const SMOKE_PUFF_SPECS: readonly SmokePuffSpec[] = [
  { dx: -34, rise: -70, scaleFrom: 0.18, scaleTo: 0.46, duration: 1400, delay: 0 },
  { dx: 8, rise: -110, scaleFrom: 0.22, scaleTo: 0.56, duration: 1600, delay: 220 },
  { dx: 42, rise: -60, scaleFrom: 0.16, scaleTo: 0.4, duration: 1250, delay: 440 },
  { dx: -6, rise: -130, scaleFrom: 0.26, scaleTo: 0.6, duration: 1800, delay: 660 },
];

/** One looping ember: a fixed launch lane, drift, rise and rhythm. */
export type EmberSpec = {
  readonly dx: number;
  readonly drift: number;
  readonly rise: number;
  readonly duration: number;
  readonly delay: number;
  readonly repeatDelay: number;
};

/** Twelve fixed embers surround the vent so no two share a path. */
export const EMBER_SPECS: readonly EmberSpec[] = [
  { dx: -30, drift: -26, rise: 110, duration: 1050, delay: 0, repeatDelay: 120 },
  { dx: -18, drift: 14, rise: 150, duration: 1250, delay: 90, repeatDelay: 80 },
  { dx: -6, drift: -10, rise: 130, duration: 980, delay: 180, repeatDelay: 160 },
  { dx: 4, drift: 20, rise: 170, duration: 1350, delay: 40, repeatDelay: 100 },
  { dx: 16, drift: -16, rise: 120, duration: 1120, delay: 220, repeatDelay: 120 },
  { dx: 28, drift: 24, rise: 160, duration: 1280, delay: 130, repeatDelay: 60 },
  { dx: 40, drift: -8, rise: 140, duration: 1020, delay: 310, repeatDelay: 140 },
  { dx: -42, drift: 18, rise: 180, duration: 1400, delay: 270, repeatDelay: 90 },
  { dx: 52, drift: -22, rise: 100, duration: 950, delay: 360, repeatDelay: 170 },
  { dx: -54, drift: 12, rise: 125, duration: 1180, delay: 450, repeatDelay: 110 },
  { dx: 10, drift: -4, rise: 190, duration: 1420, delay: 520, repeatDelay: 70 },
  { dx: -10, drift: 6, rise: 145, duration: 1090, delay: 600, repeatDelay: 150 },
];

/** One one-shot lava bomb: a fixed landing point and ballistic arc. */
export type BombSpec = {
  readonly landing: Point;
  readonly arc: number;
  readonly duration: number;
  readonly delay: number;
};

/** Eight fixed landing points, all on the flanks clear of the pump and gauge. */
export const BOMB_SPECS: readonly BombSpec[] = [
  { landing: { x: 430, y: 330 }, arc: 150, duration: 900, delay: 0 },
  { landing: { x: 500, y: 260 }, arc: 170, duration: 950, delay: 70 },
  { landing: { x: 720, y: 330 }, arc: 150, duration: 880, delay: 140 },
  { landing: { x: 800, y: 410 }, arc: 180, duration: 1000, delay: 210 },
  { landing: { x: 880, y: 470 }, arc: 140, duration: 860, delay: 280 },
  { landing: { x: 950, y: 520 }, arc: 190, duration: 1050, delay: 350 },
  { landing: { x: 680, y: 270 }, arc: 200, duration: 1080, delay: 420 },
  { landing: { x: 560, y: 380 }, arc: 160, duration: 920, delay: 490 },
];

/** The phase offsets that keep the channel flow continuous. */
export const CHANNEL_FOLLOWER_PHASES = [0, 0.2, 0.4, 0.6, 0.8] as const;

/** The phase offsets that keep the surface-river shimmer continuous. */
export const RIVER_FOLLOWER_PHASES = [0, 0.25, 0.5, 0.75] as const;

/** The cutaway's dry channel, in game-space pixels. */
export const CHANNEL_PATH: PathSpec = {
  start: { x: 644, y: 158 },
  segments: [
    { control: { x: 652, y: 198 }, to: { x: 676, y: 234 } },
    { control: { x: 706, y: 280 }, to: { x: 738, y: 320 } },
    { control: { x: 776, y: 368 }, to: { x: 812, y: 416 } },
    { control: { x: 846, y: 460 }, to: { x: 884, y: 490 } },
    { control: { x: 926, y: 522 }, to: { x: 980, y: 548 } },
  ],
};

/** The surface river's centreline, in game-space pixels. */
export const RIVER_PATH: PathSpec = {
  start: { x: 724, y: 260 },
  segments: [
    { control: { x: 750, y: 304 }, to: { x: 772, y: 340 } },
    { control: { x: 800, y: 392 }, to: { x: 840, y: 422 } },
    { control: { x: 882, y: 454 }, to: { x: 902, y: 500 } },
    { control: { x: 920, y: 538 }, to: { x: 960, y: 550 } },
  ],
};

/** One upward or downward jet stroke. */
export const JET_STROKE_MS = 430;

/** The pause at the top of a jet stroke. */
export const JET_HOLD_MS = 320;

/** The delay between the two jets. */
export const JET_STAGGER_MS = 90;

/** How long the awaited eruption runs: two pulses on two jets, plus stagger. */
export const ERUPTION_SETTLE_MS =
  2 * (2 * JET_STROKE_MS + JET_HOLD_MS) + JET_STAGGER_MS;

/** The shorter reduced-motion eruption; fades still carry the cause and effect. */
export const ERUPTION_REDUCED_SETTLE_MS = 800;

/** How long the gauge fill takes to reach a new tick value. */
export const PRESSURE_FILL_TWEEN_MS = 110;

/** How often the ambient chamber emits a bubble while the child is not pumping. */
export const AMBIENT_BUBBLE_MS = 550;

/** How often the high-pressure crater tries to emit a fumarole wisp. */
export const CRATER_WISP_MS = 760;

/** The pressure ratio at which the crater begins to fume. */
export const CRATER_WISP_PRESSURE = 60;

/** How long after eruption start the surface river fades in. */
export const RIVER_FADE_DELAY_MS = 450;

/** The river's fade-in duration. */
export const RIVER_FADE_MS = 600;

/** The channel-flow loop duration. */
export const CHANNEL_FLOW_MS = 1200;

/** The surface-river shimmer loop duration. */
export const RIVER_FLOW_MS = 1100;

/** The one warm flash at eruption start. */
export const FLASH_MS = 120;

/** The hold at peak flash before it fades. */
export const FLASH_HOLD_MS = 60;

/** The flash's peak alpha; one soft flash, never a strobe. */
export const FLASH_ALPHA = 0.3;

/** The eruption shake duration. */
export const ERUPTION_SHAKE_MS = 900;

/** The eruption shake intensity, before `surfaceShakeIntensity` halves it. */
export const ERUPTION_SHAKE_INTENSITY = 0.018;

/** The cooling shake intensity, before `surfaceShakeIntensity` halves it. */
export const WATER_SHAKE_INTENSITY = 0.003;

/** The reveal shake intensity, before `surfaceShakeIntensity` halves it. */
export const REVEAL_SHAKE_INTENSITY = 0.004;

/** Samples one quadratic path at a fixed density. */
const quadraticPoint = (
  from: Point,
  control: Point,
  to: Point,
  t: number,
): Point => {
  const inverse = 1 - t;
  return {
    x: inverse * inverse * from.x + 2 * inverse * t * control.x + t * t * to.x,
    y: inverse * inverse * from.y + 2 * inverse * t * control.y + t * t * to.y,
  };
};

/** Samples every segment of a path; the start point is always first. */
export const pathPoints = (spec: PathSpec, perSegment = 12): Point[] => {
  const points: Point[] = [{ x: spec.start.x, y: spec.start.y }];
  let from = spec.start;
  for (const segment of spec.segments) {
    for (let step = 1; step <= perSegment; step += 1) {
      points.push(quadraticPoint(from, segment.control, segment.to, step / perSegment));
    }
    from = segment.to;
  }
  return points;
};

/** The axis-aligned bounds of a sampled path. */
export const pathBounds = (
  points: readonly Point[],
): { minX: number; minY: number; maxX: number; maxY: number } => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  return { minX, minY, maxX, maxY };
};