/**
 * The one picture-goal cell shared by the quest strip and the resume recap.
 *
 * Both surfaces show the same three pictures with the same stamped seal
 * (BR-SHADOW-04), so the picture fit and the stamp are built here once instead
 * of drifting between two scene modules (CK-6). Everything is created when the
 * scene's `create` phase builds the story UI — nothing here runs per frame.
 *
 * A goal picture is art with no letters: the child reads progress from the
 * picture and from the seal's shape, never from text or from colour alone.
 */

import Phaser from 'phaser';

import type { QuestPicture } from '../questState';
import { fitPicture } from './fitPicture';
import type { FestivalTextureKey } from './textures';

/** The named 120 px picture-goal size shared by the strip and the recap (HR-10). */
export const GOAL_CELL_SIZE = 120;

/** The largest picture that fits one goal cell, in design pixels. */
const PICTURE_BOX = { width: 76, height: 60 } as const;

/**
 * The picture is lifted slightly so a stamped seal covers its corner, not its
 * middle: the child must still be able to read what the goal was.
 */
const PICTURE_LIFT = 6;

/** The seal sits at the cell's bottom-right corner, inside the 120 px cell. */
const STAMP_RADIUS = 20;
const STAMP_INSET = 24;
const STAMP_GOLD = 0xf7b32b;
const STAMP_INK = 0x3b2a1f;
const STAMP_STROKE = 3;
const STAMP_CHECK_WIDTH = 5;
const STAMP_POP_FROM = 0.55;
const STAMP_POP_MS = 260;
const STAMP_FADE_MS = 200;

/** The shipped texture that draws each semantic goal picture. */
const PICTURE_TEXTURES: Readonly<Record<QuestPicture, FestivalTextureKey>> = {
  screen: 'screen-face',
  rack: 'puppet-rack',
  bell: 'bell',
};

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
    .circle(0, 0, STAMP_RADIUS, STAMP_GOLD)
    .setStrokeStyle(STAMP_STROKE, STAMP_INK, 1);
  const check = scene.add.graphics();
  check.lineStyle(STAMP_CHECK_WIDTH, STAMP_INK, 1);
  check.beginPath();
  check.moveTo(-8, 0);
  check.lineTo(-2, 7);
  check.lineTo(9, -8);
  check.strokePath();

  return scene.add.container(x, y, [disc, check]).setVisible(false);
};

/** Pops the seal into place; reduced motion replaces the pop with a fade. */
const showStamp = (
  scene: Phaser.Scene,
  stamp: Phaser.GameObjects.Container,
  reducedMotion: boolean,
): void => {
  scene.tweens.killTweensOf(stamp);
  stamp.setVisible(true);
  if (reducedMotion) {
    stamp.setAlpha(0).setScale(1);
    scene.tweens.add({ targets: stamp, alpha: 1, duration: STAMP_FADE_MS, ease: 'Quad.easeOut' });
    return;
  }
  stamp.setAlpha(1).setScale(STAMP_POP_FROM);
  scene.tweens.add({
    targets: stamp,
    scaleX: 1,
    scaleY: 1,
    duration: STAMP_POP_MS,
    ease: 'Back.easeOut',
  });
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
 * compact cells and the recap's larger card share the exact same picture.
 */
export const createGoalPicture = (
  scene: Phaser.Scene,
  picture: QuestPicture,
  options: GoalPictureOptions,
): GoalPicture => {
  const texture = PICTURE_TEXTURES[picture];
  const size = fitPicture(texture, PICTURE_BOX);
  const pictureImage = scene.add
    .image(options.x, options.y - PICTURE_LIFT, texture)
    .setDisplaySize(size.width, size.height)
    .setDepth(options.depth);

  const stamp = createStamp(
    scene,
    options.x + GOAL_CELL_SIZE / 2 - STAMP_INSET,
    options.y + GOAL_CELL_SIZE / 2 - STAMP_INSET,
  ).setDepth(options.depth + 1);

  let stamped = false;
  let visible = true;

  const applyStamp = (): void => {
    if (visible && stamped) {
      showStamp(scene, stamp, options.reducedMotion);
      return;
    }
    hideStamp(scene, stamp);
  };

  return {
    setStamped: (next) => {
      if (next === stamped) {
        return;
      }
      stamped = next;
      applyStamp();
    },
    setVisible: (next) => {
      if (next === visible) {
        return;
      }
      visible = next;
      pictureImage.setVisible(next);
      applyStamp();
    },
    isVisible: () => pictureImage.visible,
  };
};