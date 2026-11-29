/**
 * The pre-created Volcano celebration pieces.
 *
 * The scene creates one rectangle per piece in `create`; this module only
 * repositions and tweens those existing objects, so a celebration never adds a
 * draw object during play (CK-33). Paths are fixed, which keeps a replay's
 * celebration identical to the first play.
 */

import type Phaser from 'phaser';

/** Fixed celebration paths; deterministic positions keep replays identical. */
const CONFETTI_SPREAD = [
  { dx: -260, dy: -150, spin: -240 },
  { dx: -190, dy: -240, spin: 260 },
  { dx: -110, dy: -120, spin: -200 },
  { dx: -40, dy: -260, spin: 300 },
  { dx: 40, dy: -140, spin: -260 },
  { dx: 120, dy: -250, spin: 240 },
  { dx: 200, dy: -120, spin: -300 },
  { dx: 270, dy: -220, spin: 220 },
  { dx: 310, dy: -60, spin: -180 },
  { dx: -310, dy: -40, spin: 200 },
  { dx: -160, dy: -320, spin: -220 },
  { dx: 170, dy: -320, spin: 280 },
] as const;

/** Bounces the pre-created confetti pieces away from one origin. */
export const burstConfetti = (
  scene: Phaser.Scene,
  pieces: readonly Phaser.GameObjects.Rectangle[],
  origin: { x: number; y: number },
): void => {
  pieces.forEach((piece, index) => {
    const spread = CONFETTI_SPREAD[index % CONFETTI_SPREAD.length];
    scene.tweens.killTweensOf(piece);
    piece
      .setPosition(origin.x, origin.y)
      .setAngle(0)
      .setAlpha(1)
      .setScale(1)
      .setVisible(true);
    scene.tweens.add({
      targets: piece,
      x: origin.x + spread.dx,
      y: origin.y + spread.dy,
      angle: spread.spin,
      alpha: 0,
      duration: 850 + (index % 3) * 110,
      ease: 'Quad.easeOut',
      onComplete: () => piece.setVisible(false),
    });
  });
};