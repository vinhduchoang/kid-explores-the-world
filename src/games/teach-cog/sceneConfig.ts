/**
 * The Teach Cog Phaser game config (CK-20, CK-33).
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
import { GAME_HEIGHT, GAME_WIDTH } from './content/targets';

/** The warm clubhouse colour drawn behind the play surface. */
export const TEACH_COG_BACKGROUND = '#fff4e0';

/**
 * Builds the one game config for this mount.
 *
 * `parent` is the host's game-owned container, and `scene` is a prepared scene
 * instance so the scene receives its host capabilities without a global.
 */
export const createTeachCogGameConfig = (
  parent: HTMLElement,
  scene: Phaser.Scene,
): Phaser.Types.Core.GameConfig => {
  const renderSize = renderSurfaceSize(GAME_WIDTH, GAME_HEIGHT);

  return {
    type: Phaser.AUTO,
    parent,
    width: renderSize.width,
    height: renderSize.height,
    backgroundColor: TEACH_COG_BACKGROUND,
    // The shared policy also disables window mouse mirroring; without it, a tap
    // on the shell's guide overlay (bubble/replay DOM buttons) could be replayed
    // into this scene.
    ...createSurfacePolicy(Phaser.Scale),
    scene: [scene],
  };
};