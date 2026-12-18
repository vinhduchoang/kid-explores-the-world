/**
 * Cô Đèn's game-local dialogue card: a portrait pose plus a pictogram bubble.
 *
 * The card renders no text at all (HR-2). Every line the story says is spoken
 * by the story kit through `host.guide.say`; this module only gives the spoken
 * line a face — the matching portrait pose and one picture that says what the
 * line is about. Both objects are created once in the scene's `create` phase
 * and are never built from an `update()` tick.
 *
 * Showing and hiding use a short fade, which the brief keeps even under reduced
 * motion: a fade is not decorative motion (BR-SHADOW-12).
 */

import Phaser from 'phaser';

import { fitArtInBox } from '../../../platform/contract';
import type { ShadowLineId } from '../content/lines';
import type { FestivalArt } from './art';
import { lookFor } from './dialogueLooks';
import { FESTIVAL_TEXTURES, type FestivalTextureKey } from './textures';

/** Story-UI paint order: above the cast (depth 9) and beside the quest strip. */
const BUBBLE_DEPTH = 10;
const PICTURE_DEPTH = 11;

/** The bubble hangs in the free band under the portrait, above the top rail. */
const BUBBLE = { x: 394, y: 244, width: 356, height: 64 } as const;
const BUBBLE_RADIUS = 20;
const BUBBLE_COLOR = 0xfff6df;
const BUBBLE_STROKE = 0x3b2a1f;
const BUBBLE_STROKE_WIDTH = 5;

/** The tail points back up at the portrait's chin. */
const TAIL_POINTS = { left: 446, right: 486, baseY: 246, tipY: 226 } as const;

/** The largest picture inside the bubble, in design pixels. */
const PICTURE_BOX = { width: 52, height: 52 } as const;

/** One short, allowed fade for every show and hide. */
const FADE_MS = 180;

/** Anything the card fades as one unit. */
type FadeTarget = Phaser.GameObjects.Graphics | Phaser.GameObjects.Image;

/** What the scene needs from the card layer. */
export type DialogueCardsOptions = {
  scene: Phaser.Scene;
  /** The pre-created portrait poses; the card only shows and hides them. */
  art: FestivalArt;
};

/** The card's two duties: present one authored line, and leave the stage. */
export type DialogueCards = {
  /**
   * Shows the line's pose and picture.
   *
   * The line itself is not spoken here: the story kit already dispatches each
   * machine `say` effect through `host.guide.say`, so speaking again would
   * double every line.
   */
  show(lineId: ShadowLineId): void;
  /** Fades the card and the portrait out; safe when already hidden. */
  hide(): void;
};

/** The bubble's back panel with its tail, hidden until a line is presented. */
const createBubble = (scene: Phaser.Scene): Phaser.GameObjects.Graphics => {
  const bubble = scene.add.graphics().setDepth(BUBBLE_DEPTH).setVisible(false);
  bubble.fillStyle(BUBBLE_COLOR, 1);
  bubble.fillRoundedRect(BUBBLE.x, BUBBLE.y, BUBBLE.width, BUBBLE.height, BUBBLE_RADIUS);
  bubble.lineStyle(BUBBLE_STROKE_WIDTH, BUBBLE_STROKE, 1);
  bubble.strokeRoundedRect(BUBBLE.x, BUBBLE.y, BUBBLE.width, BUBBLE.height, BUBBLE_RADIUS);
  bubble.fillStyle(BUBBLE_COLOR, 1);
  bubble.fillTriangle(
    TAIL_POINTS.left,
    TAIL_POINTS.baseY,
    TAIL_POINTS.right,
    TAIL_POINTS.baseY,
    (TAIL_POINTS.left + TAIL_POINTS.right) / 2,
    TAIL_POINTS.tipY,
  );
  bubble.lineStyle(BUBBLE_STROKE_WIDTH, BUBBLE_STROKE, 1);
  bubble.beginPath();
  bubble.moveTo(TAIL_POINTS.left, TAIL_POINTS.baseY);
  bubble.lineTo((TAIL_POINTS.left + TAIL_POINTS.right) / 2, TAIL_POINTS.tipY);
  bubble.lineTo(TAIL_POINTS.right, TAIL_POINTS.baseY);
  bubble.strokePath();
  return bubble;
};

/** The bubble's pictogram, hidden until the first line is presented. */
const createPicture = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  scene.add
    .image(BUBBLE.x + BUBBLE.width / 2, BUBBLE.y + BUBBLE.height / 2, 'screen-face')
    .setDisplaySize(PICTURE_BOX.width, PICTURE_BOX.height)
    .setDepth(PICTURE_DEPTH)
    .setVisible(false);

/** Swaps the pictogram to the line's picture at its undistorted size. */
const applyPicture = (
  picture: Phaser.GameObjects.Image,
  texture: FestivalTextureKey,
): void => {
  const size = fitArtInBox(FESTIVAL_TEXTURES[texture], PICTURE_BOX);
  picture.setTexture(texture).setDisplaySize(size.width, size.height);
};

/** Fades a hidden set in; the scene's tweens own the completion. */
const fadeIn = (scene: Phaser.Scene, targets: readonly FadeTarget[]): void => {
  for (const target of targets) {
    target.setVisible(true).setAlpha(0);
  }
  scene.tweens.add({ targets, alpha: 1, duration: FADE_MS, ease: 'Quad.easeOut' });
};

/** Fades a visible set out, then hides it. */
const fadeOut = (scene: Phaser.Scene, targets: readonly FadeTarget[]): void => {
  scene.tweens.killTweensOf(targets);
  scene.tweens.add({
    targets,
    alpha: 0,
    duration: FADE_MS,
    ease: 'Quad.easeOut',
    onComplete: () => {
      for (const target of targets) {
        target.setVisible(false);
      }
    },
  });
};

/** Builds the dialogue card and returns its present/hide hooks. */
export const createDialogueCards = (options: DialogueCardsOptions): DialogueCards => {
  const { scene, art } = options;
  const bubble = createBubble(scene);
  const picture = createPicture(scene);
  let visible = false;

  const show = (lineId: ShadowLineId): void => {
    const look = lookFor(lineId);
    const activePortrait = art.portraits[look.pose];
    const otherPortrait = art.portraits[look.pose === 'worried' ? 'happy' : 'worried'];
    scene.tweens.killTweensOf([bubble, picture, activePortrait, otherPortrait]);
    otherPortrait.setVisible(false).setAlpha(0);
    applyPicture(picture, look.picture);

    if (visible) {
      activePortrait.setVisible(true).setAlpha(1);
      bubble.setVisible(true).setAlpha(1);
      picture.setVisible(true).setAlpha(1);
      return;
    }
    visible = true;
    fadeIn(scene, [bubble, picture, activePortrait]);
  };

  const hide = (): void => {
    if (!visible) {
      return;
    }
    visible = false;
    fadeOut(scene, [bubble, picture, art.portraits.worried, art.portraits.happy]);
  };

  return { show, hide };
};