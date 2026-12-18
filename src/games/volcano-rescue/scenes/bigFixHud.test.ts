import type Phaser from 'phaser';
import { describe, expect, it, vi } from 'vitest';

import { createBigFixHud } from './bigFixHud';

/**
 * The Big Fix HUD's stage visibility (BR-RESCUE-15).
 *
 * The jet is transient: it belongs to a held spray only. The old setVisible
 * forced it visible with the standing HUD, which is the pre-spray blue bar in
 * the lava-front screenshots. The reticle stays as the pinned-edge aim chrome.
 */

/** The minimum rectangle/ellipse surface the HUD mutates. */
type FakeObject = {
  visible: boolean;
  alpha: number;
  y: number;
  setVisible(visible: boolean): FakeObject;
  setDepth(): FakeObject;
  setOrigin(): FakeObject;
  setDisplaySize(): FakeObject;
  setY(y: number): FakeObject;
  setScale(): FakeObject;
  setPosition(): FakeObject;
  setAlpha(alpha: number): FakeObject;
  destroy(): void;
};

const createFakeObject = (): FakeObject => {
  const object: FakeObject = {
    visible: false,
    alpha: 1,
    y: 0,
    setVisible(visible) {
      object.visible = visible;
      return object;
    },
    setDepth: () => object,
    setOrigin: () => object,
    setDisplaySize: () => object,
    setY(y) {
      object.y = y;
      return object;
    },
    setScale: () => object,
    setPosition: () => object,
    setAlpha(alpha) {
      object.alpha = alpha;
      return object;
    },
    destroy: () => undefined,
  };
  return object;
};

/** A scene double that records the images, rectangles, and ellipses the HUD creates. */
const createFakeScene = (): {
  scene: Phaser.Scene;
  images: FakeObject[];
  rectangles: FakeObject[];
  ellipses: FakeObject[];
  killTweensOf: ReturnType<typeof vi.fn>;
} => {
  const images: FakeObject[] = [];
  const rectangles: FakeObject[] = [];
  const ellipses: FakeObject[] = [];
  const killTweensOf = vi.fn();
  const scene = {
    add: {
      image: () => {
        const object = createFakeObject();
        images.push(object);
        return object;
      },
      rectangle: () => {
        const object = createFakeObject();
        rectangles.push(object);
        return object;
      },
      ellipse: () => {
        const object = createFakeObject();
        ellipses.push(object);
        return object;
      },
    },
    tweens: { killTweensOf, add: vi.fn() },
  } as unknown as Phaser.Scene;
  return { scene, images, rectangles, ellipses, killTweensOf };
};

/** The HUD creation order: gauge frame, gauge back/fill, pump, reticle, spray, then steam. */
const hudObjects = (images: FakeObject[], rectangles: FakeObject[]) => {
  const [gaugeFrame, handle, reticle, jet] = images;
  const [gaugeBack, gaugeFill] = rectangles;
  return { gaugeFrame, gaugeBack, gaugeFill, handle, reticle, jet };
};

describe('the Big Fix HUD stage visibility', () => {
  it('shows the standing gauge, pump, and reticle but never the spray on stage entry', () => {
    const { scene, images, rectangles } = createFakeScene();
    const hud = createBigFixHud({
      scene,
      front: { x: 800, y: 430 },
      pump: { x: 1188, y: 504 },
      reducedMotion: true,
    });
    const { gaugeFrame, gaugeBack, gaugeFill, handle, reticle, jet } = hudObjects(
      images,
      rectangles,
    );

    hud.setVisible(true);

    expect(gaugeFrame.visible).toBe(true);
    expect(gaugeBack.visible).toBe(true);
    expect(gaugeFill.visible).toBe(true);
    expect(handle.visible).toBe(true);
    expect(reticle.visible).toBe(true);
    expect(jet.visible).toBe(false);
  });

  it('shows the spray only while spraying', () => {
    const { scene, images, rectangles } = createFakeScene();
    const hud = createBigFixHud({
      scene,
      front: { x: 800, y: 430 },
      pump: { x: 1188, y: 504 },
      reducedMotion: true,
    });
    const { jet } = hudObjects(images, rectangles);

    hud.setVisible(true);
    expect(jet.visible).toBe(false);

    hud.setSpraying(true);
    expect(jet.visible).toBe(true);

    hud.setSpraying(false);
    expect(jet.visible).toBe(false);
  });

  it('hides the whole HUD, including the reticle, spray, and steam, off stage', () => {
    const { scene, images, rectangles, ellipses, killTweensOf } = createFakeScene();
    const hud = createBigFixHud({
      scene,
      front: { x: 800, y: 430 },
      pump: { x: 1188, y: 504 },
      reducedMotion: true,
    });
    const { gaugeFrame, gaugeBack, gaugeFill, handle, reticle, jet } = hudObjects(
      images,
      rectangles,
    );

    hud.setVisible(true);
    hud.setSpraying(true);
    hud.setVisible(false);

    expect(gaugeFrame.visible).toBe(false);
    expect(gaugeBack.visible).toBe(false);
    expect(gaugeFill.visible).toBe(false);
    expect(handle.visible).toBe(false);
    expect(reticle.visible).toBe(false);
    expect(jet.visible).toBe(false);
    expect(ellipses.every((puff) => puff.visible)).toBe(false);
    expect(killTweensOf).toHaveBeenCalledWith(reticle);
  });
});