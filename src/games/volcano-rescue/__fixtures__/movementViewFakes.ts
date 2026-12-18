/**
 * Structural fake scene and walker for the movement-view input suites.
 *
 * The view talks to a small slice of Phaser: zone and rectangle factories,
 * scene-level pointer events, and the tween manager. These fakes implement
 * exactly that slice, so the input adapter runs with no canvas. Test-only:
 * runtime code never imports this file.
 */

import type Phaser from 'phaser';

type FakeHandler = (pointer: Phaser.Input.Pointer) => void;

export type FakeZone = {
  handlers: Map<string, FakeHandler>;
  interactive: boolean;
  setDepth(): FakeZone;
  setInteractive(): FakeZone;
  disableInteractive(): FakeZone;
  on(event: string, handler: FakeHandler): FakeZone;
  destroy(): void;
};

type FakeRect = { setDepth(): FakeRect; destroy(): void };

/** A painted button stand-in; the view only sets depth and destroys it. */
const createRect = (): FakeRect => {
  const rect: FakeRect = { setDepth: () => rect, destroy: () => undefined };
  return rect;
};

/** A scene slice with exactly the members the movement view calls. */
export const createFakeScene = () => {
  const zones: FakeZone[] = [];
  const inputHandlers = new Map<string, FakeHandler>();
  const tweenConfigs: Record<string, unknown>[] = [];

  const createZone = (): FakeZone => {
    const zone: FakeZone = {
      handlers: new Map(),
      interactive: false,
      setDepth: () => zone,
      setInteractive: () => {
        zone.interactive = true;
        return zone;
      },
      disableInteractive: () => {
        zone.interactive = false;
        return zone;
      },
      on: (event, handler) => {
        zone.handlers.set(event, handler);
        return zone;
      },
      destroy: () => undefined,
    };
    zones.push(zone);
    return zone;
  };
  const scene = {
    add: { zone: createZone, rectangle: createRect },
    input: {
      on: (event: string, handler: FakeHandler) => inputHandlers.set(event, handler),
      off: (event: string, handler: FakeHandler) => {
        if (inputHandlers.get(event) === handler) inputHandlers.delete(event);
      },
    },
    tweens: {
      add: (config: Record<string, unknown>) => {
        tweenConfigs.push(config);
        return config;
      },
      killTweensOf: () => undefined,
    },
  };
  return { scene: scene as unknown as Phaser.Scene, zones, inputHandlers, tweenConfigs };
};

/** A walker stand-in: the only sprite fields the view mutates. */
export const createFakeWalker = () => {
  const walker = {
    x: 0,
    y: 0,
    flipX: false,
    angle: 0,
    setPosition(x: number, y: number) {
      walker.x = x;
      walker.y = y;
    },
    setFlipX(value: boolean) {
      walker.flipX = value;
    },
    setAngle(value: number) {
      walker.angle = value;
    },
  };
  return walker;
};

/** A pointer stand-in with the fields the input handlers read. */
export const pointer = (values: Partial<Phaser.Input.Pointer> = {}): Phaser.Input.Pointer =>
  ({ id: 1, worldX: 0, worldY: 0, ...values }) as Phaser.Input.Pointer;