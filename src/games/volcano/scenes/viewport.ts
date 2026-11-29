/**
 * Game-space to viewport conversion for the Volcano canvas.
 *
 * The guide overlay only understands viewport CSS pixels, while every scene
 * object lives in the fixed 1280x720 game space. This module is the one bridge,
 * using the contract's pure FIT math against the canvas Phaser actually
 * measured, so a pulse lands on the sprite at every viewport (CK-20).
 */

import type Phaser from 'phaser';

import { gameRectToViewport, type TargetRect } from '../../../platform/contract';
import { TARGET_RECTS, type VolcanoTargetId } from '../content/targets';
import { VOLCANO_HEIGHT, VOLCANO_WIDTH } from '../designSurface';
import type { VolcanoArt } from './art';

/** The measured canvas box, in viewport CSS pixels. */
const canvasRectOf = (scene: Phaser.Scene): TargetRect => {
  const rect = scene.game.canvas.getBoundingClientRect();
  return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
};

/** The FIT mapping inputs for the current canvas size. */
const fitOptions = (scene: Phaser.Scene) => ({
  baseWidth: VOLCANO_WIDTH,
  baseHeight: VOLCANO_HEIGHT,
  canvasRect: canvasRectOf(scene),
});

/** Converts one fixed game-space rect to viewport pixels. */
const staticViewportRect = (scene: Phaser.Scene, rect: TargetRect): TargetRect =>
  gameRectToViewport(rect, fitOptions(scene));

/** Converts a sprite's live bounds, so a cue follows a moving or pulsed sprite. */
const spriteViewportRect = (
  scene: Phaser.Scene,
  sprite: Phaser.GameObjects.Image,
): TargetRect => {
  const bounds = sprite.getBounds();
  return gameRectToViewport(
    { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height },
    fitOptions(scene),
  );
};

/**
 * Resolves one declared target through its sprite when the scene has one.
 *
 * The sprite is authoritative while it exists: it reflects a drag in progress
 * or a pulsing control. Falling back to the authored rect keeps a cue usable
 * before the art exists.
 */
export const targetViewportRect = (
  scene: Phaser.Scene,
  art: VolcanoArt,
  id: VolcanoTargetId,
): TargetRect => {
  const sprite = art.byTarget[id];
  return sprite === undefined
    ? staticViewportRect(scene, TARGET_RECTS[id])
    : spriteViewportRect(scene, sprite);
};