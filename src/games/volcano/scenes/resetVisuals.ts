/**
 * Restores the opening Volcano picture for a replay.
 *
 * Every effect is hidden, every draggable stone and water drop returns home,
 * and the magma is dark again. Existing objects are reused, so a replay starts
 * from exactly the pose of the first play without re-creating the scene
 * (CK-33).
 */

import type Phaser from 'phaser';

import { TARGET_RECTS, type VolcanoTargetId } from '../content/targets';
import { setDragEnabled } from './art';
import type { VolcanoStageKit } from './stageKit';

/** The centre of a declared rect, in game-space pixels. */
const centreOf = (id: VolcanoTargetId): { x: number; y: number } => {
  const rect = TARGET_RECTS[id];
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
};

/** Puts one sprite back at its authored target, at full size and opacity. */
const resetSprite = (sprite: Phaser.GameObjects.Image, id: VolcanoTargetId): void => {
  const target = centreOf(id);
  sprite.setPosition(target.x, target.y).setScale(1).setAlpha(1);
};

/** Restores every scene object and disables both drag columns. */
export const resetVisuals = (kit: VolcanoStageKit): void => {
  const { scene, art } = kit;
  scene.tweens.killTweensOf([...Object.values(art.byTarget), ...art.confetti]);

  art.stones.forEach((stone, index) => {
    resetSprite(stone, `stone-${index + 1}` as VolcanoTargetId);
    stone.setVisible(true);
    setDragEnabled(stone, false);
  });

  art.waterDrops.forEach((drop, index) => {
    resetSprite(drop, `water-${index + 1}` as VolcanoTargetId);
    drop.setVisible(false);
    setDragEnabled(drop, false);
  });

  art.byTarget.magma.setTexture('magma1').setVisible(true).setScale(1).setAlpha(1);
  art.byTarget['erupt-button'].setVisible(false).setScale(1).setAlpha(1);
  art.byTarget.lava.setVisible(false).setScale(1).setAlpha(1).clearTint();
  art.byTarget.rock.setVisible(false).setScale(1).setAlpha(1);
  art.byTarget.flower.setVisible(false).setScale(1).setAlpha(1);
  art.byTarget.smoke.setVisible(false).setScale(1).setAlpha(1);

  art.confetti.forEach((piece) => {
    piece.setVisible(false).setAlpha(1).setScale(1).setAngle(0);
  });
};