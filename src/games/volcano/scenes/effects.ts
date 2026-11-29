/**
 * The Volcano Lab visual effects: stone absorption, eruption, and cooling.
 *
 * Every tween targets a scene object created in `create`; nothing is allocated
 * per frame (CK-33). Confetti and replay restoration live in their own modules
 * so this file stays limited to the three stage effects.
 */

import type Phaser from 'phaser';

import { TARGET_RECTS, type VolcanoTargetId } from '../content/targets';
import { lavaLevel, magmaLevel, WATER_DROPS_TO_COOL } from '../logic';
import type { VolcanoStageKit } from './stageKit';
import { burstConfetti } from './confetti';
import { magmaTexture } from './textures';

/** Where the eruption's smoke and confetti leave the crater. */
const CRATER_CENTRE = { x: 560, y: 190 } as const;

/** The centre of a declared rect, in game-space pixels. */
const centreOf = (id: VolcanoTargetId): { x: number; y: number } => {
  const rect = TARGET_RECTS[id];
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
};

/** Sends a dropped stone into the chamber, brightens the magma, and rumbles. */
export const absorbStone = (kit: VolcanoStageKit, stone: Phaser.GameObjects.Image): void => {
  const target = centreOf('magma');
  stone.disableInteractive();
  kit.scene.tweens.add({
    targets: stone,
    x: target.x,
    y: target.y,
    scaleX: 0.35,
    scaleY: 0.35,
    alpha: 0.2,
    duration: 260,
    onComplete: () => stone.setVisible(false),
  });
  kit.art.byTarget.magma.setTexture(magmaTexture(magmaLevel(kit.getState())));
  kit.scene.cameras.main.shake(140, 0.004);
};

/** Starts the eruption control's gentle pulse; the stage stops it on press. */
export const startButtonPulse = (
  scene: Phaser.Scene,
  button: Phaser.GameObjects.Image,
): Phaser.Tweens.Tween =>
  scene.tweens.add({
    targets: button,
    scaleX: 1.12,
    scaleY: 1.12,
    duration: 520,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

/** Shakes the ground, raises smoke, pours lava, and cheers. */
export const playEruption = (kit: VolcanoStageKit): Promise<void> => {
  kit.scene.cameras.main.shake(650, 0.012);

  const smoke = kit.art.byTarget.smoke.setVisible(true).setAlpha(0).setScale(0.7);
  const lava = kit.art.byTarget.lava.setVisible(true).setAlpha(0);
  burstConfetti(kit.scene, kit.art.confetti, CRATER_CENTRE);
  kit.host.guide.celebrate();

  return new Promise((resolve) => {
    kit.scene.tweens.add({
      targets: smoke,
      alpha: 0.95,
      scaleX: 1,
      scaleY: 1,
      duration: 650,
      onComplete: () => resolve(),
    });
    kit.scene.tweens.add({ targets: lava, alpha: 1, duration: 650 });
  });
};

/** Sends a dropped water drop into the lava and darkens it by one step. */
export const absorbWater = (kit: VolcanoStageKit, drop: Phaser.GameObjects.Image): void => {
  const target = centreOf('lava');
  const level = lavaLevel(kit.getState());
  drop.disableInteractive();
  kit.scene.tweens.add({
    targets: drop,
    x: target.x,
    y: target.y,
    scaleX: 0.3,
    scaleY: 0.3,
    alpha: 0.15,
    duration: 240,
    onComplete: () => drop.setVisible(false),
  });
  kit.scene.cameras.main.shake(90, 0.003);

  const lava = kit.art.byTarget.lava;
  if (level >= WATER_DROPS_TO_COOL) {
    lava.setVisible(false);
  } else if (level === 2) {
    lava.setTint(0xd8b9a6);
  }
};

/** Turns the cooled lava into rock and sprouts the flower. */
export const playCoolDown = (kit: VolcanoStageKit): void => {
  const rock = kit.art.byTarget.rock.setVisible(true).setScale(0.3).setAlpha(1);
  kit.scene.tweens.add({
    targets: rock,
    scaleX: 1,
    scaleY: 1,
    duration: 300,
    ease: 'Back.easeOut',
  });

  const flower = kit.art.byTarget.flower.setVisible(true).setScale(0).setAlpha(1);
  kit.scene.tweens.add({
    targets: flower,
    scaleX: 1,
    scaleY: 1,
    duration: 380,
    delay: 180,
    ease: 'Back.easeOut',
  });

  burstConfetti(kit.scene, kit.art.confetti, centreOf('flower'));
  kit.scene.cameras.main.shake(160, 0.004);
};