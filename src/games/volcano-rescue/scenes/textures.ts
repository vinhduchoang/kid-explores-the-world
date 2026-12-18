/**
 * Every Volcano Rescue texture and its authored display size.
 *
 * One table keeps loading, display sizing, and the guide targets in agreement:
 * each SVG is rasterized at `renderSurfaceSize(width, height)` and displayed
 * at the authored design size. The table is built from the story-art owner
 * (`dialogueLooks.ts`) plus the scene's own full-surface backdrops and the
 * fourth part card, so a picture can never be fitted against a size the
 * loader did not rasterize.
 *
 * Reused volcano pack files keep their `/assets/games/volcano/` path instead
 * of being copied into this game's folder (BR-RESCUE-23); the loader resolves
 * each pack through the `resolveUrl` the scene supplies.
 */

import { renderSurfaceSize } from '../../../platform/contract';
import { STORY_ART, type ArtPack, type StoryArt } from './dialogueLooks';

/** The runtime data a file path needs; URLs stay in the caller (BR-RESCUE-21). */
export type RescueTexture = StoryArt & { pack: ArtPack };

/** The scene's own SVGs: the three zone backdrops and the tank part card. */
const SCENE_TEXTURES = {
  'village-backdrop': { file: 'village-backdrop.svg', pack: 'rescue', width: 1280, height: 720 },
  'repair-backdrop': { file: 'repair-backdrop.svg', pack: 'rescue', width: 1280, height: 720 },
  'lava-front-backdrop': { file: 'lava-front-backdrop.svg', pack: 'rescue', width: 1280, height: 720 },
  'part-tank': { file: 'part-tank.svg', pack: 'rescue', width: 200, height: 160 },
} as const satisfies Record<string, Omit<StoryArt, 'texture'>>;

/** Every texture keyed by the name the scene uses. */
export const RESCUE_TEXTURES: Readonly<Record<string, RescueTexture>> = {
  ...Object.fromEntries(
    Object.values(STORY_ART).map((art) => [art.texture, art] as const),
  ),
  ...Object.fromEntries(
    Object.entries(SCENE_TEXTURES).map(([texture, spec]) => [
      texture,
      { ...spec, texture },
    ]),
  ),
};

/** The loader slice texture loading needs; `Phaser.Scene` satisfies it. */
type SvgLoader = {
  load: {
    svg(key: string, url: string, size: { width: number; height: number }): unknown;
  };
};

/** Queues every game texture in Phaser's preload phase. */
export const loadRescueTextures = (
  scene: SvgLoader,
  resolveUrl: (art: RescueTexture) => string,
): void => {
  for (const art of Object.values(RESCUE_TEXTURES)) {
    scene.load.svg(art.texture, resolveUrl(art), renderSurfaceSize(art.width, art.height));
  }
};