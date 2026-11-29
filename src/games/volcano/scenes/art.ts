/**
 * Every Volcano Lab scene object, created once in the scene's `create` phase
 * (CK-33).
 *
 * Sprites are placed from the same `TARGET_RECTS` the guide resolves, so what
 * the child sees and what the guide pulses are one geometry. The chamber set
 * (glow, bubbles), the pressure tube, the eruption jets, and the steam are
 * scenery extras: they are pre-created here and only mutated by the stage
 * effects, never constructed during play. The motion extras follow the same
 * rule: glows, wisps, smoke puffs, embers, lava bombs, path followers, the
 * flash, the cooled river, and the dust are all fixed pools.
 */

import Phaser from 'phaser';

import { TARGET_RECTS, type VolcanoTargetId } from '../content/targets';
import { VOLCANO_HEIGHT, VOLCANO_WIDTH } from '../designSurface';
import {
  BOMB_SPECS,
  BUBBLE_POOL_SIZE,
  CHANNEL_FOLLOWER_PHASES,
  CHANNEL_PATH,
  CONDUIT_WISP_HOMES,
  CRATER_WISP_OFFSETS,
  EMBER_SPECS,
  RIVER_FOLLOWER_PHASES,
  RIVER_PATH,
  SMOKE_PUFF_SPECS,
  STEAM_POOL_SIZE,
  type PathSpec,
} from './motion';
import { TEXTURES } from './textures';

/** The cutaway art's placement; it is scenery, not a guide target. */
export const VOLCANO_RECT = { x: 140, y: 40, width: 1040, height: 680 } as const;

/** The crater vent on the cutaway, in game-space pixels. */
export const CRATER_CENTRE = { x: 582, y: 176 } as const;

/** The magma chamber in the volcano's root, in game-space pixels. */
export const CHAMBER_CENTRE = { x: 620, y: 430 } as const;

/** The deep magma source at the bottom of the cutaway. */
const MAGMA_SOURCE_CENTRE = { x: 620, y: 682 } as const;

/** The pressure tube's authored box, standing above the pump and bubble. */
export const GAUGE_RECT = { x: 320, y: 360, width: 40, height: 200 } as const;

/** Where the eruption jets and the cooled rock sit. */
const FOUNTAIN_OFFSETS = [-16, 30] as const;
const ROCK_POSITION = { x: 880, y: 430 } as const;

/** Warm confetti colours from the shared palette. */
const CONFETTI_COLORS = [0xffd166, 0xef476f, 0x06d6a0, 0x118ab2, 0xf78c6b] as const;

/** Enough pieces for a cheerful burst without a heavy draw list. */
const CONFETTI_COUNT = 12;

/** The continuous magma layers that stay alive for the whole mount. */
export type VolcanoAmbientArt = {
  chamberPulse: Phaser.GameObjects.Ellipse;
  sourceGlow: Phaser.GameObjects.Ellipse;
  conduitWisps: Phaser.GameObjects.Ellipse[];
  craterWisps: Phaser.GameObjects.Image[];
};

/** The one-shot and looping eruption layers. */
export type VolcanoEruptionArt = {
  smokePuffs: Phaser.GameObjects.Image[];
  embers: Phaser.GameObjects.Ellipse[];
  lavaBombs: Phaser.GameObjects.Ellipse[];
  channelFollowers: Phaser.GameObjects.PathFollower[];
  riverFollowers: Phaser.GameObjects.PathFollower[];
  flash: Phaser.GameObjects.Rectangle;
};

/** The cooling layers laid over the surface river. */
export type VolcanoCoolingArt = {
  cooledRiver: Phaser.GameObjects.Image;
  dustPuffs: Phaser.GameObjects.Ellipse[];
};

/** The motion extras, grouped by the lifecycle that owns them. */
export type VolcanoMotionArt = {
  ambient: VolcanoAmbientArt;
  eruption: VolcanoEruptionArt;
  cooling: VolcanoCoolingArt;
};

