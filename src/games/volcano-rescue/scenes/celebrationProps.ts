/**
 * The pre-created celebration props and their authored placement.
 *
 * Every badge, sticker, returning animal, replanting flower, confetti star,
 * festival bread, and replay ring is made once here, hidden, when the scene
 * builds its story UI — never from an `update()` tick. The motion recipes in
 * `celebrationVisuals.ts` only show and move these objects, so creation and
 * motion stay separately readable.
 *
 * All placements are authored constants: no random source is chosen, and the
 * confetti offsets are derived from the index (BR-RESCUE-22).
 */

import type Phaser from 'phaser';

import { fitArtInBox, type PictureBox } from '../../../platform/contract';
import { TARGET_RECTS } from '../content/targets';
import { PICTURE_ART, PORTRAIT_ART, STORY_ART, type StoryArt } from './dialogueLooks';

/** Paint order: world props under the badge, the burst above everything. */
const PROP_DEPTH = 18;
const BADGE_DEPTH = 20;
const STICKER_DEPTH = 21;
const BURST_DEPTH = 22;

/** The Village Hero badge sits on its authored guide target. */
const BADGE_RECT = TARGET_RECTS['badge'];
const BADGE = {
  x: BADGE_RECT.x + BADGE_RECT.width / 2, y: BADGE_RECT.y + BADGE_RECT.height / 2,
};
const BADGE_BOX: PictureBox = { width: BADGE_RECT.width, height: BADGE_RECT.height };
const STICKER = { x: 900, y: 380, box: { width: 160, height: 160 } as PictureBox };

/** The returning animals settle at these spots, beside the badge. */
const ANIMAL_SPOTS = [
  { x: 760, y: 600, box: { width: 150, height: 135 }, art: STORY_ART.deer },
  { x: 900, y: 612, box: { width: 110, height: 110 }, art: STORY_ART.rabbit },
  { x: 1020, y: 590, box: { width: 140, height: 110 }, art: STORY_ART.birds },
] as const;

/** How far right the animals start their walk back in, in design pixels. */
export const ANIMAL_WALK_IN = 170;

/** Bác Chũi apologizes at the slope and replants flowers beside himself. */
const CHUI = { x: 300, y: 545, box: { width: 180, height: 216 } as PictureBox };
const FLOWER_SPOTS = [
  { x: 430, y: 560, box: { width: 80, height: 102 } as PictureBox },
  { x: 500, y: 590, box: { width: 60, height: 77 } as PictureBox },
];
/** The party's confetti fan: fixed offsets derived from each star's index. */
export const PARTY_CONFETTI = {
  x: 640,
  y: 240,
  count: 12,
  radius: 170,
  squash: 0.55,
} as const;

const BREAD_SPOTS = [
  { x: 560, y: 650 },
  { x: 610, y: 650 },
  { x: 660, y: 650 },
] as const;
const BREAD_COLOR = 0xd9a05b;
const BREAD_CRUST = 0x8a5a2b;
const GOLD = 0xffc94d;
const STAR_COLOR = 0xffd166;
const RING_RADIUS = 104;

/** One animal sprite with the authored x it walks back to. */
export type ReturningAnimal = { image: Phaser.GameObjects.Image; homeX: number };

/** The celebration objects created once per mount. */
export type CelebrationVisuals = {
  badge: Phaser.GameObjects.Image;
  badgeScale: number;
  sticker: Phaser.GameObjects.Image;
  stickerScale: number;
  animals: readonly ReturningAnimal[];
  bacChuiSorry: Phaser.GameObjects.Image;
  bacChuiHappy: Phaser.GameObjects.Image;
  flowers: readonly Phaser.GameObjects.Image[];
  confetti: readonly Phaser.GameObjects.Star[];
  bread: readonly Phaser.GameObjects.Ellipse[];
  starFlash: Phaser.GameObjects.Star;
  ring: Phaser.GameObjects.Arc;
};

