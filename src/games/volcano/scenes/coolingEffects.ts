/**
 * The Volcano Lab cool-down: water-drop flight, paired steam puffs, the smooth
 * hot-to-cooled river crossfade, and the rock/flower reveal with dust.
 *
 * The hot river image stays visible at alpha 0 during the crossfade so its live
 * bounds remain the guide's authoritative `lava` rect for the third drag. The
 * channel and river flow stop together at the second drop, so bright lava never
 * keeps running into an already-cooled river.
 */

import type Phaser from 'phaser';

import { artScale, surfaceShakeIntensity } from '../../../platform/contract';
import { lavaLevel, WATER_DROPS_TO_COOL } from '../logic';
import { burstConfetti } from './confetti';
import { stopChannelFlow, stopEruptionMotion, stopRiverFlow } from './eruptionEffects';
import { REVEAL_SHAKE_INTENSITY, WATER_SHAKE_INTENSITY } from './motion';
import type { VolcanoStageKit } from './stageKit';

/** Where each water drop lands along the surface river, in game-space pixels. */
const RIVER_LANDING_POINTS = [
  { x: 780, y: 330 },
  { x: 846, y: 414 },
  { x: 912, y: 500 },
] as const;

/** The two steam-puff offsets relative to one landing point. */
const STEAM_OFFSETS = [
  { dx: -14, dy: 0 },
  { dx: 14, dy: 4 },
] as const;

/** The dust offsets around the cooled rock. */
const DUST_OFFSETS = [
  { dx: -54, dy: 4 },
  { dx: 54, dy: 4 },
  { dx: -30, dy: 26 },
  { dx: 34, dy: 26 },
] as const;

/** Shows one short steam puff where a water drop met the lava. */
const puffSteam = (
  kit: VolcanoStageKit,
  slot: number,
  landing: { x: number; y: number },
  delay: number,
): void => {
  const puff = kit.art.steamPuffs[slot % kit.art.steamPuffs.length];
  kit.scene.tweens.killTweensOf(puff);
  puff.setVisible(true).setAlpha(0.85).setScale(1).setPosition(landing.x, landing.y);

  if (kit.reducedMotion) {
    kit.scene.tweens.add({
      targets: puff,
      alpha: 0,
      duration: 300,
      delay,
      ease: 'Sine.easeOut',
      onComplete: () => puff.setVisible(false),
    });
    return;
  }

  kit.scene.tweens.add({
    targets: puff,
    y: landing.y - 44,
    alpha: 0,
    scaleX: 1.4,
    scaleY: 1.4,
    duration: 520,
    delay,
    ease: 'Sine.easeOut',
    onComplete: () => puff.setVisible(false),
  });
};

/** Fades the cooled river out and hides both lava images after the third drop. */
const hideRiver = (kit: VolcanoStageKit): void => {
  const river = kit.art.byTarget.lava;
  const { cooledRiver } = kit.art.motion.cooling;
  kit.scene.tweens.killTweensOf(cooledRiver);
  kit.scene.tweens.add({
    targets: cooledRiver,
    alpha: 0,
    duration: 400,
    ease: 'Sine.easeIn',
    onComplete: () => {
      cooledRiver.setVisible(false);
      river.setVisible(false);
    },
  });
};

/** Crossfades the hot river into its cooled duplicate. */
const crossfadeCooledRiver = (kit: VolcanoStageKit): void => {
  const river = kit.art.byTarget.lava;
  const { cooledRiver } = kit.art.motion.cooling;
  cooledRiver.setVisible(true).setAlpha(0);
  kit.scene.tweens.killTweensOf([river, cooledRiver]);
  kit.scene.tweens.add({
    targets: river,
    alpha: 0,
    duration: 700,
    ease: 'Sine.easeInOut',
  });
  kit.scene.tweens.add({
    targets: cooledRiver,
    alpha: 1,
    duration: 700,
    ease: 'Sine.easeInOut',
  });
};

