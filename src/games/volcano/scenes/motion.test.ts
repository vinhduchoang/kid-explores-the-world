// @vitest-environment node

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  BOMB_SPECS,
  CHANNEL_FOLLOWER_PHASES,
  CHANNEL_PATH,
  CRATER_WISP_OFFSETS,
  EMBER_SPECS,
  ERUPTION_SETTLE_MS,
  RIVER_FOLLOWER_PHASES,
  RIVER_PATH,
  SMOKE_PUFF_SPECS,
  pathBounds,
  pathPoints,
  type Point,
} from './motion';

type Rect = { x: number; y: number; width: number; height: number };

/** The volcano cutaway placement, in game-space pixels. */
const CUTAWAY_RECT: Rect = { x: 140, y: 40, width: 1040, height: 680 };

/** The `lava` target rect, in game-space pixels. */
const LAVA_RECT: Rect = { x: 680, y: 220, width: 320, height: 360 };

const inside = (point: Point, rect: Rect): boolean =>
  point.x >= rect.x &&
  point.x <= rect.x + rect.width &&
  point.y >= rect.y &&
  point.y <= rect.y + rect.height;

describe('volcano motion paths', () => {
  it('starts and ends the channel path on the authored SVG points', () => {
    expect(CHANNEL_PATH.start).toEqual({ x: 644, y: 158 });
    expect(CHANNEL_PATH.segments).toHaveLength(5);
    expect(CHANNEL_PATH.segments.at(-1)?.to).toEqual({ x: 980, y: 548 });
  });

  it('starts and ends the river path on the authored SVG points', () => {
    expect(RIVER_PATH.start).toEqual({ x: 724, y: 260 });
    expect(RIVER_PATH.segments).toHaveLength(4);
    expect(RIVER_PATH.segments.at(-1)?.to).toEqual({ x: 960, y: 550 });
  });

  it('keeps every sampled channel point inside the cutaway', () => {
    for (const point of pathPoints(CHANNEL_PATH)) {
      expect(inside(point, CUTAWAY_RECT), `${point.x},${point.y}`).toBe(true);
    }
  });

  it('keeps every sampled river point inside the lava rect', () => {
    for (const point of pathPoints(RIVER_PATH)) {
      expect(inside(point, LAVA_RECT), `${point.x},${point.y}`).toBe(true);
    }
  });

  it('reports bounds that match the sampled points', () => {
    const points = pathPoints(RIVER_PATH);
    const bounds = pathBounds(points);

    expect(bounds.minX).toBe(Math.min(...points.map((point) => point.x)));
    expect(bounds.minY).toBe(Math.min(...points.map((point) => point.y)));
    expect(bounds.maxX).toBe(Math.max(...points.map((point) => point.x)));
    expect(bounds.maxY).toBe(Math.max(...points.map((point) => point.y)));
  });
});

describe('volcano motion tables', () => {
  it('keeps follower phases inside a single loop and staggered', () => {
    for (const phase of [...CHANNEL_FOLLOWER_PHASES, ...RIVER_FOLLOWER_PHASES]) {
      expect(phase).toBeGreaterThanOrEqual(0);
      expect(phase).toBeLessThan(1);
    }
    expect(new Set(CHANNEL_FOLLOWER_PHASES).size).toBe(CHANNEL_FOLLOWER_PHASES.length);
    expect(new Set(RIVER_FOLLOWER_PHASES).size).toBe(RIVER_FOLLOWER_PHASES.length);
  });

  it('authors four smoke puffs and twelve embers with positive timings', () => {
    expect(SMOKE_PUFF_SPECS).toHaveLength(4);
    expect(EMBER_SPECS).toHaveLength(12);
    for (const spec of [...SMOKE_PUFF_SPECS, ...EMBER_SPECS]) {
      expect(spec.duration).toBeGreaterThan(0);
      expect(spec.delay).toBeGreaterThanOrEqual(0);
    }
  });

  it('authors eight lava bombs with distinct landings and positive timings', () => {
    expect(BOMB_SPECS).toHaveLength(8);
    for (const spec of BOMB_SPECS) {
      expect(spec.arc).toBeGreaterThan(0);
      expect(spec.duration).toBeGreaterThan(0);
      expect(spec.delay).toBeGreaterThanOrEqual(0);
    }
    const landings = BOMB_SPECS.map((spec) => `${spec.landing.x},${spec.landing.y}`);
    expect(new Set(landings).size).toBe(landings.length);
  });

  it('keeps three fumarole wisp offsets around the vent', () => {
    expect(CRATER_WISP_OFFSETS).toHaveLength(3);
  });

  it('settles the awaited eruption between 2.4 and 3 seconds', () => {
    expect(ERUPTION_SETTLE_MS).toBeGreaterThanOrEqual(2400);
    expect(ERUPTION_SETTLE_MS).toBeLessThanOrEqual(3000);
  });
});

describe('volcano motion helpers', () => {
  it('returns the same points on every call and never mutates the tables', () => {
    const before = JSON.stringify({ channel: CHANNEL_PATH, river: RIVER_PATH, bombs: BOMB_SPECS });
    const first = pathPoints(CHANNEL_PATH);
    const second = pathPoints(CHANNEL_PATH);
    const after = JSON.stringify({ channel: CHANNEL_PATH, river: RIVER_PATH, bombs: BOMB_SPECS });

    expect(second).toEqual(first);
    expect(after).toBe(before);
  });

  it('imports nothing, so it stays loadable without Phaser', () => {
    const source = readFileSync(
      join(process.cwd(), 'src', 'games', 'volcano', 'scenes', 'motion.ts'),
      'utf8',
    );

    expect(source).not.toMatch(/^\s*import\b/m);
  });
});