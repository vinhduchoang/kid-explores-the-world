/**
 * The single creation pass for every Teach Cog display object (CK-33).
 *
 * Phaser loads the original SVGs in `preload` and `createTeachBoard` adds each
 * object exactly once. No phase controller calls `add.image`, `add.circle`, or
 * `add.triangle`: it only moves or shows objects this module already made, so
 * the play surface never allocates during play.
 */

import Phaser from 'phaser';

import { renderSurfaceSize, type GameHost } from '../../../platform/contract';
import type { BinId } from '../classifier';
import {
  BIN_TARGET_IDS,
  GUESS_PROBE_ASSET,
  TEACH_TOYS,
} from '../content/steps';
import { GAME_HEIGHT, GAME_WIDTH, TEACH_TARGETS, centerOf } from '../content/targets';

/** One live board: every object the lesson can show or move. */
export type TeachBoard = {
  toys: readonly Phaser.GameObjects.Image[];
  bins: Readonly<Record<BinId, Phaser.GameObjects.Image>>;
  guessToy: Phaser.GameObjects.Image;
  replayButton: Phaser.GameObjects.Container;
  cog: Phaser.GameObjects.Image;
};

/** Scene-local texture keys; one per authored file. */
const COG_TEXTURE = 'teach-cog-cog';
const GUESS_TEXTURE = 'teach-cog-guess';
const BIN_TEXTURES: Readonly<Record<BinId, string>> = {
  A: 'teach-cog-bin-red',
  B: 'teach-cog-bin-blue',
};

/** One texture key per toy so two toys can never share art by accident. */
export const toyTextureKey = (toyId: string): string => `teach-cog-${toyId}`;

/** The cog art is drawn slightly smaller than its target rect. */
const COG_DISPLAY = { width: 220, height: 275 };

/** Queue every board texture; called from the scene's `preload`. */
export const preloadTeachBoard = (scene: Phaser.Scene, host: GameHost): void => {
  scene.load.svg(COG_TEXTURE, host.assetUrl('cog-body.svg'), renderSurfaceSize(256, 320));
  scene.load.svg(BIN_TEXTURES.A, host.assetUrl('bin-red.svg'), renderSurfaceSize(256, 200));
  scene.load.svg(BIN_TEXTURES.B, host.assetUrl('bin-blue.svg'), renderSurfaceSize(256, 200));

  for (const toy of TEACH_TOYS) {
    scene.load.svg(
      toyTextureKey(toy.id),
      host.assetUrl(toy.asset),
      renderSurfaceSize(128, 128),
    );
  }
  scene.load.svg(GUESS_TEXTURE, host.assetUrl(GUESS_PROBE_ASSET), renderSurfaceSize(128, 128));
};

/** Draws the warm workbench backdrop; static scenery needs no cleanup. */
const drawBackdrop = (scene: Phaser.Scene): void => {
  scene.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xfff4e0);
  scene.add.rectangle(GAME_WIDTH / 2, 600, GAME_WIDTH, 240, 0xf3e0c0);
  scene.add.rectangle(GAME_WIDTH / 2, 560, GAME_WIDTH, 8, 0xdcc39a);
};

/** Places one image centred inside an authored rect and sizes it to that rect. */
const imageInTarget = (
  scene: Phaser.Scene,
  targetId: keyof typeof TEACH_TARGETS,
  texture: string,
): Phaser.GameObjects.Image => {
  const target = TEACH_TARGETS[targetId];
  const centre = centerOf(target);
  return scene.add
    .image(centre.x, centre.y, texture)
    .setDisplaySize(target.width, target.height);
};

/** Creates both bins, the four toys, the probe, the replay star, and Cog. */
export const createTeachBoard = (scene: Phaser.Scene): TeachBoard => {
  drawBackdrop(scene);

  const cog = scene.add
    .image(centerOf(TEACH_TARGETS.cog).x, centerOf(TEACH_TARGETS.cog).y, COG_TEXTURE)
    .setDisplaySize(COG_DISPLAY.width, COG_DISPLAY.height);
  scene.tweens.add({
    targets: cog,
    y: cog.y - 6,
    duration: 1400,
    ease: 'Sine.easeInOut',
    yoyo: true,
    repeat: -1,
  });

  const bins: Readonly<Record<BinId, Phaser.GameObjects.Image>> = {
    A: imageInTarget(scene, BIN_TARGET_IDS.A, BIN_TEXTURES.A),
    B: imageInTarget(scene, BIN_TARGET_IDS.B, BIN_TEXTURES.B),
  };

  const toys = TEACH_TOYS.map((toy, index) => {
    const image = imageInTarget(scene, toy.id, toyTextureKey(toy.id));
    image.setData('homeX', image.x);
    image.setData('homeY', image.y);
    image.setAlpha(index === 0 ? 1 : 0.55);
    return image;
  });

  const guessToy = imageInTarget(scene, 'guess-toy', GUESS_TEXTURE);
  guessToy.setData('homeX', guessToy.x);
  guessToy.setData('homeY', guessToy.y);
  guessToy.setVisible(false);

  const replayButton = createReplayButton(scene);

  return { toys, bins, guessToy, replayButton, cog };
};

/** A 160 px star button, created once and revealed only after the celebration. */
const createReplayButton = (scene: Phaser.Scene): Phaser.GameObjects.Container => {
  const target = TEACH_TARGETS.replay;
  const centre = centerOf(target);
  const button = scene.add.container(centre.x, centre.y);
  const ring = scene.add.circle(0, 0, 68, 0xffd166, 1).setStrokeStyle(6, 0x3b2a1f);
  const arrow = scene.add.triangle(8, 0, -18, -30, 36, 0, -18, 30, 0x3b2a1f, 1);

  button.add([ring, arrow]);
  button.setSize(target.width, target.height);
  button.setInteractive(
    new Phaser.Geom.Rectangle(-target.width / 2, -target.height / 2, target.width, target.height),
    Phaser.Geom.Rectangle.Contains,
  );
  button.setVisible(false);
  return button;
};