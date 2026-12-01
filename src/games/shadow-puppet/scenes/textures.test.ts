import { describe, expect, it, vi } from 'vitest';

import { renderSurfaceSize } from '../../../platform/contract';
import {
  FESTIVAL_TEXTURES,
  loadFestivalTextures,
  type FestivalTextureKey,
} from './textures';

/** Every scene texture key, in table order. */
const textureKeys = (): FestivalTextureKey[] =>
  Object.keys(FESTIVAL_TEXTURES) as FestivalTextureKey[];

describe('festival texture table', () => {
  it('names each Phaser key exactly like the SVG file step 08 ships', () => {
    for (const key of textureKeys()) {
      expect(FESTIVAL_TEXTURES[key].file).toBe(`${key}.svg`);
    }
  });

  it('declares the thirteen scene art files and leaves the hub icon to the catalogue', () => {
    expect(textureKeys()).toHaveLength(13);
    expect(textureKeys()).not.toContain('icon');
  });

  it('authors a positive display size for every texture', () => {
    for (const key of textureKeys()) {
      expect(FESTIVAL_TEXTURES[key].width).toBeGreaterThan(0);
      expect(FESTIVAL_TEXTURES[key].height).toBeGreaterThan(0);
    }
  });
});

/** Mirrors the host's `assetUrl` for this game, at module scope for the lint rule. */
const assetUrl = (path: string): string => `/assets/games/shadow-puppet/${path}`;

describe('loadFestivalTextures', () => {
  it('queues every texture at the shared 2x render size', () => {
    const svg = vi.fn();

    loadFestivalTextures({ load: { svg } }, assetUrl);

    expect(svg).toHaveBeenCalledTimes(textureKeys().length);
    for (const key of textureKeys()) {
      const spec = FESTIVAL_TEXTURES[key];
      expect(svg).toHaveBeenCalledWith(
        key,
        assetUrl(spec.file),
        renderSurfaceSize(spec.width, spec.height),
      );
    }
  });
});