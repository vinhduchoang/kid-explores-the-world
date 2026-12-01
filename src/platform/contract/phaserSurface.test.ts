import { describe, expect, it } from 'vitest';

import {
  SURFACE_RENDER_SCALE,
  applySurfaceCamera,
  artScale,
  createSurfacePolicy,
  frameHitRect,
  renderSurfaceSize,
  surfaceShakeIntensity,
} from './phaserSurface';

describe('surface render scale', () => {
  it('renders the backing store at twice the design surface', () => {
    expect(SURFACE_RENDER_SCALE).toBe(2);
    expect(renderSurfaceSize(1280, 720)).toEqual({ width: 2560, height: 1440 });
  });

  it('converts design scale and shake to render values', () => {
    expect(artScale(1)).toBe(0.5);
    expect(artScale(0.35)).toBe(0.175);
    expect(surfaceShakeIntensity(0.012)).toBe(0.006);
  });

  it('anchors a custom hit rectangle at the frame top-left', () => {
    expect(frameHitRect(280, 280)).toEqual({ x: 0, y: 0, width: 280, height: 280 });
    expect(frameHitRect(160, 140)).toEqual({ x: 0, y: 0, width: 160, height: 140 });
  });

  it('zooms and centres the camera so the visible world is the design surface', () => {
    const calls: string[] = [];
    const camera = {
      setZoom: (value: number) => {
        calls.push(`zoom:${value}`);
        return camera;
      },
      centerOn: (x: number, y: number) => {
        calls.push(`center:${x},${y}`);
        return camera;
      },
    };

    applySurfaceCamera(camera, 1280, 720);

    expect(calls).toEqual(['zoom:2', 'center:640,360']);
  });
});

describe('createSurfacePolicy', () => {
  it('pins the shared letterbox, no-audio and no-window-events policy', () => {
    expect(createSurfacePolicy({ FIT: 71, CENTER_BOTH: 73 })).toEqual({
      scale: { mode: 71, autoCenter: 73 },
      audio: { noAudio: true },
      input: { windowEvents: false },
    });
  });

  it('passes the caller scale constants through instead of hardcoding enums', () => {
    const policy = createSurfacePolicy({ FIT: 101, CENTER_BOTH: 202 });

    expect(policy.scale).toEqual({ mode: 101, autoCenter: 202 });
  });
});