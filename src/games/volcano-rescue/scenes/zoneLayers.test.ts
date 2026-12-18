import { describe, expect, it } from 'vitest';

import { RESCUE_HEIGHT, RESCUE_WIDTH } from '../designSurface';
import { ZONES, type ZoneId } from '../storyState';
import { createZoneLayers } from './zoneLayers';
import {
  TRAVEL_CROSSFADE_MS,
  ZONE_BACKDROP_KEYS,
  ZONE_DECOR,
  ZONE_DEPTH,
  ZONE_PALETTES,
  zoneTravelTarget,
} from './zoneLayerData';

/**
 * The zone phase table and layer view (CK-3, CK-28).
 *
 * The cart ride opens the repair station and the truck drive opens the lava
 * front; the layers are phased inside one scene. The decorative pools are
 * baked at fixed positions, and reduced motion cuts a travel beat instead of
 * cross-fading it.
 */

describe('authored zone travel', () => {
  it('opens the repair station on the cart ride and the lava front on the truck drive', () => {
    expect(zoneTravelTarget('village', 'cart-ride')).toBe('repair-station');
    expect(zoneTravelTarget('repair-station', 'truck-drive')).toBe('lava-front');
  });

  it('rejects a travel beat out of its authored zone', () => {
    expect(zoneTravelTarget('village', 'truck-drive')).toBeUndefined();
    expect(zoneTravelTarget('repair-station', 'cart-ride')).toBeUndefined();
    expect(zoneTravelTarget('lava-front', 'truck-drive')).toBeUndefined();
  });

  it('covers the three zones in travel order', () => {
    expect(Object.keys(ZONE_BACKDROP_KEYS)).toEqual([...ZONES]);
    expect(Object.keys(ZONE_PALETTES)).toEqual([...ZONES]);
    expect(Object.keys(ZONE_DECOR)).toEqual([...ZONES]);
  });
});

describe('the baked zone pools', () => {
  it('keeps every decorative accent inside the design surface', () => {
    for (const zone of ZONES) {
      for (const spec of ZONE_DECOR[zone]) {
        expect(spec.x - spec.width / 2).toBeGreaterThanOrEqual(0);
        expect(spec.x + spec.width / 2).toBeLessThanOrEqual(RESCUE_WIDTH);
        expect(spec.y - spec.height / 2).toBeGreaterThanOrEqual(0);
        expect(spec.y + spec.height / 2).toBeLessThanOrEqual(RESCUE_HEIGHT);
      }
    }
  });

  it('bakes fixed, unique poses with a readable alpha above the backdrop', () => {
    for (const zone of ZONES) {
      const specs = ZONE_DECOR[zone];
      expect(specs.length).toBeGreaterThanOrEqual(2);
      const poses = new Set(specs.map((spec) => `${spec.x},${spec.y}`));
      expect(poses.size).toBe(specs.length);
      for (const spec of specs) {
        expect(spec.alpha).toBeGreaterThan(0);
        expect(spec.alpha).toBeLessThanOrEqual(1);
        expect(Number.isInteger(spec.color)).toBe(true);
      }
    }
    expect(ZONE_DEPTH.decor).toBeGreaterThan(ZONE_DEPTH.backdrop);
  });

  it('keeps the three zone palettes distinct', () => {
    expect(new Set(ZONES.map((zone) => ZONE_PALETTES[zone].tint)).size).toBe(3);
    expect(new Set(ZONES.map((zone) => ZONE_PALETTES[zone].accent)).size).toBe(3);
  });

  it('pins an authored cross-fade length', () => {
    expect(TRAVEL_CROSSFADE_MS).toBeGreaterThan(200);
    expect(TRAVEL_CROSSFADE_MS).toBeLessThan(1000);
  });
});

/** A fake fading object: only the members the view mutates. */
const createFakeObject = () => {
  const object = {
    alpha: 1,
    visible: true,
    setDepth: () => object,
    setVisible: (value: boolean) => {
      object.visible = value;
      return object;
    },
    setAlpha: (value: number) => {
      object.alpha = value;
      return object;
    },
    destroy: () => undefined,
  };
  return object;
};

/** A scene slice with the factories and tween manager the view calls. */
const createFakeScene = () => {
  const tweens: Record<string, unknown>[] = [];
  const scene = {
    add: {
      ellipse: () => createFakeObject(),
      rectangle: () => createFakeObject(),
    },
    tweens: {
      add: (config: Record<string, unknown>) => {
        tweens.push(config);
        return config;
      },
      killTweensOf: () => undefined,
    },
  };
  return { scene: scene as unknown as Phaser.Scene, tweens };
};

const backdrops = (): Record<ZoneId, Phaser.GameObjects.Image> =>
  Object.fromEntries(ZONES.map((zone) => [zone, createFakeObject()])) as unknown as Record<
    ZoneId,
    Phaser.GameObjects.Image
  >;

describe('the zone layer view', () => {
  it('shows only the opening zone at mount', () => {
    const fake = createFakeScene();
    const images = backdrops();
    createZoneLayers({ scene: fake.scene, backdrops: images, reducedMotion: true });

    expect(images.village.visible).toBe(true);
    expect(images['repair-station'].visible).toBe(false);
    expect(images['lava-front'].visible).toBe(false);
  });

  it('cuts to the next zone under reduced motion', () => {
    const fake = createFakeScene();
    const layers = createZoneLayers({ scene: fake.scene, backdrops: backdrops(), reducedMotion: true });
    let completed: boolean | undefined;

    expect(layers.travel('cart-ride', (value) => (completed = value))).toBe(true);
    expect(completed).toBe(true);
    expect(layers.current()).toBe('repair-station');
    expect(fake.tweens).toHaveLength(0);
  });

  it('flips the layer only when the cross-fade completes', () => {
    const fake = createFakeScene();
    const layers = createZoneLayers({ scene: fake.scene, backdrops: backdrops(), reducedMotion: false });
    let completed: boolean | undefined;

    expect(layers.travel('cart-ride', (value) => (completed = value))).toBe(true);
    expect(layers.current()).toBe('village');
    const clock = fake.tweens.find((config) => config['progress'] === 1);
    if (clock === undefined) throw new Error('the cross-fade clock tween must exist');
    const onComplete = clock['onComplete'];
    expect(onComplete).toBeTypeOf('function');
    (onComplete as () => void)();

    expect(completed).toBe(true);
    expect(layers.current()).toBe('repair-station');
  });

  it('rejects a wrong travel beat without moving the layer', () => {
    const fake = createFakeScene();
    const layers = createZoneLayers({ scene: fake.scene, backdrops: backdrops(), reducedMotion: false });
    let completed: boolean | undefined;

    expect(layers.travel('truck-drive', (value) => (completed = value))).toBe(false);
    expect(completed).toBe(false);
    expect(layers.current()).toBe('village');
  });
});