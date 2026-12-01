/**
 * Every Shadow Puppet Festival texture and its authored display size.
 *
 * One table keeps loading, display sizing, and the guide targets in agreement:
 * each SVG is rasterized at `renderSurfaceSize(width, height)` and displayed at
 * the authored design size, so any sprite scaled by the projection uses
 * `artScale(factor)` rather than a bare scale. The Phaser key equals the SVG
 * basename, which is the contract shared with the art-asset step; the hub's
 * `icon.svg` is the one game SVG the scene never loads.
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

/**
 * Every scene texture, keyed by the SVG basename the scene uses.
 *
 * Sizes mirror the authored art: the backdrop fills the cutaway up to the
 * audience boundary, the audience screen fills its projected bounds, and each
 * prop is authored at its `TARGET_RECTS` size so its texture bounds are also
 * its guide and drag rect.
 */
export const FESTIVAL_TEXTURES = {
  'stage-backdrop': { file: 'stage-backdrop.svg', width: 780, height: 720 },
  'screen-side': { file: 'screen-side.svg', width: 24, height: 520 },
  'screen-face': { file: 'screen-face.svg', width: 500, height: 520 },
  lamp: { file: 'lamp.svg', width: 160, height: 160 },
  'puppet-moon': { file: 'puppet-moon.svg', width: 140, height: 140 },
  'puppet-bird': { file: 'puppet-bird.svg', width: 140, height: 140 },
  'puppet-rabbit': { file: 'puppet-rabbit.svg', width: 140, height: 140 },
  'puppet-rack': { file: 'puppet-rack.svg', width: 480, height: 160 },
  'co-den-worried': { file: 'co-den-worried.svg', width: 160, height: 200 },
  'co-den-happy': { file: 'co-den-happy.svg', width: 160, height: 200 },
  lantern: { file: 'lantern.svg', width: 96, height: 132 },
  bell: { file: 'bell.svg', width: 160, height: 160 },
  'badge-shadow-maker': { file: 'badge-shadow-maker.svg', width: 220, height: 220 },
} as const satisfies Record<string, TextureSpec>;

/** A texture key this game may reference. */
export type FestivalTextureKey = keyof typeof FESTIVAL_TEXTURES;

/** Queues every game texture in Phaser's preload phase. */
export const loadFestivalTextures = (
  scene: SvgLoader,
  assetUrl: (path: string) => string,
): void => {
  for (const key of Object.keys(FESTIVAL_TEXTURES) as FestivalTextureKey[]) {
    const spec = FESTIVAL_TEXTURES[key];
    scene.load.svg(key, assetUrl(spec.file), renderSurfaceSize(spec.width, spec.height));
  }
};