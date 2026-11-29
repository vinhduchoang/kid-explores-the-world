/**
 * Restores the opening Volcano picture for a replay.
 *
 * Every effect is hidden, the pump and water drops return home, the tube is
 * empty, the chamber is dim, and the river is dry again. Existing objects are
 * reused, so a replay starts from exactly the pose of the first play without
 * re-creating the scene (CK-33).
 */

import type Phaser from 'phaser';

import { artScale } from '../../../platform/contract';
import { TARGET_RECTS, type VolcanoTargetId } from '../content/targets';
import { resetAmbientVisuals } from './ambientVisuals';
import { setDragEnabled } from './art';
import { resetCoolingVisuals } from './coolingEffects';
import { resetEruptionVisuals } from './eruptionEffects';
import { stopPressureSuspense } from './pressureVisuals';
import type { VolcanoStageKit } from './stageKit';

/** The centre of a declared rect, in game-space pixels. */
const centreOf = (id: VolcanoTargetId): { x: number; y: number } => {
  const rect = TARGET_RECTS[id];
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
};

/** Puts one sprite back at its authored target, at full size and opacity. */
const resetSprite = (sprite: Phaser.GameObjects.Image, id: VolcanoTargetId): void => {
  const target = centreOf(id);
  sprite.setPosition(target.x, target.y).setScale(artScale(1)).setAlpha(1);
};

/** Restores every scene object and disables the water drags. */
export const resetVisuals = (kit: VolcanoStageKit): void => {
  const { scene, art } = kit;

  stopPressureSuspense(kit);
  scene.tweens.killTweensOf([
    ...Object.values(art.byTarget),
    ...art.waterDrops,
    art.cutaway,
    art.gaugeFrame,
    art.pressureFill,
    art.chamberGlow,
    ...art.bubbles,
    art.smoke,
    ...art.fountains,
    ...art.steamPuffs,
    art.rock,
    ...art.confetti,
  ]);

  const pump = art.byTarget.pump;
  resetSprite(pump, 'pump');
  pump.setVisible(true);

  art.waterDrops.forEach((drop, index) => {
    resetSprite(drop, `water-${index + 1}` as VolcanoTargetId);
    drop.setVisible(false);
    setDragEnabled(drop, false);
  });

  const river = art.byTarget.lava;
  resetSprite(river, 'lava');
  river.setVisible(false).clearTint();

  const flower = art.byTarget.flower;
  resetSprite(flower, 'flower');
  flower.setVisible(false);

  art.pressureFill.setScale(1, 0);
  art.gaugeFrame.setScale(1);
  art.chamberGlow.setAlpha(0.12);
  art.bubbleCursor = 0;
  art.bubbles.forEach((bubble) => {
    bubble.setVisible(false).setAlpha(1).setScale(1);
  });

  art.smoke.setVisible(false).setAlpha(1).setScale(artScale(1));
  art.fountains.forEach((fountain) => {
    fountain.setVisible(false).setAlpha(1).setScale(artScale(1));
  });
  art.steamPuffs.forEach((puff) => {
    puff.setVisible(false).setAlpha(1).setScale(1);
  });
  art.rock.setVisible(false).setAlpha(1).setScale(artScale(1));

  art.confetti.forEach((piece) => {
    piece.setVisible(false).setAlpha(1).setScale(1).setAngle(0);
  });

  // The new pools own their own teardown; ambient glow loops intentionally
  // keep running across a replay, so they are not in the kill list above.
  resetEruptionVisuals(kit);
  resetCoolingVisuals(kit);
  resetAmbientVisuals(kit);
};