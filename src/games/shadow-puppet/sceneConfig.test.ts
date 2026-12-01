import { describe, expect, it, vi } from 'vitest';

/**
 * Phaser cannot be imported under jsdom (its canvas feature probe needs a real
 * 2D context), so this test mocks the module with distinctive constants. The
 * config must read `Phaser.Scale.FIT` / `Phaser.Scale.CENTER_BOTH` from that
 * namespace rather than hardcoding numbers, which the unique mock values prove
 * (the e2e usability spec verifies real resize behaviour).
 */
vi.mock('phaser', () => ({
  default: {
    AUTO: 41,
    Scale: { FIT: 71, CENTER_BOTH: 73 },
  },
}));

import Phaser from 'phaser';

import { createSurfacePolicy, renderSurfaceSize } from '../../platform/contract';
import { FESTIVAL_HEIGHT, FESTIVAL_WIDTH } from './designSurface';
import { FESTIVAL_BACKGROUND, createFestivalGameConfig } from './sceneConfig';

const parent = () => document.createElement('div');
const scene = () => ({}) as Phaser.Scene;

/** Narrows Phaser's `boolean | InputConfig` union for the field assertions. */
const inputConfigOf = (config: Phaser.Types.Core.GameConfig): Phaser.Types.Core.InputConfig => {
  if (config.input === undefined || typeof config.input === 'boolean') {
    throw new Error('the festival game must pass an object input config');
  }
  return config.input;
};

describe('shadow-puppet Phaser config', () => {
  it('uses the 1280x720 landscape design surface at a 2x backing store', () => {
    const config = createFestivalGameConfig(parent(), scene());
    const renderSize = renderSurfaceSize(FESTIVAL_WIDTH, FESTIVAL_HEIGHT);

    expect(config.width).toBe(renderSize.width);
    expect(config.height).toBe(renderSize.height);
    expect(config.width).toBe(2560);
    expect(config.height).toBe(1440);
    expect(FESTIVAL_WIDTH).toBe(1280);
    expect(FESTIVAL_HEIGHT).toBe(720);
  });

  it('scales with FIT and centres both axes', () => {
    const config = createFestivalGameConfig(parent(), scene());

    expect(config.scale).toEqual({
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    });
    expect(config.scale?.mode).toBe(71);
    expect(config.scale?.autoCenter).toBe(73);
  });

  it('applies the shared surface policy to the festival surface', () => {
    const config = createFestivalGameConfig(parent(), scene());

    expect({
      scale: config.scale,
      audio: config.audio,
      input: config.input,
    }).toEqual(createSurfacePolicy(Phaser.Scale));
  });

  it('disables Phaser window events so page taps cannot reach the game', () => {
    const config = createFestivalGameConfig(parent(), scene());

    expect(config.input).toEqual({ windowEvents: false });
  });

  it('keeps canvas and object input enabled for drag and tap', () => {
    const config = createFestivalGameConfig(parent(), scene());
    const input = inputConfigOf(config);

    expect(config.type).toBe(Phaser.AUTO);
    expect(input.mouse).toBeUndefined();
    expect(input.touch).toBeUndefined();
    expect(input.keyboard).toBeUndefined();
  });

  it('mounts into the host element with one scene and no Phaser audio', () => {
    const host = parent();
    const instance = scene();
    const config = createFestivalGameConfig(host, instance);

    expect(config.type).toBe(41);
    expect(config.parent).toBe(host);
    expect(config.scene).toEqual([instance]);
    expect(config.audio).toEqual({ noAudio: true });
    expect(config.backgroundColor).toBe(FESTIVAL_BACKGROUND);
  });
});