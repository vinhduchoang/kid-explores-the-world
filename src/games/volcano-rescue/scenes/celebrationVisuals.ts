/**
 * The celebration's show-and-move recipes over the pre-created props.
 *
 * Each export plays exactly one authored beat: the party, the animals' return,
 * Bác Chũi's apology and replanting, the badge, the sticker, the third-star
 * flourish, and the replay ring. The props themselves are made once in
 * `celebrationProps.ts`; nothing here allocates scene objects. Reduced motion
 * disables the decorative layers (confetti, pops, the star burst) while every
 * functional reveal — bread, animals, replanting, badge, sticker — stays
 * visible (BR-RESCUE-18).
 */

import type Phaser from 'phaser';

import { ANIMAL_WALK_IN, PARTY_CONFETTI, type CelebrationVisuals } from './celebrationProps';

const FADE_MS = 240;
const POP_MS = 320;
const POP_FROM = 0.86;
const STICKER_POP_FROM = 0.82;
const STAR_MS = 620;
const RING_PULSE_MS = 420;
const RING_REST_ALPHA = 0.35;

/** One deterministic confetti resting offset, so no random source is chosen. */
const confettiOffset = (index: number): { x: number; y: number } => {
  const angle = (Math.PI * 2 * index) / PARTY_CONFETTI.count;
  return {
    x: Math.cos(angle) * PARTY_CONFETTI.radius,
    y: Math.sin(angle) * PARTY_CONFETTI.radius * PARTY_CONFETTI.squash,
  };
};

/** The party: festival bread appears; confetti flies only when motion is on. */
export const showParty = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
  reducedMotion: boolean,
): void => {
  for (const bread of visuals.bread) {
    bread.setVisible(true);
  }
  if (reducedMotion) {
    return;
  }
  visuals.confetti.forEach((star, index) => {
    const offset = confettiOffset(index);
    scene.tweens.killTweensOf(star);
    star.setPosition(PARTY_CONFETTI.x, PARTY_CONFETTI.y).setAlpha(1).setScale(1).setVisible(true);
    scene.tweens.add({
      targets: star,
      x: PARTY_CONFETTI.x + offset.x,
      y: PARTY_CONFETTI.y + offset.y,
      alpha: 0,
      duration: 760,
      ease: 'Quad.easeOut',
      onComplete: () => star.setVisible(false),
    });
  });
};

/** The animals return: a walk-in that becomes a fade under reduced motion. */
export const showAnimalsReturn = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
  reducedMotion: boolean,
): void => {
  visuals.animals.forEach(({ image, homeX }, index) => {
    scene.tweens.killTweensOf(image);
    if (reducedMotion) {
      image.setX(homeX).setVisible(true).setAlpha(0);
      scene.tweens.add({ targets: image, alpha: 1, duration: FADE_MS, ease: 'Quad.easeOut' });
      return;
    }
    image.setX(homeX + ANIMAL_WALK_IN).setVisible(true).setAlpha(0);
    const duration = 420 + index * 90;
    scene.tweens.add({ targets: image, x: homeX, alpha: 1, duration, ease: 'Quad.easeOut' });
  });
};

/** Bác Chũi apologizes; the flowers he replants grow beside him. */
export const showApology = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
  reducedMotion: boolean,
): void => {
  visuals.bacChuiSorry.setVisible(true).setAlpha(1);
  visuals.bacChuiHappy.setVisible(false);
  visuals.flowers.forEach((flower, index) => {
    scene.tweens.killTweensOf(flower);
    flower.setVisible(true).setAlpha(1).setScale(reducedMotion ? 1 : 0.4);
    if (reducedMotion) {
      return;
    }
    const duration = 300 + index * 120;
    scene.tweens.add({ targets: flower, scaleX: 1, scaleY: 1, duration, ease: 'Back.easeOut' });
  });
};

/** Pops one reward image in; reduced motion keeps a plain fade. */
const popIn = (
  scene: Phaser.Scene,
  image: Phaser.GameObjects.Image,
  baseScale: number,
  popFrom: number,
  reducedMotion: boolean,
): void => {
  scene.tweens.killTweensOf(image);
  image.setVisible(true).setAlpha(0).setScale(baseScale * (reducedMotion ? 1 : popFrom));
  scene.tweens.add({
    targets: image,
    alpha: 1,
    scaleX: baseScale,
    scaleY: baseScale,
    duration: reducedMotion ? FADE_MS : POP_MS,
    ease: 'Back.easeOut',
  });
};

/** The third-star flourish; the award itself is the machine's effect. */
export const flashStar = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
  reducedMotion: boolean,
): void => {
  const star = visuals.starFlash;
  scene.tweens.killTweensOf(star);
  star.setVisible(true).setAlpha(1).setScale(reducedMotion ? 1 : 0.6);
  if (reducedMotion) {
    return;
  }
  scene.tweens.add({
    targets: star,
    scaleX: 1.25,
    scaleY: 1.25,
    alpha: 0,
    duration: STAR_MS,
    ease: 'Quad.easeOut',
    onComplete: () => star.setVisible(false),
  });
};

/**
 * Reveals the Village Hero badge and swaps Bác Chũi to happy.
 *
 * The bright star burst is NOT played here: `flashStar` is the authored `star`
 * cue the beat table plays after the sticker, so playing it inside this reveal
 * would kill and restart the same flourish at the same beat.
 */
export const revealBadge = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
  reducedMotion: boolean,
): void => {
  visuals.bacChuiSorry.setVisible(false);
  visuals.bacChuiHappy.setVisible(true).setAlpha(1);
  popIn(scene, visuals.badge, visuals.badgeScale, POP_FROM, reducedMotion);
};

/** Reveals the mountain-flower sticker beside the badge. */
export const revealSticker = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
  reducedMotion: boolean,
): void => {
  popIn(scene, visuals.sticker, visuals.stickerScale, STICKER_POP_FROM, reducedMotion);
};

/** Rings the badge so the child sees where the replay tap goes. */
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