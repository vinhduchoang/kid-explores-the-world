/**
 * The pre-created celebration visuals and their one-shot tween recipes.
 *
 * Keeping creation and low-level motion here lets `celebration.ts` read as the
 * story order alone: show, thanks, badge, replay. Every object is made once in
 * the scene's `create` phase — never from an `update()` tick — and the show's
 * pulse yoyos back to the projected functional scale, so reduced motion never
 * changes the size rule the child learned (BR-SHADOW-12).
 */

import Phaser from 'phaser';

const BADGE_TEXTURE = 'badge-shadow-maker';
/** The authored badge texture size, in design pixels. */
const BADGE_DISPLAY = 220;
/** The audience screen's centre, where the finished show's badge appears. */
const BADGE_CENTRE = { x: 1030, y: 360 } as const;
const BADGE_FADE_MS = 240;
const BADGE_POP_MS = 320;
const BADGE_POP_FROM = 0.86;

const SPARKLE_COUNT = 12;
const SPARKLE_INNER = 6;
const SPARKLE_OUTER = 14;
const SPARKLE_COLOR = 0xffd166;
const SPARKLE_RADIUS = 150;
/** The vertical squash keeps every sparkle inside the paper screen. */
const SPARKLE_SQUASH = 0.62;
const SPARKLE_FADE_MS = 720;

/** The bell's authored target is 160 px, the recap continue's own size. */
const RING_RADIUS = 88;
const RING_STROKE = 6;
const RING_COLOR = 0xf7b32b;
const RING_PULSE_MS = 420;
const RING_REST_ALPHA = 0.35;

/** Celebration sits above the cast and below the resume recap. */
const BADGE_DEPTH = 20;
const SPARKLE_DEPTH = 21;
const RING_DEPTH = 20;

/** The celebration objects created once per mount. */
export type CelebrationVisuals = {
  badge: Phaser.GameObjects.Image;
  sparkles: Phaser.GameObjects.Star[];
  ring: Phaser.GameObjects.Arc;
  /** The badge's display-size scale; pulses and pops are relative to it. */
  badgeBaseScale: number;
};

/** One sparkle's deterministic resting offset from the badge. */
const sparkleOffset = (index: number): { x: number; y: number } => {
  const angle = (Math.PI * 2 * index) / SPARKLE_COUNT;
  return {
    x: Math.cos(angle) * SPARKLE_RADIUS,
    y: Math.sin(angle) * SPARKLE_RADIUS * SPARKLE_SQUASH,
  };
};

/** Creates the badge, the twelve sparkles, and the replay ring, all hidden. */
export const createCelebrationVisuals = (
  scene: Phaser.Scene,
  bell: Phaser.GameObjects.Image,
): CelebrationVisuals => {
  const badge = scene.add
    .image(BADGE_CENTRE.x, BADGE_CENTRE.y, BADGE_TEXTURE)
    .setDisplaySize(BADGE_DISPLAY, BADGE_DISPLAY)
    .setDepth(BADGE_DEPTH)
    .setVisible(false);

  const sparkles = Array.from({ length: SPARKLE_COUNT }, () =>
    scene.add
      .star(BADGE_CENTRE.x, BADGE_CENTRE.y, 4, SPARKLE_INNER, SPARKLE_OUTER, SPARKLE_COLOR)
      .setDepth(SPARKLE_DEPTH)
      .setVisible(false),
  );

  const ring = scene.add
    .circle(bell.x, bell.y, RING_RADIUS)
    .setStrokeStyle(RING_STROKE, RING_COLOR, 1)
    .setDepth(RING_DEPTH)
    .setVisible(false);

  return { badge, sparkles, ring, badgeBaseScale: badge.scaleX };
};

/** Reveals the badge; sparkles only when motion is allowed. */
export const revealBadge = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
  reducedMotion: boolean,
): void => {
  const { badge, badgeBaseScale } = visuals;
  const popFrom = reducedMotion ? 1 : BADGE_POP_FROM;
  scene.tweens.killTweensOf(badge);
  badge.setVisible(true).setAlpha(0).setScale(badgeBaseScale * popFrom);
  scene.tweens.add({
    targets: badge,
    alpha: 1,
    scaleX: badgeBaseScale,
    scaleY: badgeBaseScale,
    duration: reducedMotion ? BADGE_FADE_MS : BADGE_POP_MS,
    ease: 'Back.easeOut',
  });
  if (reducedMotion) {
    return;
  }
  burstSparkles(scene, visuals.sparkles);
};

/** Sends the sparkles out from the badge and fades them. */
export const burstSparkles = (
  scene: Phaser.Scene,
  sparkles: readonly Phaser.GameObjects.Star[],
): void => {
  sparkles.forEach((sparkle, index) => {
    const offset = sparkleOffset(index);
    scene.tweens.killTweensOf(sparkle);
    sparkle.setPosition(BADGE_CENTRE.x, BADGE_CENTRE.y).setAlpha(1).setScale(1).setVisible(true);
    scene.tweens.add({
      targets: sparkle,
      x: BADGE_CENTRE.x + offset.x,
      y: BADGE_CENTRE.y + offset.y,
      alpha: 0,
      duration: SPARKLE_FADE_MS,
      ease: 'Quad.easeOut',
      onComplete: () => sparkle.setVisible(false),
    });
  });
};

/** Rings the replay bell; reduced motion keeps a static, unmoving ring. */
export const pulseReplayRing = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
  reducedMotion: boolean,
): void => {
  const { ring } = visuals;
  scene.tweens.killTweensOf(ring);
  ring.setVisible(true).setAlpha(reducedMotion ? 1 : RING_REST_ALPHA);
  if (reducedMotion) {
    return;
  }
  scene.tweens.add({
    targets: ring,
    alpha: 1,
    duration: RING_PULSE_MS,
    yoyo: true,
    repeat: 1,
    ease: 'Sine.easeInOut',
    onComplete: () => ring.setAlpha(1),
  });
};

/** Hides every celebration visual and stops its motion. */
export const hideCelebrationVisuals = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
): void => {
  scene.tweens.killTweensOf([visuals.badge, visuals.ring, ...visuals.sparkles]);
  visuals.badge.setVisible(false);
  visuals.ring.setVisible(false);
  for (const sparkle of visuals.sparkles) {
    sparkle.setVisible(false);
  }
};