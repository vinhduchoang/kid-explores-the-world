import type Phaser from 'phaser';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { BigFixOptions, BigFixState } from './bigFix';
import type { BigFixHudOptions } from './bigFixHud';
import { SPRAY_IMPACT } from './bigFixVisuals';

/**
 * The Big Fix mount's anchor and zone gate (BR-RESCUE-15).
 *
 * The reticle, jet, and steam must anchor at the lava's safe-line edge rather
 * than the wide aim band's centre, and the invisible aim/spray/pump zones must
 * not fire HUD feedback while another zone is on stage (the old live-anywhere
 * handlers could pulse a reticle over the village or the workshop).
 */

const { hud, createBigFixHud } = vi.hoisted(() => {
  const hudStub = {
    setVisible: vi.fn(),
    showTank: vi.fn(),
    showHandle: vi.fn(),
    flashRefill: vi.fn(),
    aim: vi.fn(),
    setSpraying: vi.fn(),
    playSteam: vi.fn(),
    dispose: vi.fn(),
  };
  return {
    hud: hudStub,
    createBigFixHud: vi.fn((_options: BigFixHudOptions) => hudStub),
  };
});

vi.mock('./bigFixHud', () => ({ createBigFixHud }));

import { createBigFix } from './bigFix';

/** The one input event surface a Big Fix target zone owns. */
type FakeZone = {
  handlers: Map<string, (pointer?: unknown) => void>;
  setInteractive(): FakeZone;
  on(event: string, handler: (pointer?: unknown) => void): FakeZone;
  destroy(): void;
};

const createFakeZone = (): FakeZone => {
  const handlers = new Map<string, (pointer?: unknown) => void>();
  const zone: FakeZone = {
    handlers,
    setInteractive: () => zone,
    on: (event, handler) => {
      handlers.set(event, handler);
      return zone;
    },
    destroy: () => undefined,
  };
  return zone;
};

/** A scene double that records each created target zone in creation order. */
const createFakeScene = (): { scene: Phaser.Scene; zones: FakeZone[] } => {
  const zones: FakeZone[] = [];
  const scene = {
    add: {
      zone: () => {
        const zone = createFakeZone();
        zones.push(zone);
        return zone;
      },
    },
    input: { on: vi.fn(), off: vi.fn() },
    time: { now: 0 },
    tweens: { killTweensOf: vi.fn(), add: vi.fn() },
  } as unknown as Phaser.Scene;
  return { scene, zones };
};

/** Builds the mount options; the art-owned objects are simple doubles. */
const createOptions = (
  scene: Phaser.Scene,
  zoneVisible: () => boolean,
): BigFixOptions =>
  ({
    scene,
    getState: (): BigFixState => ({ tankFull: true, roundsDone: 0, pumpTaps: 0 }),
    lavaRiver: { setX: vi.fn(), setTint: vi.fn(), setVisible: vi.fn() },
    barrier: { setVisible: vi.fn() },
    onAim: vi.fn(),
    onSprayComplete: vi.fn(),
    onPumpTap: vi.fn(),
    reducedMotion: true,
    zoneVisible,
  }) as unknown as BigFixOptions;

beforeEach(() => {
  vi.clearAllMocks();
});

describe('the Big Fix spray anchor', () => {
  it('anchors the HUD at the lava safe-line edge', () => {
    const { scene } = createFakeScene();
    createBigFix(createOptions(scene, () => true));

    expect(createBigFixHud).toHaveBeenCalledTimes(1);
    const options = createBigFixHud.mock.calls[0]?.[0];
    expect(options?.front).toEqual(SPRAY_IMPACT);
  });
});

describe('the Big Fix zone gate', () => {
  it('ignores aim, spray, and pump input while another zone is on stage', () => {
    const { scene, zones } = createFakeScene();
    const options = createOptions(scene, () => false);
    createBigFix(options);

    zones[0].handlers.get('pointerdown')?.();
    zones[1].handlers.get('pointerdown')?.();
    zones[2].handlers.get('pointerdown')?.();

    expect(options.onAim).not.toHaveBeenCalled();
    expect(options.onPumpTap).not.toHaveBeenCalled();
    expect(hud.aim).not.toHaveBeenCalled();
    expect(hud.setSpraying).not.toHaveBeenCalled();
  });

  it('aims when the lava front is on stage', () => {
    const { scene, zones } = createFakeScene();
    const options = createOptions(scene, () => true);
    createBigFix(options);

    zones[0].handlers.get('pointerdown')?.();

    expect(options.onAim).toHaveBeenCalledTimes(1);
    expect(hud.aim).toHaveBeenCalledTimes(1);
  });
});