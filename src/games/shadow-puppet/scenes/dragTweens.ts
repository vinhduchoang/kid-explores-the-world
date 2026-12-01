/**
 * The three authored drag motions: snap, wobble-return, and demonstration.
 *
 * Each helper mutates the one prop it is given and calls `onSettled` at most
 * once; none of them reads story state or dispatches events, so the decision
 * stays in `dragRules` and the commit stays in `dragControls`.
 */

import type Phaser from 'phaser';

import type { DragPoint } from '../dragRules';

/** The snap is quick enough to read as "it clicked into place". */
const SNAP_MS = 140;

/** The return overshoots its committed spot once, which reads as the wobble. */
const WOBBLE_MS = 220;

/** The guide's demonstration slide, slow enough for a four-year-old to follow. */
const DEMO_MS = 360;

/** Moves a released prop onto its snapped spot, then reports the commit. */
export const tweenSnap = (
  scene: Phaser.Scene,
  sprite: Phaser.GameObjects.Image,
  to: DragPoint,
  onSettled: () => void,
): void => {
  scene.tweens.killTweensOf(sprite);
  scene.tweens.add({
    targets: sprite,
    x: to.x,
    y: to.y,
    duration: SNAP_MS,
    ease: 'Sine.easeOut',
    onComplete: onSettled,
  });
};

/** Returns a wrong release to its committed spot with one authored wobble. */
export const tweenWobble = (
  scene: Phaser.Scene,
  sprite: Phaser.GameObjects.Image,
  to: DragPoint,
  onSettled: () => void,
): void => {
  scene.tweens.killTweensOf(sprite);
  scene.tweens.add({
    targets: sprite,
    x: to.x,
    y: to.y,
    duration: WOBBLE_MS,
    // The single overshoot past the committed spot is the wobble itself.
    ease: 'Back.easeOut',
    onComplete: onSettled,
  });
};

/** The guide's demonstration motion; it never reports a commit by itself. */
export const tweenDemo = (
  scene: Phaser.Scene,
  sprite: Phaser.GameObjects.Image,
  to: DragPoint,
  onSettled: () => void,
): void => {
  scene.tweens.killTweensOf(sprite);
  scene.tweens.add({
    targets: sprite,
    x: to.x,
    y: to.y,
    duration: DEMO_MS,
    ease: 'Sine.easeInOut',
    onComplete: onSettled,
  });
};