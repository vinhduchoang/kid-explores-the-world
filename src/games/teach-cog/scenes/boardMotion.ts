/**
 * Event-driven motion for the objects `board.ts` already created.
 *
 * Every function here mutates or tweens an existing scene object. Nothing is
 * added, cloned, or created, so drops, corrections, and replays cost no scene
 * allocations (CK-33). Tweens are event-driven, never per-frame update work.
 */

import Phaser from 'phaser';

import type { BinId } from '../classifier';
import { TEACH_TOYS, type TeachToy } from '../content/steps';
import type { TeachBoard } from './board';

/** The stored home position every toy returns to after a missed drop. */
const homeOf = (image: Phaser.GameObjects.Image): { x: number; y: number } => ({
  x: image.getData('homeX') as number,
  y: image.getData('homeY') as number,
});

/** Which bin contains a game-space point, or `null` for a miss. */
export const binAt = (board: TeachBoard, x: number, y: number): BinId | null => {
  for (const bin of ['A', 'B'] as const) {
    if (Phaser.Geom.Rectangle.Contains(board.bins[bin].getBounds(), x, y)) {
      return bin;
    }
  }

  return null;
};

/** A missed drop slides the toy home; there is no penalty and no fail state. */
export const returnToyHome = (scene: Phaser.Scene, image: Phaser.GameObjects.Image): void => {
  const home = homeOf(image);
  scene.tweens.add({
    targets: image,
    x: home.x,
    y: home.y,
    duration: 240,
    ease: 'Sine.easeOut',
  });
};

/** A correct drop shrinks the toy into its bin and hides it when it arrives. */
export const moveToyIntoBin = (
  scene: Phaser.Scene,
  board: TeachBoard,
  toy: TeachToy,
  image: Phaser.GameObjects.Image,
): void => {
  const bin = board.bins[toy.bin];
  scene.tweens.add({
    targets: image,
    x: bin.x,
    y: bin.y,
    alpha: 0,
    duration: 260,
    ease: 'Sine.easeIn',
    onComplete: () => image.setVisible(false),
  });
};

/** Fades the probe in at its home spot when the guess starts. */
export const showGuessToy = (scene: Phaser.Scene, board: TeachBoard): void => {
  const home = homeOf(board.guessToy);
  board.guessToy.setVisible(true).setAlpha(0).setPosition(home.x, home.y);
  scene.tweens.add({ targets: board.guessToy, alpha: 1, duration: 280, ease: 'Sine.easeOut' });
};

/** A wrong probe drop slides it home without ending the correction. */
export const returnGuessToyHome = (scene: Phaser.Scene, board: TeachBoard): void => {
  const home = homeOf(board.guessToy);
  scene.tweens.add({
    targets: board.guessToy,
    x: home.x,
    y: home.y,
    alpha: 1,
    duration: 240,
    ease: 'Sine.easeOut',
  });
};

/** The correction flies the probe into the bin Cog was taught. */
export const moveGuessToyIntoBin = (
  scene: Phaser.Scene,
  board: TeachBoard,
  binId: BinId,
): void => {
  const bin = board.bins[binId];
  scene.tweens.add({
    targets: board.guessToy,
    x: bin.x,
    y: bin.y,
    alpha: 0,
    duration: 300,
    ease: 'Sine.easeIn',
    onComplete: () => board.guessToy.setVisible(false),
  });
};

/** Reveals the replay star with a small pop; the scene owns its tap handler. */
export const showReplay = (scene: Phaser.Scene, board: TeachBoard): void => {
  const button = board.replayButton;
  button.setVisible(true).setScale(0.8);
  scene.tweens.add({
    targets: button,
    scaleX: 1,
    scaleY: 1,
    duration: 280,
    ease: 'Back.easeOut',
  });
};

/**
 * Returns every object to the opening layout for a replay.
 *
 * The in-flight tweens are killed first, so a fast replay tap cannot let a
 * previous "fly into the bin" tween hide a toy after it is put back.
 */
export const resetBoard = (scene: Phaser.Scene, board: TeachBoard): void => {
  scene.tweens.killTweensOf([...board.toys, board.guessToy, board.replayButton]);

  TEACH_TOYS.forEach((_toy, index) => {
    const image = board.toys[index];
    const home = homeOf(image);
    image.setVisible(true).setAlpha(index === 0 ? 1 : 0.55).setPosition(home.x, home.y);
  });

  const guessHome = homeOf(board.guessToy);
  board.guessToy.setVisible(false).setAlpha(1).setPosition(guessHome.x, guessHome.y);
  board.replayButton.setVisible(false).setScale(1);
};