/**
 * The Shadow Puppet Festival Phaser game config (HR-10, CK-7).
 *
 * The game renders at the fixed 1280x720 landscape base with the shared
 * `createSurfacePolicy` (FIT letterboxing, no Phaser audio, no window mouse
 * mirroring), so every viewport letterboxes instead of cropping and the
 * game-space target rects stay valid.
 *
 * The scene arrives as a parameter, so this module compiles before phase 3's
 * scene class exists and imports no scene code. `index.ts` imports it together
 * with the scene; the unit test mocks the Phaser module so it can pin the
 * config without a canvas.
 */

import Phaser from 'phaser';

import { createSurfacePolicy, renderSurfaceSize } from '../../platform/contract';
import { FESTIVAL_HEIGHT, FESTIVAL_WIDTH } from './designSurface';

/** The night colour drawn behind the festival stage backdrop. */
export const FESTIVAL_BACKGROUND = '#1b1128';

/**
 * Builds the one game config for this mount.
 *
 * `parent` is the host's game-owned container, and `scene` is a prepared scene
 * instance so the scene receives its host capabilities without a global.
 */
export const createFestivalGameConfig = (
  parent: HTMLElement,
  scene: Phaser.Scene,
): Phaser.Types.Core.GameConfig => {
  const renderSize = renderSurfaceSize(FESTIVAL_WIDTH, FESTIVAL_HEIGHT);

  return {
    type: Phaser.AUTO,
    parent,
    width: renderSize.width,
    height: renderSize.height,
    backgroundColor: FESTIVAL_BACKGROUND,
    // The shared policy also disables window mouse mirroring; without it, a tap
    // on the shell's guide overlay (bubble/replay DOM buttons) could be replayed
    // into this scene.
    ...createSurfacePolicy(Phaser.Scale),
    scene: [scene],
  };
};