/** Sends a dropped water drop to its landing point and applies the new level. */
export const absorbWater = (kit: VolcanoStageKit, drop: Phaser.GameObjects.Image): void => {
  const index = Math.max(0, kit.art.waterDrops.indexOf(drop));
  const landing = RIVER_LANDING_POINTS[Math.min(index, RIVER_LANDING_POINTS.length - 1)];

  drop.disableInteractive();
  kit.scene.tweens.add({
    targets: drop,
    x: landing.x,
    y: landing.y,
    scaleX: artScale(0.3),
    scaleY: artScale(0.3),
    alpha: 0.15,
    duration: 240,
    ease: 'Sine.easeOut',
    onComplete: () => drop.setVisible(false),
  });

  if (!kit.reducedMotion) {
    kit.scene.cameras.main.shake(90, surfaceShakeIntensity(WATER_SHAKE_INTENSITY));
  }

  // Each drop owns two pool slots, so a new landing never steals a live puff.
  for (const [offsetIndex, offset] of STEAM_OFFSETS.entries()) {
    puffSteam(
      kit,
      index * STEAM_OFFSETS.length + offsetIndex,
      { x: landing.x + offset.dx, y: landing.y + offset.dy },
      offsetIndex * 90,
    );
  }

  const level = lavaLevel(kit.getState());
  if (level === 1) {
    stopEruptionMotion(kit);
  } else if (level === 2) {
    stopChannelFlow(kit);
    stopRiverFlow(kit);
    crossfadeCooledRiver(kit);
  } else if (level >= WATER_DROPS_TO_COOL) {
    stopChannelFlow(kit);
    stopRiverFlow(kit);
    hideRiver(kit);
  }
};

/** Fans four short dust puffs away from the cooled rock. */
const startDust = (kit: VolcanoStageKit): void => {
  const { dustPuffs } = kit.art.motion.cooling;
  const rock = kit.art.rock;

  for (const [index, dust] of dustPuffs.entries()) {
    const offset = DUST_OFFSETS[index % DUST_OFFSETS.length];
    kit.scene.tweens.killTweensOf(dust);
    dust
      .setVisible(true)
      .setAlpha(0.8)
      .setScale(1)
      .setPosition(rock.x + offset.dx, rock.y + offset.dy);

    if (kit.reducedMotion) {
      kit.scene.tweens.add({
        targets: dust,
        alpha: 0,
        duration: 300,
        delay: index * 60,
        ease: 'Sine.easeOut',
        onComplete: () => dust.setVisible(false),
      });
      continue;
    }

    kit.scene.tweens.add({
      targets: dust,
      x: rock.x + offset.dx * 1.6,
      y: rock.y + offset.dy - 18,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 420,
      delay: index * 60,
      ease: 'Sine.easeOut',
      onComplete: () => dust.setVisible(false),
    });
  }
};

/** Turns the cooled lava into rock and sprouts the flower. */
export const playCoolDown = (kit: VolcanoStageKit): void => {
  const rock = kit.art.rock.setVisible(true);
  const flower = kit.art.byTarget.flower.setVisible(true);

  if (kit.reducedMotion) {
    rock.setScale(artScale(1)).setAlpha(0);
    flower.setScale(artScale(1)).setAlpha(0);
    kit.scene.tweens.add({
      targets: rock,
      alpha: 1,
      duration: 250,
      ease: 'Sine.easeOut',
    });
    kit.scene.tweens.add({
      targets: flower,
      alpha: 1,
      duration: 250,
      delay: 100,
      ease: 'Sine.easeOut',
    });
  } else {
    rock.setScale(artScale(0.3)).setAlpha(1);
    flower.setScale(0).setAlpha(1);
    kit.scene.tweens.add({
      targets: rock,
      scaleX: artScale(1),
      scaleY: artScale(1),
      duration: 300,
      ease: 'Back.easeOut',
    });
    kit.scene.tweens.add({
      targets: flower,
      scaleX: artScale(1),
      scaleY: artScale(1),
      duration: 380,
      delay: 180,
      ease: 'Back.easeOut',
    });
  }

  startDust(kit);
  burstConfetti(kit.scene, kit.art.confetti, { x: flower.x, y: flower.y }, {
    reducedMotion: kit.reducedMotion,
  });

  if (!kit.reducedMotion) {
    kit.scene.cameras.main.shake(160, surfaceShakeIntensity(REVEAL_SHAKE_INTENSITY));
  }
};

/** Restores the cooling layers for a replay. */
export const resetCoolingVisuals = (kit: VolcanoStageKit): void => {
  const { cooledRiver, dustPuffs } = kit.art.motion.cooling;
  kit.scene.tweens.killTweensOf([cooledRiver, ...dustPuffs]);
  cooledRiver.setVisible(false).setAlpha(0);
  for (const dust of dustPuffs) {
    dust.setVisible(false).setAlpha(1).setScale(1);
  }
};