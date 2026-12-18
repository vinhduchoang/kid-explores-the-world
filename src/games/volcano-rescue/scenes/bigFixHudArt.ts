/**
 * The Big Fix HUD art: gauge, hand pump, reticle, spray, and the steam pool.
 *
 * Every object is created once at mount and only mutated afterwards. The steam
 * plume is a pre-created pool of fixed specs; reduced motion turns the rise
 * into a soft fade while the functional darkening stays in the Big Fix view
 * (CK-17, CK-28).
 */

import type Phaser from 'phaser';

import {
  GAUGE_RECT,
  HANDLE_REST_Y,
  HUD_ART,
  PUMP_ART_SIZE,
  SPRAY_ART_HEIGHT,
  SPRAY_ART_WIDTH,
  STEAM_POOL_SPECS,
  STEAM_POOL_SIZE,
} from './bigFixVisuals';
import { STORY_ART } from './dialogueLooks';
import type { ScenePoint } from './targetGeometry';

/** Paint order: the HUD sits above the world art. */
export const HUD_DEPTH = 25;

/** The steam puff's resting alpha; the fade ends at zero. */
const STEAM_ALPHA = 0.5;

/** Every HUD object one mount owns. */
export type HudObjects = {
  gaugeFrame: Phaser.GameObjects.Image;
  gaugeBack: Phaser.GameObjects.Rectangle;
  gaugeFill: Phaser.GameObjects.Rectangle;
  handle: Phaser.GameObjects.Image;
  reticle: Phaser.GameObjects.Image;
  jet: Phaser.GameObjects.Image;
  steam: Phaser.GameObjects.Ellipse[];
};

/** Creates the gauge, hand pump, reticle, spray, and steam pool once. */
export const createHudObjects = (
  scene: Phaser.Scene,
  front: ScenePoint,
  pump: ScenePoint,
): HudObjects => {
  const centerX = GAUGE_RECT.x + GAUGE_RECT.width / 2;
  const bottom = GAUGE_RECT.y + GAUGE_RECT.height;
  return {
    gaugeFrame: scene.add
      .image(centerX, bottom, HUD_ART.gaugeFrame)
      .setOrigin(0.5, 1)
      .setDisplaySize(GAUGE_RECT.width + 16, GAUGE_RECT.height + 16)
      .setDepth(HUD_DEPTH + 2),
    gaugeBack: scene.add
      .rectangle(centerX, bottom, GAUGE_RECT.width, GAUGE_RECT.height, 0x3b2a1f, 0.45)
      .setOrigin(0.5, 1)
      .setDepth(HUD_DEPTH),
    gaugeFill: scene.add
      .rectangle(centerX, bottom, GAUGE_RECT.width, GAUGE_RECT.height, 0x59c3ff, 0.95)
      .setOrigin(0.5, 1)
      .setDepth(HUD_DEPTH + 1),
    handle: scene.add
      .image(pump.x, HANDLE_REST_Y, STORY_ART.handPump.texture)
      .setDisplaySize(PUMP_ART_SIZE, PUMP_ART_SIZE)
      .setDepth(HUD_DEPTH + 1),
    reticle: scene.add
      .image(front.x, front.y, HUD_ART.reticle)
      .setDepth(HUD_DEPTH)
      .setAlpha(0.55)
      .setVisible(false),
    jet: scene.add
      .image(front.x, front.y, HUD_ART.spray)
      .setDisplaySize(SPRAY_ART_WIDTH, SPRAY_ART_HEIGHT)
      .setDepth(HUD_DEPTH)
      .setVisible(false),
    steam: Array.from({ length: STEAM_POOL_SIZE }, () =>
      scene.add
        .ellipse(front.x, front.y, 64, 44, 0xffffff, STEAM_ALPHA)
        .setDepth(HUD_DEPTH)
        .setVisible(false),
    ),
  };
};

/** Shows and pulses the reticle; reduced motion keeps a still highlight. */
export const pulseReticle = (
  scene: Phaser.Scene,
  reticle: Phaser.GameObjects.Image,
  reducedMotion: boolean,
): void => {
  reticle.setVisible(true);
  scene.tweens.killTweensOf(reticle);
  if (reducedMotion) {
    reticle.setAlpha(0.6);
    return;
  }
  reticle.setAlpha(0.15);
  scene.tweens.add({
    targets: reticle,
    alpha: { from: 0.15, to: 0.6 },
    duration: 160,
    yoyo: true,
  });
};

/** Plays one round's plume: rising puffs, or a soft fade under reduced motion. */
export const playSteamPlume = (
  scene: Phaser.Scene,
  objects: HudObjects,
  front: ScenePoint,
  reducedMotion: boolean,
): void => {
  STEAM_POOL_SPECS.forEach((spec, index) => {
    const puff = objects.steam[index];
    scene.tweens.killTweensOf(puff);
    puff.setVisible(true).setPosition(front.x + spec.dx, front.y).setScale(spec.scaleFrom);
    puff.setAlpha(STEAM_ALPHA);
    const finish = (): void => {
      puff.setVisible(false);
    };
    if (reducedMotion) {
      scene.tweens.add({
        targets: puff,
        alpha: 0,
        duration: spec.durationMs,
        delay: spec.delayMs,
        onComplete: finish,
      });
      return;
    }
    scene.tweens.add({
      targets: puff,
      y: front.y - spec.rise,
      alpha: 0,
      scale: spec.scaleTo,
      duration: spec.durationMs,
      delay: spec.delayMs,
      ease: 'Sine.easeOut',
      onComplete: finish,
    });
  });
};