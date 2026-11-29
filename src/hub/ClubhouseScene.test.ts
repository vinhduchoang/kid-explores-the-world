import { describe, expect, it, vi } from 'vitest';

/**
 * Scene teardown must not depend on Phaser still owning the display list.
 *
 * Phaser's DisplayList registers its SHUTDOWN/DESTROY listeners while the
 * scene boots, before `ClubhouseScene.create` registers its own cleanup. The
 * display list therefore destroys every station (nulling `station.scene` and
 * its input plugin) before this scene's teardown listener runs. Calling
 * `disableInteractive()` on such a station throws
 * `Cannot read properties of undefined (reading 'sys')` - the game-launch
 * regression this file pins. Phaser itself cannot boot under jsdom (its canvas
 * probe needs a real 2D context), so the module is mocked down to the base
 * class the scene extends.
 */
vi.mock('phaser', () => ({
  default: {
    Scene: class {
      config: unknown;

      constructor(config: unknown) {
        this.config = config;
      }
    },
  },
}));

import { ClubhouseScene } from './ClubhouseScene';

/** The subset of a Phaser station that the teardown touches. */
type StationDouble = {
  /** `undefined` once Phaser's display list has destroyed the object. */
  scene: { input?: unknown } | undefined;
  removeAllListeners: ReturnType<typeof vi.fn>;
  disableInteractive: ReturnType<typeof vi.fn>;
};

/** The subset of the real scene that the teardown reads and writes. */
type TeardownScene = {
  stations: StationDouble[];
  pups: unknown[];
  tweens: { killAll: ReturnType<typeof vi.fn> };
  time: { removeAllEvents: ReturnType<typeof vi.fn> };
  handleShutdown: () => void;
};

/** Builds the real scene over the mocked base class and its Phaser plugins. */
const createScene = (): TeardownScene => {
  const scene = new ClubhouseScene({
    enabledGames: [],
    onStationTap: vi.fn(),
  }) as unknown as TeardownScene;
  scene.stations = [];
  scene.pups = [];
  scene.tweens = { killAll: vi.fn() };
  scene.time = { removeAllEvents: vi.fn() };
  return scene;
};

/** A station exactly as Phaser leaves it after destroying the display list. */
const destroyedStation = (): StationDouble => ({
  scene: undefined,
  removeAllListeners: vi.fn(),
  disableInteractive: vi.fn(() => {
    throw new TypeError("Cannot read properties of undefined (reading 'sys')");
  }),
});

describe('ClubhouseScene teardown', () => {
  it('does not throw when the display list already destroyed the stations', () => {
    const scene = createScene();
    const station = destroyedStation();
    scene.stations = [station];

    expect(() => scene.handleShutdown()).not.toThrow();
    expect(station.removeAllListeners).toHaveBeenCalledTimes(1);
    expect(station.disableInteractive).not.toHaveBeenCalled();
  });

  it('does not throw when the scene remains but its input plugin is gone', () => {
    const scene = createScene();
    const station: StationDouble = {
      scene: {},
      removeAllListeners: vi.fn(),
      disableInteractive: vi.fn(() => {
        throw new TypeError("Cannot read properties of undefined (reading 'sys')");
      }),
    };
    scene.stations = [station];

    expect(() => scene.handleShutdown()).not.toThrow();
    expect(station.disableInteractive).not.toHaveBeenCalled();
  });

  it('disables a live station once and drops every reference idempotently', () => {
    const scene = createScene();
    const station: StationDouble = {
      scene: { input: {} },
      removeAllListeners: vi.fn(),
      disableInteractive: vi.fn(),
    };
    scene.stations = [station];
    scene.pups = [{}];

    scene.handleShutdown();
    scene.handleShutdown();

    expect(station.removeAllListeners).toHaveBeenCalledTimes(1);
    expect(station.disableInteractive).toHaveBeenCalledTimes(1);
    expect(scene.stations).toEqual([]);
    expect(scene.pups).toEqual([]);
    expect(scene.tweens.killAll).toHaveBeenCalledTimes(1);
    expect(scene.time.removeAllEvents).toHaveBeenCalledTimes(1);
  });
});