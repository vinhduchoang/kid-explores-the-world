/**
 * Every Volcano Lab texture and the size Phaser rasterizes it at.
 *
 * One table keeps loading, display sizing, and the target rects in agreement:
 * each texture is loaded at exactly the size of the sprite that uses it, so
 * `setScale(1)` restores the authored size after an effect tween.
 */

/** One public SVG and the raster size the scene will display. */
type TextureSpec = { file: string; width: number; height: number };

/** The loader slice texture loading needs; `Phaser.Scene` satisfies it. */
type SvgLoader = {
  load: {
    svg(key: string, url: string, size: { width: number; height: number }): unknown;
  };
};

/** Every texture, keyed by the name the scene uses. */
export const TEXTURES = {
  volcano: { file: 'volcano-cutaway.svg', width: 720, height: 540 },
  magma1: { file: 'magma-1.svg', width: 180, height: 180 },
  magma2: { file: 'magma-2.svg', width: 180, height: 180 },
  magma3: { file: 'magma-3.svg', width: 180, height: 180 },
  stone: { file: 'stone-hot.svg', width: 140, height: 140 },
  erupt: { file: 'erupt-button.svg', width: 180, height: 180 },
  smoke: { file: 'smoke.svg', width: 220, height: 220 },
  lava: { file: 'lava-flow.svg', width: 140, height: 260 },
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
    scene.load.svg(key, assetUrl(spec.file), { width: spec.width, height: spec.height });
  }
};

/** The magma texture for a 1..3 heat level. */
export const magmaTexture = (level: number): VolcanoTextureKey => {
  if (level >= 3) return 'magma3';
  if (level === 2) return 'magma2';
  return 'magma1';
};