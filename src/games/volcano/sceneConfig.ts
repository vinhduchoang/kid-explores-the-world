/**
 * The Volcano Lab Phaser game config (CK-20, CK-33).
 *
 * The game renders at the fixed 1280x720 landscape base with the shared
 * `createSurfacePolicy` (FIT letterboxing, no Phaser audio, no window mouse
 * mirroring), so every viewport letterboxes instead of cropping and the
 * game-space target rects stay valid.
 *
 * `index.ts` imports this module together with the scene; the unit test mocks
 * the Phaser module so it can pin the config without a canvas.
 */

import Phaser from 'phaser';

import { createSurfacePolicy, renderSurfaceSize } from '../../platform/contract';
import { VOLCANO_HEIGHT, VOLCANO_WIDTH } from './designSurface';

/** The warm sky colour drawn behind the volcano. */
export const VOLCANO_BACKGROUND = '#fde7c4';

/**
 * Builds the one game config for this mount.
 *
 * `parent` is the host's game-owned container, and `scene` is a prepared scene
 * instance so the scene receives its host capabilities without a global.
 */
export const createVolcanoGameConfig = (
  parent: HTMLElement,
  scene: Phaser.Scene,
): Phaser.Types.Core.GameConfig => {
  const renderSize = renderSurfaceSize(VOLCANO_WIDTH, VOLCANO_HEIGHT);

  return {
    type: Phaser.AUTO,
    parent,
    width: renderSize.width,
    height: renderSize.height,
    backgroundColor: VOLCANO_BACKGROUND,
    // The shared policy also disables window mouse mirroring; without it, a tap
    // on the shell's guide overlay (bubble/replay DOM buttons) could be replayed
    // into this scene.
    ...createSurfacePolicy(Phaser.Scale),
    scene: [scene],
  };
};