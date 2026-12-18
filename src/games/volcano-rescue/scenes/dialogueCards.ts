/**
 * The story dialogue card: a speaker's portrait plus a pictogram bubble.
 *
 * The card renders no text at all (BR-RESCUE-19). Every line is spoken by the
 * story kit through `host.guide.say`, which also renders the bilingual display
 * and mother text and keeps the replay bubble available; this module only
 * gives the spoken line a face — the matching portrait and one picture that
 * says what the line is about. Both the portraits and the bubble are created
 * once when the scene builds its story UI, never from an `update()` tick.
 *
 * Showing and hiding use a short fade even under reduced motion: a fade is a
 * functional appearance change, not decorative motion (BR-RESCUE-18).
 */

import type Phaser from 'phaser';

import { fitArtInBox } from '../../../platform/contract';
import {
  PICTURE_ART,
  PORTRAIT_ART,
  PORTRAIT_IDS,
  lookFor,
  type DialogueLineId,
  type DialoguePortraitId,
  type DialoguePictureId,
} from './dialogueLooks';

/** Paint order: portraits under the bubble, the picture above it. */
const PORTRAIT_DEPTH = 9;
const BUBBLE_DEPTH = 10;
const PICTURE_DEPTH = 11;

/** The authored portrait frame, beside the bubble at the left of the stage. */
export const DIALOGUE_PORTRAIT_BOX = { width: 220, height: 264 } as const;
const PORTRAIT_ANCHOR = { x: 220, y: 300 } as const;
/** The bubble hangs in the free band between the strip and the controls. */
const BUBBLE = { x: 380, y: 216, width: 190, height: 150 } as const;
const BUBBLE_RADIUS = 22;
const BUBBLE_COLOR = 0xfff6df;
const BUBBLE_STROKE = 0x3b2a1f;
const BUBBLE_STROKE_WIDTH = 5;
/** The tail points back at the portrait's chin. */
const TAIL_POINTS = { baseX: 380, left: 262, right: 300, tipX: 350, tipY: 282 } as const;

/** The largest pictogram inside the bubble, in design pixels. */
const PICTURE_BOX = { width: 96, height: 96 } as const;

/** One short, functional fade for every show and hide. */
const FADE_MS = 180;

/** Anything the card fades as one unit. */
type FadeTarget = Phaser.GameObjects.Graphics | Phaser.GameObjects.Image;

/** What the scene needs from the dialogue layer. */
export type DialogueCardsOptions = {
  scene: Phaser.Scene;
};

/** The card's two duties: present one authored line, and leave the stage. */
export type DialogueCards = {
  /**
   * Shows the line's portrait and picture.
   *
   * The line itself is not spoken here: the story kit already dispatches each
   * machine `say` effect through `host.guide.say`, so speaking again would
   * double every line.
   */
  show(lineId: DialogueLineId): void;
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
    TAIL_POINTS.baseX,
    TAIL_POINTS.left,
    TAIL_POINTS.baseX,
    TAIL_POINTS.right,
    TAIL_POINTS.tipX,
    TAIL_POINTS.tipY,
  );
  bubble.lineStyle(BUBBLE_STROKE_WIDTH, BUBBLE_STROKE, 1);
  bubble.beginPath();
  bubble.moveTo(TAIL_POINTS.baseX, TAIL_POINTS.left);
  bubble.lineTo(TAIL_POINTS.tipX, TAIL_POINTS.tipY);
  bubble.lineTo(TAIL_POINTS.baseX, TAIL_POINTS.right);
  bubble.strokePath();
  return bubble;
};

/** The bubble's pictogram, hidden until the first line is presented. */
const createPicture = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  scene.add
    .image(BUBBLE.x + BUBBLE.width / 2, BUBBLE.y + BUBBLE.height / 2, PICTURE_ART.animals.texture)
    .setDepth(PICTURE_DEPTH)
    .setVisible(false);

/** Creates every portrait hidden at the authored anchor, fitted to its frame. */
const createPortraits = (
  scene: Phaser.Scene,
): Record<DialoguePortraitId, Phaser.GameObjects.Image> => {
  const portraits = {} as Record<DialoguePortraitId, Phaser.GameObjects.Image>;

  for (const id of PORTRAIT_IDS) {
    const spec = PORTRAIT_ART[id];
    const size = fitArtInBox(spec, DIALOGUE_PORTRAIT_BOX);
    portraits[id] = scene.add
      .image(PORTRAIT_ANCHOR.x, PORTRAIT_ANCHOR.y, spec.texture)
      .setDisplaySize(size.width, size.height)
      .setDepth(PORTRAIT_DEPTH)
      .setVisible(false);
  }
  return portraits;
};

/** Swaps the pictogram to the line's picture at its undistorted size. */
const applyPicture = (
  picture: Phaser.GameObjects.Image,
  pictureId: DialoguePictureId,
): void => {
  const spec = PICTURE_ART[pictureId];
  const size = fitArtInBox(spec, PICTURE_BOX);
  picture.setTexture(spec.texture).setDisplaySize(size.width, size.height);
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
  const { scene } = options;
  const bubble = createBubble(scene);
  const picture = createPicture(scene);
  const portraits = createPortraits(scene);
  let visible = false;
  let currentPortrait: DialoguePortraitId | null = null;

  const show = (lineId: DialogueLineId): void => {
    const look = lookFor(lineId);
    const previous = currentPortrait;
    currentPortrait = look.portrait;

    if (previous !== null && previous !== look.portrait) {
      portraits[previous].setVisible(false).setAlpha(0);
    }
    const portrait = portraits[look.portrait];
    scene.tweens.killTweensOf([bubble, picture, portrait]);
    applyPicture(picture, look.picture);

    if (visible) {
      // Consecutive lines swap the face and picture without re-fading.
      portrait.setVisible(true).setAlpha(1);
      bubble.setVisible(true).setAlpha(1);
      picture.setVisible(true).setAlpha(1);
      return;
    }
    visible = true;
    fadeIn(scene, [bubble, picture, portrait]);
  };

  const hide = (): void => {
    if (!visible) {
      return;
    }
    visible = false;
    const portrait = currentPortrait === null ? [] : [portraits[currentPortrait]];
    currentPortrait = null;
    fadeOut(scene, [bubble, picture, ...portrait]);
  };

  return { show, hide };
};