/** An image fitted to its authored box, hidden until its beat plays. */
const fittedImage = (
  scene: Phaser.Scene,
  art: StoryArt,
  box: PictureBox,
  x: number,
  y: number,
  depth: number,
): Phaser.GameObjects.Image => {
  const size = fitArtInBox(art, box);
  return scene.add
    .image(x, y, art.texture)
    .setDisplaySize(size.width, size.height)
    .setDepth(depth)
    .setVisible(false);
};

/** Creates the badge, sticker, animals, replanting, party props, and ring. */
export const createCelebrationVisuals = (scene: Phaser.Scene): CelebrationVisuals => {
  const badge = fittedImage(scene, PICTURE_ART.badge, BADGE_BOX, BADGE.x, BADGE.y, BADGE_DEPTH);
  const sticker = fittedImage(
    scene, PICTURE_ART.sticker, STICKER.box, STICKER.x, STICKER.y, STICKER_DEPTH,
  );
  const animals = ANIMAL_SPOTS.map((spot) => ({
    image: fittedImage(scene, spot.art, spot.box, spot.x, spot.y, PROP_DEPTH),
    homeX: spot.x,
  }));
  const bacChuiSorry = fittedImage(
    scene, PORTRAIT_ART.bacChuiSorry, CHUI.box, CHUI.x, CHUI.y, PROP_DEPTH,
  );
  const bacChuiHappy = fittedImage(
    scene, PORTRAIT_ART.bacChui, CHUI.box, CHUI.x, CHUI.y, PROP_DEPTH,
  );
  const flowers = FLOWER_SPOTS.map((spot) =>
    fittedImage(scene, STORY_ART.flower, spot.box, spot.x, spot.y, PROP_DEPTH),
  );
  const confetti = Array.from({ length: PARTY_CONFETTI.count }, (_, index) =>
    scene.add
      .star(
        PARTY_CONFETTI.x,
        PARTY_CONFETTI.y,
        4,
        4,
        9,
        index % 2 === 0 ? GOLD : STAR_COLOR,
      )
      .setDepth(BURST_DEPTH)
      .setVisible(false),
  );
  const bread = BREAD_SPOTS.map((spot) =>
    scene.add
      .ellipse(spot.x, spot.y, 44, 26, BREAD_COLOR)
      .setStrokeStyle(3, BREAD_CRUST)
      .setDepth(PROP_DEPTH)
      .setVisible(false),
  );
  const starFlash = scene.add
    .star(BADGE.x, BADGE.y, 5, 26, 46, STAR_COLOR)
    .setDepth(BURST_DEPTH)
    .setVisible(false);
  const ring = scene.add
    .circle(BADGE.x, BADGE.y, RING_RADIUS)
    .setStrokeStyle(6, GOLD, 1)
    .setDepth(BADGE_DEPTH)
    .setVisible(false);

  return {
    badge,
    badgeScale: badge.scaleX,
    sticker,
    stickerScale: sticker.scaleX,
    animals,
    bacChuiSorry,
    bacChuiHappy,
    flowers,
    confetti,
    bread,
    starFlash,
    ring,
  };
};

/** Hides every celebration visual and stops its motion. */
export const hideCelebrationVisuals = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
): void => {
  const objects: Array<
    Phaser.GameObjects.Image | Phaser.GameObjects.Star | Phaser.GameObjects.Ellipse | Phaser.GameObjects.Arc
  > = [
    visuals.badge,
    visuals.sticker,
    visuals.bacChuiSorry,
    visuals.bacChuiHappy,
    visuals.starFlash,
    visuals.ring,
    ...visuals.animals.map((animal) => animal.image),
    ...visuals.flowers,
    ...visuals.bread,
    ...visuals.confetti,
  ];
  scene.tweens.killTweensOf(objects);
  for (const object of objects) {
    object.setVisible(false);
  }
};