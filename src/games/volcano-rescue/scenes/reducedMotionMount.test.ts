import { afterEach, describe, expect, it, vi } from 'vitest';

// The boot scene's collaborators are all structural doubles here: the point
// under test is the scene's own read-once wiring, so the story UI, the story
// loop, the audio owner, and the texture loader are replaced with no-op
// doubles. Phaser itself shrinks to the shutdown constants the scene reads.
vi.mock('phaser', () => ({
  default: {
    Scene: vi.fn(),
    Scenes: { Events: { SHUTDOWN: 'shutdown', DESTROY: 'destroy' } },
  },
}));

/** The probe spy the contract mock returns; the scene reads it per mount. */
const readReducedMotionMock = vi.hoisted(() => vi.fn<() => boolean>(() => false));

vi.mock('../../../platform/contract', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../platform/contract')>();
  return { ...actual, readReducedMotion: readReducedMotionMock };
});

/** The story-UI double, capturing the options the scene threads through. */
const createStoryUiMock = vi.hoisted(() =>
  vi.fn((_options: { reducedMotion: boolean }) => ({
    kit: { stepMovement: () => undefined },
    zones: {},
    celebration: {},
    companion: {},
    recap: {},
    offSync: () => undefined,
  })),
);
vi.mock('./storyUi', () => ({ createStoryUi: createStoryUiMock }));
vi.mock('./storyLoop', () => ({
  startStoryLoop: vi.fn(() => ({ resumeFromRecap: () => undefined })),
}));
vi.mock('./zoneMusic', () => ({ stopZoneMotif: vi.fn() }));
vi.mock('./textures', () => ({ loadRescueTextures: vi.fn() }));

import type { GameHost } from '../../../platform/contract';
import { RescueScene } from './RescueScene';

/**
 * The reduced-motion wiring (CK-17): the OS preference is read once per mount
 * and the read value is the one every decorative layer receives.
 */

/** A host double with just the members the boot path touches. */
const createHost = (): GameHost => ({ fail: vi.fn() }) as unknown as GameHost;

/** Boots one scene with the bare surface the camera and events need. */
const mountScene = () => {
  const scene = new RescueScene({ host: createHost(), live: { current: null } });
  Object.assign(scene, {
    cameras: { main: { setZoom: vi.fn(), centerOn: vi.fn() } },
    events: { once: vi.fn() },
  });
  scene.preload();
  scene.create();
  return scene;
};

afterEach(() => {
  vi.clearAllMocks();
});

describe('the reduced-motion probe on a mount', () => {
  it('is read exactly once, never in the frame loop', () => {
    const scene = mountScene();

    expect(readReducedMotionMock).toHaveBeenCalledTimes(1);

    // Frames run after the mount; the preference is read once, not per tick.
    scene.update(0, 16.7);
    scene.update(0, 16.7);
    expect(readReducedMotionMock).toHaveBeenCalledTimes(1);
  });

  it('threads the probed value into the story UI for the decorative layers', () => {
    readReducedMotionMock.mockReturnValueOnce(true);

    mountScene();

    const options = createStoryUiMock.mock.calls[0][0];
    expect(createStoryUiMock).toHaveBeenCalledTimes(1);
    expect(options.reducedMotion).toBe(true);
  });
});