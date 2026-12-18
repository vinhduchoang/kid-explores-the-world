import { describe, expect, it } from 'vitest';

import { createFakeScene, createFakeWalker, pointer } from '../__fixtures__/movementViewFakes';
import { WALK_GROUND_Y, screenXForPathX } from './movementLayout';
import { createMovementView } from './movementView';

/**
 * The movement view's jump and fall feedback (CK-33, CK-17).
 *
 * The auto-jump is rendered straight from the reducer's arc (the view never
 * gates it). A fall bounces to the last safe spot and always cheers; only the
 * decorative wobble disappears under reduced motion.
 */

const WIDE_GAP_PATH = { ground: [{ from: 0, to: 100 }, { from: 500, to: 600 }] } as const;

describe('the auto-jump rendering', () => {
  it('draws the reducer arc with no jump command', () => {
    const fake = createFakeScene();
    const walker = createFakeWalker();
    const events: string[] = [];
    const view = createMovementView({
      scene: fake.scene,
      walker: walker as unknown as Phaser.GameObjects.Image,
      onEvent: (event) => events.push(event.type),
    });
    view.setEnabled(true);

    fake.zones[1].handlers.get('pointerdown')?.(pointer());
    for (let frame = 0; frame < 120 && !events.includes('autoJump'); frame += 1) {
      view.step(0.05);
    }
    view.step(0.05);

    expect(events).toContain('autoJump');
    expect(walker.y).toBeLessThan(WALK_GROUND_Y);
  });
});

describe('the fall feedback', () => {
  it('cheers and returns to the last safe spot with the wobble tween', () => {
    const fake = createFakeScene();
    const walker = createFakeWalker();
    let cheers = 0;
    const view = createMovementView({
      scene: fake.scene,
      walker: walker as unknown as Phaser.GameObjects.Image,
      path: WIDE_GAP_PATH,
      onFallCheer: () => {
        cheers += 1;
      },
    });
    view.setEnabled(true);

    fake.zones[1].handlers.get('pointerdown')?.(pointer());
    for (let frame = 0; frame < 120; frame += 1) {
      view.step(0.05);
      if (cheers > 0) break;
    }

    expect(cheers).toBe(1);
    expect(walker.x).toBeCloseTo(screenXForPathX(100), 5);
    expect(fake.tweenConfigs.length).toBeGreaterThan(0);
  });

  it('keeps the cheer but skips the wobble under reduced motion', () => {
    const fake = createFakeScene();
    const walker = createFakeWalker();
    let cheers = 0;
    const view = createMovementView({
      scene: fake.scene,
      walker: walker as unknown as Phaser.GameObjects.Image,
      path: WIDE_GAP_PATH,
      reducedMotion: true,
      onFallCheer: () => {
        cheers += 1;
      },
    });
    view.setEnabled(true);

    fake.zones[1].handlers.get('pointerdown')?.(pointer());
    for (let frame = 0; frame < 120; frame += 1) {
      view.step(0.05);
      if (cheers > 0) break;
    }

    expect(cheers).toBe(1);
    expect(fake.tweenConfigs).toHaveLength(0);
  });
});