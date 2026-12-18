/**
 * The one picture-goal cell shared by the quest strip and the resume recap.
 *
 * Both surfaces show the same three pictures with the same stamped seal
 * (BR-RESCUE-04, BR-RESCUE-11), so the picture fit and the stamp are built here
 * once instead of drifting between two scene modules (CK-24). Everything is
 * created when the scene builds its story UI — nothing here runs per frame.
 *
 * A goal picture is art with no letters: the child reads progress from the
 * picture and from the seal's shape, never from text or from colour alone
 * (BR-RESCUE-19).
 *
 * The seal policy — size constants, the pop/fade decision, and the stamped/
 * visible bookkeeping — is single-owned in `src/platform/contract/questStamp.ts`.
 * The Phaser-bound drawing below is the one deliberate game-local duplicate of
 * Shadow Puppet's `questPictures.ts`: games may not import one another and the
 * contract cannot host a framework. This is the recorded ADR-1 exception —
 * see the Volcano Rescue design doc, section
 * "Game-local shell — the recorded ADR-1 exception".
 */

import type Phaser from 'phaser';

import { createQuestStamp, fitArtInBox, GOAL_CELL, GOAL_STAMP } from '../../../platform/contract';
import type { QuestPicture } from '../questState';
import { PICTURE_ART, type DialoguePictureId, type StoryArt } from './dialogueLooks';

/** The named 120 px picture-goal size shared by the strip and the recap. */
export const GOAL_CELL_SIZE = GOAL_CELL.size;

/** The largest picture that fits one goal cell, in design pixels. */
const PICTURE_BOX = GOAL_CELL.pictureBox;

/**
 * The picture is lifted slightly so a stamped seal covers its corner, not its
 * middle: the child must still be able to read what the goal was.
 */
const PICTURE_LIFT = GOAL_CELL.pictureLift;

/** The story picture that draws each semantic goal picture. */
const GOAL_PICTURES: Readonly<Record<QuestPicture, DialoguePictureId>> = {
  animals: 'animals',
  truck: 'truck',
  lava: 'lava',
};

/** The shipped art of one goal picture; the recap and the strip agree on it. */
export const goalPictureArt = (picture: QuestPicture): StoryArt =>
  PICTURE_ART[GOAL_PICTURES[picture]];

/** Where one goal cell lives and which motion budget it may use. */
export type GoalPictureOptions = {
  /** The cell centre in design pixels. */
  x: number;
  y: number;
  /** Paint order; the seal draws one layer above the picture. */
  depth: number;
  /** Reduced motion keeps the seal's fade but drops its pop. */
  reducedMotion: boolean;
};

/** A rendered goal picture plus its stamp and visibility controls. */
export type GoalPicture = {
  /** Shows or hides the earned seal; repeating a value is a no-op. */
  setStamped(stamped: boolean): void;
  /** Shows or hides the picture and its seal as one unit. */
  setVisible(visible: boolean): void;
  /** True while the picture is drawn (the recap-leak bridge observable). */
  isVisible(): boolean;
};

/** Creates the gold seal with its dark check mark, centred on the given point. */
const createStamp = (
  scene: Phaser.Scene,
  x: number,
  y: number,
): Phaser.GameObjects.Container => {
  const disc = scene.add
    .circle(0, 0, GOAL_STAMP.radius, GOAL_STAMP.gold)
    .setStrokeStyle(GOAL_STAMP.stroke, GOAL_STAMP.ink, 1);
  const check = scene.add.graphics();
  check.lineStyle(GOAL_STAMP.checkWidth, GOAL_STAMP.ink, 1);
  check.beginPath();
  const [first, ...rest] = GOAL_STAMP.checkPath;
  check.moveTo(first.x, first.y);
  for (const point of rest) {
    check.lineTo(point.x, point.y);
  }
  check.strokePath();

  return scene.add.container(x, y, [disc, check]).setVisible(false);
};

/** Reveals the seal: a pop, or only a fade under reduced motion. */
const revealStamp = (
  scene: Phaser.Scene,
  stamp: Phaser.GameObjects.Container,
): ((pop: boolean) => void) => {
  const tweens = scene.tweens;
  return (pop): void => {
    tweens.killTweensOf(stamp);
    stamp.setVisible(true);
    if (pop) {
      stamp.setAlpha(1).setScale(GOAL_STAMP.popFrom);
      tweens.add({
        targets: stamp,
        scaleX: 1,
        scaleY: 1,
        duration: GOAL_STAMP.popMs,
        ease: 'Back.easeOut',
      });
      return;
    }
    stamp.setAlpha(0).setScale(1);
    tweens.add({
      targets: stamp,
      alpha: 1,
      duration: GOAL_STAMP.fadeMs,
      ease: 'Quad.easeOut',
    });
  };
};

/** Hides an unearned seal, stopping any pop or fade still running. */
const hideStamp = (scene: Phaser.Scene, stamp: Phaser.GameObjects.Container): void => {
  scene.tweens.killTweensOf(stamp);
  stamp.setVisible(false);
};

/**
 * Creates one goal cell: its picture and its hidden stamp.
 *
 * The caller places the cell and owns the panel behind it, so the strip's
 * compact cells and the recap's row share the exact same picture.
 */
export const createGoalPicture = (
  scene: Phaser.Scene,
  picture: QuestPicture,
  options: GoalPictureOptions,
): GoalPicture => {
  const art = goalPictureArt(picture);
  const size = fitArtInBox(art, PICTURE_BOX);
  const pictureImage = scene.add
    .image(options.x, options.y - PICTURE_LIFT, art.texture)
    .setDisplaySize(size.width, size.height)
    .setDepth(options.depth);

  const stamp = createStamp(
    scene,
    options.x + GOAL_CELL_SIZE / 2 - GOAL_STAMP.inset,
    options.y + GOAL_CELL_SIZE / 2 - GOAL_STAMP.inset,
  ).setDepth(options.depth + 1);

  return createQuestStamp({
    reducedMotion: options.reducedMotion,
    show: revealStamp(scene, stamp),
    hide: () => hideStamp(scene, stamp),
    setPictureVisible: (visible) => pictureImage.setVisible(visible),
    isPictureVisible: () => pictureImage.visible,
  });
};