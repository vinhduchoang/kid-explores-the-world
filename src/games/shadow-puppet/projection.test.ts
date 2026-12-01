import { describe, expect, it } from 'vitest';

import {
  DETENT_IDS,
  GEOMETRY,
  PUPPET_DESIGN_SIZE,
  PUPPET_IDS,
  RAIL_IDS,
  detentFor,
  projectScale,
  projectShadowY,
  shadowRect,
  type DetentId,
  type Placement,
  type PuppetId,
} from './projection';

/**
 * The brief's detent table. The expected scales are the brief's values, but
 * every case derives its scale through `projectScale`, so the test asserts the
 * formula rather than a second constants table.
 */
const DETENT_CASES: ReadonlyArray<{ detent: DetentId; x: number; scale: number }> = [
  { detent: 'near-lamp', x: 360, scale: 3.25 },
  { detent: 'middle', x: 460, scale: 2.0 },
  { detent: 'near-screen', x: 600, scale: 1.3 },
];

/** The brief's rail heights, top to bottom. */
const RAIL_CASES = [
  { rail: 'top', y: 320 },
  { rail: 'middle', y: 360 },
  { rail: 'bottom', y: 400 },
] as const;

/** Every puppet/rail/detent combination the shadow layer can ever be asked to draw. */
const ALL_PLACEMENTS: Placement[] = PUPPET_IDS.flatMap((puppet) =>
  RAIL_IDS.flatMap((rail) => DETENT_IDS.map((detent) => ({ puppet, rail, detent }))),
);

/** The scale a detent produces, derived through the real formula. */
const scaleOf = (detent: DetentId): number => projectScale(GEOMETRY, GEOMETRY.detents[detent]);

/** A shadow's horizontal centre in design pixels. */
const centreOf = (puppet: PuppetId): number => {
  const rect = shadowRect({ puppet, rail: 'middle', detent: 'near-screen' });
  return rect.x + rect.width / 2;
};

const paperCentre = (): number =>
  (GEOMETRY.screen.bounds.left + GEOMETRY.screen.bounds.right) / 2;

describe('pinned projection geometry', () => {
  it('pins the lamp, screen plane, detents, and rails from the brief', () => {
    expect(GEOMETRY.lamp).toEqual({ x: 200, y: 360 });
    expect(GEOMETRY.screen.x).toBe(720);
    expect(GEOMETRY.detents).toEqual({ 'near-lamp': 360, middle: 460, 'near-screen': 600 });
    expect(GEOMETRY.rails).toEqual({ top: 320, middle: 360, bottom: 400 });
  });

  it('declares every detent, rail, and puppet exactly once', () => {
    expect([...DETENT_IDS].toSorted()).toEqual(Object.keys(GEOMETRY.detents).toSorted());
    expect([...RAIL_IDS].toSorted()).toEqual(Object.keys(GEOMETRY.rails).toSorted());
    expect([...PUPPET_IDS].toSorted()).toEqual(Object.keys(GEOMETRY.laneOffsets).toSorted());
    expect(new Set(DETENT_IDS).size).toBe(DETENT_IDS.length);
    expect(new Set(RAIL_IDS).size).toBe(RAIL_IDS.length);
    expect(new Set(PUPPET_IDS).size).toBe(PUPPET_IDS.length);
  });

  it('orders the lanes moon left, bird centre, rabbit right', () => {
    expect(GEOMETRY.laneOffsets.moon).toBeLessThan(GEOMETRY.laneOffsets.bird);
    expect(GEOMETRY.laneOffsets.bird).toBeLessThan(GEOMETRY.laneOffsets.rabbit);
    expect(GEOMETRY.laneOffsets.bird).toBe(0);
  });
});

describe('detent projection', () => {
  it.each(DETENT_CASES)(
    'projects scale $scale from detent $detent at x=$x',
    ({ detent, x, scale }) => {
      expect(GEOMETRY.detents[detent]).toBe(x);
      expect(projectScale(GEOMETRY, x)).toBeCloseTo(scale);
    },
  );

  it('is strictly bigger nearer the lamp', () => {
    const scales = DETENT_CASES.map(({ x }) => projectScale(GEOMETRY, x));

    expect(scales[0]).toBeGreaterThan(scales[1]);
    expect(scales[1]).toBeGreaterThan(scales[2]);
  });

  it('grows at every depth step along the rail, not only at the detents', () => {
    for (let x = GEOMETRY.detents['near-screen'] - 1; x >= GEOMETRY.detents['near-lamp']; x -= 1) {
      expect(projectScale(GEOMETRY, x)).toBeGreaterThan(projectScale(GEOMETRY, x + 1));
    }
  });
});

