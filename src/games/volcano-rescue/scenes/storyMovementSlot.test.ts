import { describe, expect, it, vi } from 'vitest';

import type { GameHost } from '../../../platform/contract';
import { createFakeScene, createFakeWalker, pointer } from '../__fixtures__/movementViewFakes';
import { afterChapterOne, run } from '../__fixtures__/storyFixtures';
import { createStoryState } from '../storyMachine';
import { createMovementSlot } from './storyMovement';
import { createKitCore, createKitLayers, type KitViews } from './storyKitState';
import type { RescueKitOptions } from './rescueKitTypes';

/**
 * The movement slot's fact folding (BR-RESCUE-16): the reducer's walk facts
 * become machine commits through the real kit.
 *
 * The machine, the movement view, and the ports are real; the scene slice,
 * the host, the zones, and the art are the repo's movement fakes plus a host
 * double (the ports-suite pattern). What is pinned: reaching the far bank
 * commits the animal crossing exactly once, and walking past each trail spot
 * collects that part with one save per collection.
 */

/** A wiring with the real kit core, a fake scene, and a fake walker sprite. */
const createWiring = () => {
  const fake = createFakeScene();
  const walker = Object.assign(createFakeWalker(), { setVisible: vi.fn() });
  const pip = { setVisible: vi.fn() };
  const storage = {
    get: vi.fn(async () => undefined),
    set: vi.fn(async () => undefined),
    remove: vi.fn(async () => undefined),
    keys: vi.fn(async () => []),
  };
  const host = {
    storage,
    guide: { say: vi.fn(async () => undefined), word: vi.fn(async () => true) },
    progress: { awardStar: vi.fn() },
  } as unknown as GameHost;
  const zones = { setZone: vi.fn() };
  const art = { byTarget: {}, syncStory: vi.fn(), walker, pip };
  const options = {
    scene: fake.scene,
    host,
    art,
    zones,
    isCancelled: () => false,
    reducedMotion: false,
  } as unknown as RescueKitOptions;
  const core = createKitCore(options);
  const layers = createKitLayers(core, () => undefined);
  const movement = createMovementSlot(core, layers);
  core.views = {
    belt: { sync: vi.fn() },
    bench: { sync: vi.fn() },
    bigFix: { sync: vi.fn() },
    movement,
  } as unknown as KitViews;

  return { core, layers, movement, storage, fake };
};

describe('the movement slot folds', () => {
  it('the reached far bank into exactly one crossing commit', async () => {
    const { core, movement, storage, fake } = createWiring();
    core.story = run(createStoryState(), [
      { type: 'ongTamTalked' },
      { type: 'mountainTapped' },
      { type: 'lavaSeen' },
    ]).state;
    movement.syncFor(core.story);

    // Tap the far right of the walk band: the full path, ledge jump included.
    fake.zones[2].handlers.get('pointerdown')?.(pointer({ id: 2, worldX: 1160, worldY: 450 }));
    for (let frame = 0; frame < 400; frame += 1) movement.step(0.05);

    await vi.waitFor(() => expect(core.story.beat).toBe('ch1-rescue'));
    expect(core.story.chaptersDone).toEqual([1]);
    expect(storage.set).toHaveBeenCalledTimes(1);
  });

  it('each passed trail spot into its one-save part collection', async () => {
    const { core, movement, storage, fake } = createWiring();
    core.story = afterChapterOne();
    movement.syncFor(core.story);

    fake.zones[2].handlers.get('pointerdown')?.(
      pointer({ id: 3, worldX: 1160, worldY: 450 }),
    );
    for (let frame = 0; frame < 400; frame += 1) movement.step(0.05);

    await vi.waitFor(() => expect(core.story.parts).toEqual(['wheels', 'hose', 'tank']));
    expect(core.story.beat).toBe('ch2-wrench');
    expect(storage.set).toHaveBeenCalledTimes(3);
  });
});