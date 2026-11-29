/**
 * Every Volcano Lab texture and its authored display size.
 *
 * One table keeps loading, display sizing, and the target rects in agreement:
 * each texture is rasterized at `surfaceRenderSize(width, height)` and displayed
 * at the authored width/height, so an effect tween uses `artScale(factor)`
 * rather than a bare scale. A texture-backed guide target's authored size
 * equals its declared `TARGET_RECTS` size, so the sprite's bounds are also the
 * guide and drag rect.
 */

import { renderSurfaceSize } from '../../../platform/contract';

/** One public SVG and the authored display size the scene uses. */
type TextureSpec = { file: string; width: number; height: number };

/** The loader slice texture loading needs; `Phaser.Scene` satisfies it. */
type SvgLoader = {
  load: {
    svg(key: string, url: string, size: { width: number; height: number }): unknown;
  };
};

/** Every texture, keyed by the name the scene uses. */
export const TEXTURES = {
  volcano: { file: 'volcano-cutaway.svg', width: 1040, height: 680 },
  river: { file: 'lava-river.svg', width: 320, height: 360 },
  pump: { file: 'magma-pump.svg', width: 240, height: 240 },
  smoke: { file: 'smoke.svg', width: 220, height: 220 },
  fountain: { file: 'lava-flow.svg', width: 140, height: 260 },
  water: { file: 'water-drop.svg', width: 128, height: 128 },
  rock: { file: 'rock.svg', width: 140, height: 140 },
  flower: { file: 'flower.svg', width: 128, height: 164 },
} as const satisfies Record<string, TextureSpec>;

/** A texture key this game may reference. */
export type VolcanoTextureKey = keyof typeof TEXTURES;

/** Queues every game texture in Phaser's preload phase. */
export const loadVolcanoTextures = (
  scene: SvgLoader,
  assetUrl: (path: string) => string,
): void => {
  for (const key of Object.keys(TEXTURES) as VolcanoTextureKey[]) {
    const spec = TEXTURES[key];
    scene.load.svg(key, assetUrl(spec.file), renderSurfaceSize(spec.width, spec.height));
  }
};