describe('screen-Y projection', () => {
  it.each(
    RAIL_CASES.flatMap(({ rail, y }) =>
      DETENT_CASES.map(({ detent, scale }) => ({ rail, detent, puppetY: y, scale })),
    ),
  )('maps the $rail rail at $detent through the lamp-to-puppet line', ({ puppetY, scale }) => {
    const expected = GEOMETRY.lamp.y + (puppetY - GEOMETRY.lamp.y) * scale;

    expect(projectShadowY(GEOMETRY.lamp.y, puppetY, scale)).toBeCloseTo(expected);
  });

  it('pins the brief examples: top rail 230 at 3.25 and bottom rail 412 at 1.3', () => {
    expect(projectShadowY(GEOMETRY.lamp.y, GEOMETRY.rails.top, 3.25)).toBeCloseTo(230);
    expect(projectShadowY(GEOMETRY.lamp.y, GEOMETRY.rails.middle, 3.25)).toBeCloseTo(360);
    expect(projectShadowY(GEOMETRY.lamp.y, GEOMETRY.rails.bottom, 1.3)).toBeCloseTo(412);
  });
});

describe('shadow rectangle', () => {
  const { bounds } = GEOMETRY.screen;

  it.each(ALL_PLACEMENTS)(
    'keeps the $puppet shadow inside the paper at $rail/$detent',
    (placement) => {
      const rect = shadowRect(placement);

      expect(rect.x).toBeGreaterThanOrEqual(bounds.left);
      expect(rect.y).toBeGreaterThanOrEqual(bounds.top);
      expect(rect.x + rect.width).toBeLessThanOrEqual(bounds.right);
      expect(rect.y + rect.height).toBeLessThanOrEqual(bounds.bottom);
    },
  );

  it('sizes a shadow as the puppet silhouette times the projection factor', () => {
    const rect = shadowRect({ puppet: 'bird', rail: 'middle', detent: 'middle' });

    expect(rect.width).toBeCloseTo(PUPPET_DESIGN_SIZE * scaleOf('middle'));
    expect(rect.height).toBe(rect.width);
  });

  it('clamps an oversized near-lamp shadow against the paper edges', () => {
    const rect = shadowRect({ puppet: 'moon', rail: 'top', detent: 'near-lamp' });

    expect(PUPPET_DESIGN_SIZE * scaleOf('near-lamp')).toBeCloseTo(455);
    expect(rect.x).toBe(bounds.left);
    expect(rect.y).toBe(bounds.top);
  });

  it('shows a strictly different size at every detent', () => {
    const widths = DETENT_CASES.map(
      ({ detent }) => shadowRect({ puppet: 'rabbit', rail: 'bottom', detent }).width,
    );

    expect(widths[0]).toBeGreaterThan(widths[1]);
    expect(widths[1]).toBeGreaterThan(widths[2]);
  });

  it('projects the moon left, the bird centre, and the rabbit right', () => {
    expect(centreOf('moon')).toBeLessThan(centreOf('bird'));
    expect(centreOf('bird')).toBeLessThan(centreOf('rabbit'));
    expect(centreOf('bird')).toBeCloseTo(paperCentre());
  });

  it('nudges each lane by its recorded offset when the shadow fits', () => {
    expect(centreOf('moon')).toBeCloseTo(paperCentre() + GEOMETRY.laneOffsets.moon);
    expect(centreOf('rabbit')).toBeCloseTo(paperCentre() + GEOMETRY.laneOffsets.rabbit);
  });
});

describe('detent snapping', () => {
  it.each(DETENT_CASES)('keeps detent $detent on its own x position', ({ detent, x }) => {
    expect(detentFor(x)).toBe(detent);
  });

  it.each<[number, DetentId]>([
    [300, 'near-lamp'],
    [410, 'near-lamp'],
    [411, 'middle'],
    [530, 'middle'],
    [531, 'near-screen'],
    [999, 'near-screen'],
  ])('snaps x=%s to the nearest detent %s', (x, detent) => {
    expect(detentFor(x)).toBe(detent);
  });
});

describe('lamp-plane guard', () => {
  it('falls back to the strongest authored scale instead of dividing by zero', () => {
    const fallback = projectScale(GEOMETRY, GEOMETRY.lamp.x);

    expect(Number.isFinite(fallback)).toBe(true);
    expect(fallback).toBeCloseTo(scaleOf('near-lamp'));
  });

  it('applies the same fallback behind the lamp instead of a negative scale', () => {
    const behindLamp = projectScale(GEOMETRY, GEOMETRY.lamp.x - 80);

    expect(behindLamp).toBeCloseTo(scaleOf('near-lamp'));
    expect(behindLamp).toBeGreaterThan(0);
  });
});