/** The scene objects the stage controllers share. */
export type VolcanoArt = {
  /** One sprite per declared guide target, keyed identically. */
  byTarget: Record<VolcanoTargetId, Phaser.GameObjects.Image>;
  waterDrops: Phaser.GameObjects.Image[];
  cutaway: Phaser.GameObjects.Image;
  gaugeFrame: Phaser.GameObjects.Rectangle;
  /** The orange fill; its y-scale is the pressure ratio, bottom anchored. */
  pressureFill: Phaser.GameObjects.Rectangle;
  chamberGlow: Phaser.GameObjects.Ellipse;
  /** The fixed bubble pool; `bubbleCursor` round-robins the next emission. */
  bubbles: Phaser.GameObjects.Ellipse[];
  bubbleCursor: number;
  smoke: Phaser.GameObjects.Image;
  fountains: Phaser.GameObjects.Image[];
  steamPuffs: Phaser.GameObjects.Ellipse[];
  rock: Phaser.GameObjects.Image;
  /** Pre-created celebration pieces; visibility is toggled, never re-created. */
  confetti: Phaser.GameObjects.Rectangle[];
  /** Ambient, eruption and cooling extras, all pre-created. */
  motion: VolcanoMotionArt;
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

/** Makes a water drop follow the pointer. */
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
const createScenery = (scene: Phaser.Scene): Phaser.GameObjects.Image => {
  scene.add
    .rectangle(VOLCANO_WIDTH / 2, VOLCANO_HEIGHT / 2, VOLCANO_WIDTH, VOLCANO_HEIGHT, 0xfde7c4)
    .setDepth(0);
  scene.add.ellipse(VOLCANO_WIDTH / 2, 660, VOLCANO_WIDTH, 170, 0xe3c99b).setDepth(1);

  const point = centreOf(VOLCANO_RECT);
  return scene.add
    .image(point.x, point.y, 'volcano')
    .setDisplaySize(VOLCANO_RECT.width, VOLCANO_RECT.height)
    .setDepth(2);
};

/** The glow inside the chamber and the fixed bubble pool above it. */
const createChamber = (
  scene: Phaser.Scene,
): { glow: Phaser.GameObjects.Ellipse; bubbles: Phaser.GameObjects.Ellipse[] } => {
  const glow = scene.add
    .ellipse(CHAMBER_CENTRE.x, CHAMBER_CENTRE.y, 190, 100, 0xff7a3c)
    .setAlpha(0.12)
    .setDepth(3);

  const bubbles = Array.from({ length: BUBBLE_POOL_SIZE }, (_, index) =>
    scene.add
      .ellipse(CHAMBER_CENTRE.x, CHAMBER_CENTRE.y, 16 + (index % 3) * 2, 16 + (index % 3) * 2, 0xffd166)
      .setStrokeStyle(3, 0xd9503f)
      .setDepth(3)
      .setVisible(false),
  );

  return { glow, bubbles };
};

/** The pressure tube: a cream vessel with a bottom-anchored orange fill. */
const createGauge = (
  scene: Phaser.Scene,
): { frame: Phaser.GameObjects.Rectangle; fill: Phaser.GameObjects.Rectangle } => {
  const frame = scene.add
    .rectangle(GAUGE_RECT.x, GAUGE_RECT.y, GAUGE_RECT.width, GAUGE_RECT.height, 0xfdf3e3)
    .setStrokeStyle(7, 0x3b2a1f)
    .setDepth(4);

  const fill = scene.add
    .rectangle(
      GAUGE_RECT.x,
      GAUGE_RECT.y + GAUGE_RECT.height / 2 - 6,
      GAUGE_RECT.width - 16,
      GAUGE_RECT.height - 12,
      0xff7a3c,
    )
    .setOrigin(0.5, 1)
    .setDepth(4);

  return { frame, fill };
};

/** The eruption's smoke, jets, and the cooling steam puffs. */
const createEruptionPieces = (
  scene: Phaser.Scene,
): {
  smoke: Phaser.GameObjects.Image;
  fountains: Phaser.GameObjects.Image[];
  steamPuffs: Phaser.GameObjects.Ellipse[];
} => {
  const smoke = scene.add
    .image(CRATER_CENTRE.x, CRATER_CENTRE.y - 60, 'smoke')
    .setDisplaySize(220, 220)
    .setDepth(8)
    .setVisible(false);

  const fountains = FOUNTAIN_OFFSETS.map((offset) =>
    scene.add
      .image(CRATER_CENTRE.x + offset, CRATER_CENTRE.y + 10, 'fountain')
      .setOrigin(0.5, 1)
      .setDisplaySize(140, 260)
      .setDepth(7)
      .setVisible(false),
  );

  const steamPuffs = Array.from({ length: STEAM_POOL_SIZE }, () =>
    scene.add.ellipse(0, 0, 38, 24, 0xfff8ee).setDepth(7).setVisible(false),
  );

  return { smoke, fountains, steamPuffs };
};

/** The three draggable water drops in the right margin. */
const createWaterDrops = (scene: Phaser.Scene): Phaser.GameObjects.Image[] =>
  (['water-1', 'water-2', 'water-3'] as const).map((id) => {
    const drop = placeTarget(scene, 'water', id, 9).setVisible(false);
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

/** Builds the Phaser curve that traces one authored SVG path. */
const createPath = (spec: PathSpec): Phaser.Curves.Path => {
  const path = new Phaser.Curves.Path(spec.start.x, spec.start.y);
  for (const segment of spec.segments) {
    path.quadraticBezierTo(segment.to.x, segment.to.y, segment.control.x, segment.control.y);
  }
  return path;
};

/** Creates one hidden path follower per phase; all share the authored path. */
const createFollowers = (
  scene: Phaser.Scene,
  path: Phaser.Curves.Path,
  phases: readonly number[],
  width: number,
  height: number,
  depth: number,
): Phaser.GameObjects.PathFollower[] =>
  phases.map(() =>
    scene.add
      .follower(path, 0, 0, 'fountain')
      .setDisplaySize(width, height)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(depth)
      .setVisible(false),
  );

/** The continuous magma layers: two glows, conduit heat, and crater fumes. */
const createAmbientMotion = (scene: Phaser.Scene): VolcanoAmbientArt => {
  const chamberPulse = scene.add
    .ellipse(CHAMBER_CENTRE.x, CHAMBER_CENTRE.y, 150, 70, 0xffc145)
    .setAlpha(0.1)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(3);

  const sourceGlow = scene.add
    .ellipse(MAGMA_SOURCE_CENTRE.x, MAGMA_SOURCE_CENTRE.y, 260, 36, 0xff7a3c)
    .setAlpha(0.12)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(3);

  const conduitWisps = CONDUIT_WISP_HOMES.map((home) =>
    scene.add
      .ellipse(home.x, home.y, 10, 14, 0xffc145)
      .setAlpha(0.18)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(3)
      .setVisible(false),
  );

  const craterWisps = CRATER_WISP_OFFSETS.map(() =>
    scene.add
      .image(CRATER_CENTRE.x, CRATER_CENTRE.y, 'smoke')
      .setDisplaySize(220, 220)
      .setAlpha(0)
      .setDepth(8)
      .setVisible(false),
  );

  return { chamberPulse, sourceGlow, conduitWisps, craterWisps };
};

/** The eruption extras: puffs, embers, bombs, flow followers, and the flash. */
const createEruptionMotion = (scene: Phaser.Scene): VolcanoEruptionArt => {
  const smokePuffs = SMOKE_PUFF_SPECS.map(() =>
    scene.add
      .image(CRATER_CENTRE.x, CRATER_CENTRE.y - 60, 'smoke')
      .setDisplaySize(220, 220)
      .setDepth(8)
      .setVisible(false),
  );

  const embers = EMBER_SPECS.map((_, index) =>
    scene.add
      .ellipse(CRATER_CENTRE.x, CRATER_CENTRE.y, 10 + (index % 3) * 2, 10 + (index % 3) * 2, 0xffd166)
      .setStrokeStyle(2, 0xd9503f)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(9)
      .setVisible(false),
  );

  const lavaBombs = BOMB_SPECS.map((_, index) =>
    scene.add
      .ellipse(
        CRATER_CENTRE.x,
        CRATER_CENTRE.y,
        20 + (index % 3) * 2,
        20 + (index % 3) * 2,
        0xff7a3c,
      )
      .setStrokeStyle(3, 0xd9503f)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(9)
      .setVisible(false),
  );

  const channelFollowers = createFollowers(
    scene,
    createPath(CHANNEL_PATH),
    CHANNEL_FOLLOWER_PHASES,
    26,
    46,
    3,
  ).map((follower) => follower.setTint(0xffd166));
  const riverFollowers = createFollowers(
    scene,
    createPath(RIVER_PATH),
    RIVER_FOLLOWER_PHASES,
    24,
    42,
    6,
  ).map((follower) => follower.setTint(0xfff3c4));

  const flash = scene.add
    .rectangle(VOLCANO_WIDTH / 2, VOLCANO_HEIGHT / 2, 1400, 800, 0xfff3c4)
    .setAlpha(0)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(30)
    .setVisible(false);

  return { smokePuffs, embers, lavaBombs, channelFollowers, riverFollowers, flash };
};

/** The cooling layers: a cooled river copy and the rock's dust puffs. */
const createCoolingMotion = (scene: Phaser.Scene): VolcanoCoolingArt => {
  const cooledRiver = placeTarget(scene, 'river', 'lava', 5)
    .setTint(0x8a7466)
    .setAlpha(0)
    .setVisible(false);

  const dustPuffs = Array.from({ length: 4 }, () =>
    scene.add
      .ellipse(ROCK_POSITION.x, ROCK_POSITION.y, 30, 22, 0xd7d1c4)
      .setDepth(8)
      .setVisible(false),
  );

  return { cooledRiver, dustPuffs };
};

/** Creates the static scene and every effect object, all invisible until used. */
export const createVolcanoArt = (scene: Phaser.Scene): VolcanoArt => {
  const cutaway = createScenery(scene);
  const chamber = createChamber(scene);
  const gauge = createGauge(scene);
  const eruptionPieces = createEruptionPieces(scene);
  const river = placeTarget(scene, 'river', 'lava', 5).setVisible(false);
  const cooling = createCoolingMotion(scene);
  const pump = placeTarget(scene, 'pump', 'pump', 9);
  const flower = placeTarget(scene, 'flower', 'flower', 9).setVisible(false);
  const waterDrops = createWaterDrops(scene);
  const rock = scene.add
    .image(ROCK_POSITION.x, ROCK_POSITION.y, 'rock')
    .setDisplaySize(140, 140)
    .setDepth(8)
    .setVisible(false);
  const confetti = createConfetti(scene);
  const ambient = createAmbientMotion(scene);
  const eruption = createEruptionMotion(scene);

  pump.setInteractive({ useHandCursor: true });
  flower.setInteractive({ useHandCursor: true });

  return {
    byTarget: {
      pump,
      'water-1': waterDrops[0],
      'water-2': waterDrops[1],
      'water-3': waterDrops[2],
      lava: river,
      flower,
    },
    waterDrops,
    cutaway,
    gaugeFrame: gauge.frame,
    pressureFill: gauge.fill,
    chamberGlow: chamber.glow,
    bubbles: chamber.bubbles,
    bubbleCursor: 0,
    smoke: eruptionPieces.smoke,
    fountains: eruptionPieces.fountains,
    steamPuffs: eruptionPieces.steamPuffs,
    rock,
    confetti,
    motion: { ambient, eruption, cooling },
  };
};