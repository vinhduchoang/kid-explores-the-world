import { describe, expect, it } from 'vitest';

import { artScale } from '../../../platform/contract';
import {
  DETENT_IDS,
  GEOMETRY,
  PUPPET_IDS,
  RAIL_IDS,
  projectScale,
  shadowRect,
  type Placement,
} from '../projection';
import { applyProjectionToSprite, type ShadowSpriteHost } from './projectionShadows';

/**
 * The scene's shadow wiring, proven without Phaser (TC-SHADOW-21, CK-14).
 *
 * `projection.test.ts` pins the pure rectangle; this suite pins the step that
 * feeds it to a sprite, so a regression that still repositions but stops
 * resizing fails here. The full puppet × rail × detent grid contains every
 * detent × rail placement.
 */

/** Every placement the shadow layer can ever be asked to draw. */
const ALL_PLACEMENTS: Placement[] = PUPPET_IDS.flatMap((puppet) =>
  RAIL_IDS.flatMap((rail) => DETENT_IDS.map((detent) => ({ puppet, rail, detent }))),
);

/** A sprite stand-in that records the two calls the projection makes. */
const recordingSprite = (): {
  sprite: ShadowSpriteHost;
  positions: Array<[number, number]>;
  scales: number[];
} => {
  const positions: Array<[number, number]> = [];
  const scales: number[] = [];

  return {
    sprite: {
      setPosition: (x, y) => positions.push([x, y]),
      setScale: (scale) => scales.push(scale),
    },
    positions,
    scales,
  };
};

describe('applyProjectionToSprite', () => {
  it.each(ALL_PLACEMENTS)(
    'positions the $puppet shadow at the pure shadowRect centre for $rail/$detent',
    (placement) => {
      const { sprite, positions } = recordingSprite();
      const rect = shadowRect(placement);

      applyProjectionToSprite(sprite, placement);

      expect(positions).toEqual([[rect.x + rect.width / 2, rect.y + rect.height / 2]]);
    },
  );

  it.each(ALL_PLACEMENTS)(
    'scales the $puppet shadow through artScale for $rail/$detent',
    (placement) => {
      const { sprite, scales } = recordingSprite();
      const scale = projectScale(GEOMETRY, GEOMETRY.detents[placement.detent]);

      applyProjectionToSprite(sprite, placement);

      expect(scales).toEqual([artScale(scale)]);
    },
  );
});