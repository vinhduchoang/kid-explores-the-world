/**
 * The Volcano Lab eruption: flash, shake, smoke column, embers, lava bombs,
 * channel flow, river shimmer, and the lava jets.
 *
 * Every object was created once in `art.ts`. Looping layers run until the first
 * water drop cools the flow; the awaited part settles after two jet pulses.
 * The promise resolves from one delayed call, not tween `onComplete`: Phaser's
 * `killAll` does not fire completion callbacks on shutdown.
 */

import type Phaser from 'phaser';

import { artScale, surfaceShakeIntensity } from '../../../platform/contract';
import { suppressCraterWisps } from './ambientVisuals';
import { burstConfetti } from './confetti';
import { CRATER_CENTRE } from './art';
import {
  BOMB_SPECS,
  CHANNEL_FLOW_MS,
  CHANNEL_FOLLOWER_PHASES,
  EMBER_SPECS,
  ERUPTION_REDUCED_SETTLE_MS,
  ERUPTION_SETTLE_MS,
  ERUPTION_SHAKE_INTENSITY,
  ERUPTION_SHAKE_MS,
  FLASH_ALPHA,
  FLASH_HOLD_MS,
  FLASH_MS,
  JET_HOLD_MS,
  JET_STAGGER_MS,
  JET_STROKE_MS,
  RIVER_FADE_DELAY_MS,
  RIVER_FADE_MS,
  RIVER_FLOW_MS,
  RIVER_FOLLOWER_PHASES,
  SMOKE_PUFF_SPECS,
} from './motion';
import { releasePressureVisuals } from './pressureVisuals';
import type { VolcanoStageKit } from './stageKit';

/** The portrait lava-flow texture needs its long axis turned onto the tangent. */
const FOLLOWER_ROTATION_OFFSET = 90;

/** How long a stopped flow layer fades before its path tween is destroyed. */
const FOLLOWER_FADE_MS = 250;

/** The PathFollower's internal counter tween, typed on the component. */
type FollowerWithPathTween = Phaser.GameObjects.PathFollower & {
  pathTween?: Phaser.Tweens.Tween | null;
};

/** Destroys a follower's internal path tween; `killTweensOf` cannot reach it. */
const destroyPathTween = (follower: Phaser.GameObjects.PathFollower): void => {
  const tween = (follower as FollowerWithPathTween).pathTween;
  if (tween !== undefined && tween !== null && !tween.isDestroyed()) {
    tween.destroy();
  }
};

/** Sends every follower along its shared path, phases keeping the flow even. */
const startFollowers = (
  followers: readonly Phaser.GameObjects.PathFollower[],
  phases: readonly number[],
  duration: number,
): void => {
  followers.forEach((follower, index) => {
    follower.stopFollow();
    destroyPathTween(follower);
    follower.setVisible(true).setAlpha(1).setRotation(0);

    const config: Phaser.Types.GameObjects.PathFollower.PathConfig &
      Phaser.Types.Tweens.NumberTweenBuilderConfig = {
      duration,
      repeat: -1,
      positionOnPath: true,
      rotateToPath: true,
      rotationOffset: FOLLOWER_ROTATION_OFFSET,
      startAt: phases[index % phases.length],
      ease: 'Linear',
    };
    follower.startFollow(config);
  });
};

/** Fades then fully stops one follower set. */
const stopFollowers = (
  kit: VolcanoStageKit,
  followers: readonly Phaser.GameObjects.PathFollower[],
): void => {
  for (const follower of followers) {
    if (!follower.visible) {
      follower.stopFollow();
      destroyPathTween(follower);
      continue;
    }
    kit.scene.tweens.killTweensOf(follower);
    kit.scene.tweens.add({
      targets: follower,
      alpha: 0,
      duration: FOLLOWER_FADE_MS,
      ease: 'Sine.easeOut',
      onComplete: () => {
        follower.stopFollow();
        destroyPathTween(follower);
        follower.setVisible(false);
      },
    });
  }
};

/** Restores one follower set for replay. */
const resetFollowers = (
  kit: VolcanoStageKit,
  followers: readonly Phaser.GameObjects.PathFollower[],
): void => {
  for (const follower of followers) {
    kit.scene.tweens.killTweensOf(follower);
    follower.stopFollow();
    destroyPathTween(follower);
    follower.setVisible(false).setAlpha(1).setRotation(0);
  }
};

