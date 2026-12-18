import { describe, expect, it } from 'vitest';

import { createFakeScene, createFakeWalker, pointer } from '../__fixtures__/movementViewFakes';
import { screenXForPathX } from './movementLayout';
import { createMovementView } from './movementView';

/**
 * The movement view's input adapter (CK-33).
 *
 * The reducer's physics is pinned in the step-04 suites; these tests prove the
 * view wiring: a held pad advances, a release stops the walk, and a tap-ground
 * walks to its destination with no further input.
 */

describe('the movement view input adapter', () => {
  it('walks while a pad is held and stops on release', () => {
    const fake = createFakeScene();
    const walker = createFakeWalker();
    const view = createMovementView({
      scene: fake.scene,
      walker: walker as unknown as Phaser.GameObjects.Image,
    });
    view.setEnabled(true);

    fake.zones[1].handlers.get('pointerdown')?.(pointer());
    view.step(0.05);
    expect(walker.x).toBeGreaterThan(screenXForPathX(0));

    fake.inputHandlers.get('pointerup')?.(pointer());
    const stoppedAt = walker.x;
    view.step(0.05);
    expect(walker.x).toBe(stoppedAt);
  });

  it('walks to a tapped ground destination without further input', () => {
    const fake = createFakeScene();
    const walker = createFakeWalker();
    const view = createMovementView({
      scene: fake.scene,
      walker: walker as unknown as Phaser.GameObjects.Image,
    });
    view.setEnabled(true);

    fake.zones[2].handlers.get('pointerdown')?.(pointer({ id: 2, worldX: 1100, worldY: 450 }));
    // The tap only sets the destination; the frame loop walks it.
    for (let frame = 0; frame < 200; frame += 1) view.step(0.05);

    expect(view.getState().mode).toBe('idle');
    expect(walker.x).toBeCloseTo(1100, 3);
  });

  it('ignores input until movement is enabled for a beat', () => {
    const fake = createFakeScene();
    const walker = createFakeWalker();
    const view = createMovementView({
      scene: fake.scene,
      walker: walker as unknown as Phaser.GameObjects.Image,
    });

    // The zones start non-interactive, so a stray touch cannot walk the child.
    expect(fake.zones.every((zone) => zone.interactive === false)).toBe(true);
    fake.zones[1].handlers.get('pointerdown')?.(pointer());
    view.step(0.05);
    expect(walker.x).toBe(screenXForPathX(0));
  });
});