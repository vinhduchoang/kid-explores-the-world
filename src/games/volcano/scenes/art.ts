/**
 * Every Volcano Lab scene object, created once in the scene's `create` phase
 * (CK-33).
 *
 * Sprites are placed from the same `TARGET_RECTS` the guide resolves, so what
 * the child sees and what the guide pulses are one geometry. Nothing here is
 * constructed in an update loop; the stage controllers only mutate these
 * objects through tweens and texture swaps.
 */

import type Phaser from 'phaser';

import { TARGET_RECTS, type VolcanoTargetId } from '../content/targets';
import { VOLCANO_HEIGHT, VOLCANO_WIDTH } from '../designSurface';
import { TEXTURES } from './textures';

/** The cutaway art's placement; it is scenery, not a guide target. */
const VOLCANO_RECT = { x: 200, y: 60, width: 720, height: 540 } as const;

/** Warm confetti colours from the shared palette. */
const CONFETTI_COLORS = [0xffd166, 0xef476f, 0x06d6a0, 0x118ab2, 0xf78c6b] as const;

/** Enough pieces for a cheerful burst without a heavy draw list. */
const CONFETTI_COUNT = 12;

/** The scene objects the stage controllers share. */
export type VolcanoArt = {
  /** One sprite per declared guide target, keyed identically. */
  byTarget: Record<VolcanoTargetId, Phaser.GameObjects.Image>;
  stones: Phaser.GameObjects.Image[];
  waterDrops: Phaser.GameObjects.Image[];
  /** Pre-created celebration pieces; visibility is toggled, never re-created. */
  confetti: Phaser.GameObjects.Rectangle[];
};

/** The chamber, flank, rock, flower, and smoke sprites. */
type TargetImages = {
  magma: Phaser.GameObjects.Image;
  lava: Phaser.GameObjects.Image;
  smoke: Phaser.GameObjects.Image;
  rock: Phaser.GameObjects.Image;
  flower: Phaser.GameObjects.Image;
};

/** The centre of a declared rect, in game-space pixels. */
const centreOf = (rect: { x: number; y: number; width: number; height: number }): {
  x: number;
  y: number;
} => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });

/** Creates one sprite at a declared target rect and sizes it to that rect. */
const placeTarget = (
  scene: Phaser.Scene,
  texture: keyof typeof TEXTURES,
  id: VolcanoTargetId,
  depth: number,
): Phaser.GameObjects.Image => {
  const rect = TARGET_RECTS[id];
  const point = centreOf(rect);
  const image = scene.add.image(point.x, point.y, texture);

  image.setDisplaySize(rect.width, rect.height);
  image.setDepth(depth);
  return image;
};

/** Makes a stone or water drop follow the pointer. */
const makeDraggable = (sprite: Phaser.GameObjects.Image): void => {
  sprite.setInteractive({ useHandCursor: true, draggable: true });
};

/** Enables or disables an existing draggable sprite without losing its input. */
export const setDragEnabled = (sprite: Phaser.GameObjects.Image, enabled: boolean): void => {
  if (sprite.input === null) {
    makeDraggable(sprite);
  }
  if (sprite.input !== null) {
    sprite.input.enabled = enabled;
  }
};

/** Sky, ground, and the cutaway volcano. */
const createScenery = (scene: Phaser.Scene): void => {
  scene.add
    .rectangle(VOLCANO_WIDTH / 2, VOLCANO_HEIGHT / 2, VOLCANO_WIDTH, VOLCANO_HEIGHT, 0xfde7c4)
    .setDepth(0);
  scene.add.ellipse(VOLCANO_WIDTH / 2, 660, VOLCANO_WIDTH, 170, 0xe3c99b).setDepth(1);

  const point = centreOf(VOLCANO_RECT);
  scene.add
    .image(point.x, point.y, 'volcano')
    .setDisplaySize(VOLCANO_RECT.width, VOLCANO_RECT.height)
    .setDepth(2);
};

/** The chamber and all stage-completion art, hidden until its stage. */
const createTargetImages = (scene: Phaser.Scene): TargetImages => ({
  magma: placeTarget(scene, 'magma1', 'magma', 3),
  lava: placeTarget(scene, 'lava', 'lava', 4).setVisible(false),
  smoke: placeTarget(scene, 'smoke', 'smoke', 5).setVisible(false),
  rock: placeTarget(scene, 'rock', 'rock', 5).setVisible(false),
  flower: placeTarget(scene, 'flower', 'flower', 7).setVisible(false),
});

/** The three draggable hot stones in their left column. */
const createStones = (scene: Phaser.Scene): Phaser.GameObjects.Image[] =>
  (['stone-1', 'stone-2', 'stone-3'] as const).map((id) => {
    const stone = placeTarget(scene, 'stone', id, 8);
    makeDraggable(stone);
    return stone;
  });

/** The eruption control; tappable but hidden until the heat stage completes. */
const createButton = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  placeTarget(scene, 'erupt', 'erupt-button', 8)
    .setVisible(false)
    .setInteractive({ useHandCursor: true });

/** The three draggable water drops in the right margin. */
const createWaterDrops = (scene: Phaser.Scene): Phaser.GameObjects.Image[] =>
  (['water-1', 'water-2', 'water-3'] as const).map((id) => {
    const drop = placeTarget(scene, 'water', id, 8).setVisible(false);
    makeDraggable(drop);
    return drop;
  });

/** Twelve pre-created celebration rectangles. */
const createConfetti = (scene: Phaser.Scene): Phaser.GameObjects.Rectangle[] =>
  Array.from({ length: CONFETTI_COUNT }, (_, index) =>
    scene.add
      .rectangle(VOLCANO_WIDTH / 2, 300, 20, 12, CONFETTI_COLORS[index % CONFETTI_COLORS.length])
      .setDepth(20)
      .setVisible(false),
  );

/** Creates the static scene and every effect object, all invisible until used. */
export const createVolcanoArt = (scene: Phaser.Scene): VolcanoArt => {
  createScenery(scene);
  const targets = createTargetImages(scene);
  const stones = createStones(scene);
  const button = createButton(scene);
  const waterDrops = createWaterDrops(scene);
  const confetti = createConfetti(scene);

  targets.flower.setInteractive({ useHandCursor: true });

  return {
    byTarget: {
      'stone-1': stones[0],
      'stone-2': stones[1],
      'stone-3': stones[2],
      magma: targets.magma,
      'erupt-button': button,
      'water-1': waterDrops[0],
      'water-2': waterDrops[1],
      'water-3': waterDrops[2],
      lava: targets.lava,
      rock: targets.rock,
      flower: targets.flower,
      smoke: targets.smoke,
    },
    stones,
    waterDrops,
    confetti,
  };
};