/** Starts the four staggered smoke puffs that billow above the blast. */
const startSmokeColumn = (kit: VolcanoStageKit): void => {
  for (const [index, puff] of kit.art.motion.eruption.smokePuffs.entries()) {
    const spec = SMOKE_PUFF_SPECS[index % SMOKE_PUFF_SPECS.length];
    const startY = CRATER_CENTRE.y - 30;

    kit.scene.tweens.killTweensOf(puff);
    puff
      .setVisible(true)
      .setAlpha(0)
      .setScale(artScale(spec.scaleFrom))
      .setPosition(CRATER_CENTRE.x + spec.dx, startY)
      .setAngle(0);

    kit.scene.tweens.add({
      targets: puff,
      alpha: 0.55,
      duration: Math.round(spec.duration / 2),
      delay: spec.delay,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    kit.scene.tweens.add({
      targets: puff,
      x: CRATER_CENTRE.x + spec.dx * 1.4,
      y: startY + spec.rise,
      scaleX: artScale(spec.scaleTo),
      scaleY: artScale(spec.scaleTo),
      duration: spec.duration,
      delay: spec.delay,
      repeat: -1,
      ease: 'Linear',
    });
  }
};

/** Starts the ember shower; each ember owns a fixed lane and rhythm. */
const startEmbers = (kit: VolcanoStageKit): void => {
  for (const [index, ember] of kit.art.motion.eruption.embers.entries()) {
    const spec = EMBER_SPECS[index % EMBER_SPECS.length];
    const startX = CRATER_CENTRE.x + spec.dx;
    const startY = CRATER_CENTRE.y - 10;

    kit.scene.tweens.killTweensOf(ember);
    ember.setVisible(true).setAlpha(0.9).setScale(1).setPosition(startX, startY);
    kit.scene.tweens.add({
      targets: ember,
      x: startX + spec.drift,
      y: startY - spec.rise,
      alpha: 0,
      scaleX: 0.4,
      scaleY: 0.4,
      duration: spec.duration,
      delay: spec.delay,
      repeat: -1,
      repeatDelay: spec.repeatDelay,
      ease: 'Sine.easeOut',
    });
  }
};

/** Launches the one-shot lava bombs on fixed ballistic arcs. */
const launchLavaBombs = (kit: VolcanoStageKit): void => {
  for (const [index, bomb] of kit.art.motion.eruption.lavaBombs.entries()) {
    const spec = BOMB_SPECS[index % BOMB_SPECS.length];
    const startX = CRATER_CENTRE.x + ((index % 3) - 1) * 12;
    const startY = CRATER_CENTRE.y - 6;

    kit.scene.tweens.killTweensOf(bomb);
    bomb.setVisible(true).setAlpha(1).setScale(1).setPosition(startX, startY);
    kit.scene.tweens.add({
      targets: bomb,
      x: spec.landing.x,
      duration: spec.duration,
      delay: spec.delay,
      ease: 'Linear',
      onComplete: () => bomb.setVisible(false),
    });
    kit.scene.tweens.add({
      targets: bomb,
      y: startY - spec.arc,
      duration: Math.round(spec.duration / 2),
      delay: spec.delay,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
    kit.scene.tweens.add({
      targets: bomb,
      alpha: 0,
      duration: 300,
      delay: spec.delay + spec.duration - 300,
      ease: 'Quad.easeIn',
    });
  }
};

/** Starts the channel pulses running from the crater toward the river. */
const startChannelFlow = (kit: VolcanoStageKit): void => {
  startFollowers(
    kit.art.motion.eruption.channelFollowers,
    CHANNEL_FOLLOWER_PHASES,
    CHANNEL_FLOW_MS,
  );
};

/** Starts the surface-river shimmer and fades it in gently. */
const startRiverFlow = (kit: VolcanoStageKit): void => {
  const followers = kit.art.motion.eruption.riverFollowers;
  startFollowers(followers, RIVER_FOLLOWER_PHASES, RIVER_FLOW_MS);
  for (const follower of followers) {
    follower.setAlpha(0);
    kit.scene.tweens.add({
      targets: follower,
      alpha: 0.9,
      duration: 300,
      ease: 'Sine.easeOut',
    });
  }
};

/** One warm flash; never a strobe. */
const flashEruption = (kit: VolcanoStageKit): void => {
  const { flash } = kit.art.motion.eruption;
  kit.scene.tweens.killTweensOf(flash);
  flash.setVisible(true).setAlpha(0);
  kit.scene.tweens.add({
    targets: flash,
    alpha: FLASH_ALPHA,
    duration: FLASH_MS,
    hold: FLASH_HOLD_MS,
    yoyo: true,
    ease: 'Quad.easeOut',
    onComplete: () => flash.setVisible(false),
  });
};

/** Starts the full-motion eruption layers. */
const startFullEruption = (
  kit: VolcanoStageKit,
  smoke: Phaser.GameObjects.Image,
  river: Phaser.GameObjects.Image,
  fountains: readonly Phaser.GameObjects.Image[],
): void => {
  flashEruption(kit);
  kit.scene.cameras.main.shake(
    ERUPTION_SHAKE_MS,
    surfaceShakeIntensity(ERUPTION_SHAKE_INTENSITY),
  );

  kit.scene.tweens.add({
    targets: smoke,
    alpha: 0.95,
    scaleX: artScale(1.05),
    scaleY: artScale(1.05),
    duration: 650,
    ease: 'Sine.easeOut',
  });

  startSmokeColumn(kit);
  startEmbers(kit);
  launchLavaBombs(kit);
  startChannelFlow(kit);

  fountains.forEach((fountain, index) => {
    fountain.setVisible(true).setAlpha(0).setScale(artScale(0.6));
    kit.scene.tweens.add({
      targets: fountain,
      alpha: 1,
      scaleX: artScale(1),
      scaleY: artScale(1),
      duration: JET_STROKE_MS,
      delay: index * JET_STAGGER_MS,
      hold: JET_HOLD_MS,
      yoyo: true,
      repeat: 1,
      ease: 'Quad.easeOut',
      onComplete: () => fountain.setVisible(false),
    });
  });

  kit.scene.time.delayedCall(RIVER_FADE_DELAY_MS, () => {
    kit.scene.tweens.add({
      targets: river,
      alpha: 1,
      duration: RIVER_FADE_MS,
      ease: 'Sine.easeOut',
    });
    startRiverFlow(kit);
  });
};

/** Starts the reduced-motion eruption: fades and one alpha pulse only. */
const startReducedEruption = (
  kit: VolcanoStageKit,
  smoke: Phaser.GameObjects.Image,
  river: Phaser.GameObjects.Image,
  fountains: readonly Phaser.GameObjects.Image[],
): void => {
  kit.scene.tweens.add({
    targets: smoke,
    alpha: 0.9,
    scaleX: artScale(0.9),
    scaleY: artScale(0.9),
    duration: 500,
    ease: 'Sine.easeOut',
  });

  fountains.forEach((fountain, index) => {
    fountain.setVisible(true).setAlpha(0).setScale(artScale(1));
    kit.scene.tweens.add({
      targets: fountain,
      alpha: 0.85,
      duration: 250,
      delay: index * 80,
      hold: 100,
      yoyo: true,
      ease: 'Sine.easeOut',
      onComplete: () => fountain.setVisible(false),
    });
  });

  kit.scene.time.delayedCall(200, () => {
    kit.scene.tweens.add({
      targets: river,
      alpha: 1,
      duration: 500,
      ease: 'Sine.easeOut',
    });
  });
};

/**
 * Runs the automatic eruption and resolves when the awaited part has settled.
 *
 * Looping smoke, embers and flow keep running behind the word cards; they stop
 * when the first water drop lands or on replay reset.
 */
export const playEruption = (kit: VolcanoStageKit): Promise<void> => {
  releasePressureVisuals(kit);
  suppressCraterWisps(kit);

  const reduced = kit.reducedMotion;
  const settleMs = reduced ? ERUPTION_REDUCED_SETTLE_MS : ERUPTION_SETTLE_MS;
  const smoke = kit.art.smoke.setVisible(true).setAlpha(0).setScale(artScale(0.7));
  const river = kit.art.byTarget.lava.setVisible(true).setAlpha(0).clearTint();
  const { fountains } = kit.art;

  burstConfetti(kit.scene, kit.art.confetti, CRATER_CENTRE, { reducedMotion: reduced });
  kit.host.guide.celebrate();

  if (reduced) {
    startReducedEruption(kit, smoke, river, fountains);
  } else {
    startFullEruption(kit, smoke, river, fountains);
  }

  return new Promise<void>((resolve) => {
    kit.scene.time.delayedCall(settleMs, resolve);
  });
};

/** Fades the smoke and embers when the first water drop cools the vent. */
export const stopEruptionMotion = (kit: VolcanoStageKit): void => {
  const { smokePuffs, embers } = kit.art.motion.eruption;
  const fading: (Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse)[] = [
    kit.art.smoke,
    ...smokePuffs,
    ...embers,
  ];

  for (const target of fading) {
    kit.scene.tweens.killTweensOf(target);
    if (!target.visible) {
      continue;
    }
    const fromAlpha = target.alpha;
    kit.scene.tweens.add({
      targets: target,
      alpha: 0,
      duration: 250,
      ease: 'Sine.easeOut',
      onComplete: () => target.setVisible(false).setAlpha(fromAlpha),
    });
  }
};

/** Stops the crater-to-river channel flow. */
export const stopChannelFlow = (kit: VolcanoStageKit): void => {
  stopFollowers(kit, kit.art.motion.eruption.channelFollowers);
};

/** Stops the surface-river shimmer. */
export const stopRiverFlow = (kit: VolcanoStageKit): void => {
  stopFollowers(kit, kit.art.motion.eruption.riverFollowers);
};

/** Restores every eruption layer for a replay. */
export const resetEruptionVisuals = (kit: VolcanoStageKit): void => {
  const { smokePuffs, embers, lavaBombs, channelFollowers, riverFollowers, flash } =
    kit.art.motion.eruption;

  kit.scene.tweens.killTweensOf([...smokePuffs, ...embers, ...lavaBombs, flash]);
  for (const puff of smokePuffs) {
    puff
      .setVisible(false)
      .setAlpha(1)
      .setScale(artScale(1))
      .setAngle(0)
      .setPosition(CRATER_CENTRE.x, CRATER_CENTRE.y - 60);
  }
  for (const ember of embers) {
    ember.setVisible(false).setAlpha(1).setScale(1);
  }
  for (const bomb of lavaBombs) {
    bomb.setVisible(false).setAlpha(1).setScale(1);
  }
  flash.setVisible(false).setAlpha(0);

  resetFollowers(kit, channelFollowers);
  resetFollowers(kit, riverFollowers);
};