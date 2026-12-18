/**
 * The Big Fix HUD surface: gauge fill, pump pose, refill flash, aim, spray,
 * and steam, all driven from the committed Big Fix state.
 *
 * The objects and their authored motions live in `bigFixHudArt.ts`; this
 * module exposes the small surface the Big Fix view calls. Every method
 * mutates pre-created objects only, so the scene's update loop never allocates
 * (CK-33).
 */

import type Phaser from 'phaser';

import { createHudObjects, playSteamPlume, pulseReticle } from './bigFixHudArt';
import { HANDLE_PULL_PX, HANDLE_REST_Y, type PumpPose } from './bigFixVisuals';
import type { ScenePoint } from './targetGeometry';

/** Everything the HUD needs from one mounted scene. */
export type BigFixHudOptions = {
  scene: Phaser.Scene;
  /** The spray impact point on the lava's leading edge; reticle, spray, and steam anchor here. */
  front: ScenePoint;
  /** The hand-pump centre; its art sits on it. */
  pump: ScenePoint;
  reducedMotion: boolean;
};

/** The Big Fix HUD surface the view drives. */
export type BigFixHud = {
  /** Sets the gauge fill, 0..1. */
  showTank(fill: number): void;
  /** Places the hand pump for the current tap pose. */
  showHandle(pose: PumpPose): void;
  /** One quick gauge blink when the fifth tap refills the tank. */
  flashRefill(): void;
  /** Shows and pulses the auto-aim reticle. */
  aim(): void;
  /** Shows or hides the water spray while the spray is held. */
  setSpraying(active: boolean): void;
  /** Plays one round's plume from the pre-created pool. */
  playSteam(): void;
  /** Shows or hides the standing HUD, so it never floats over another zone. */
  setVisible(visible: boolean): void;
  /** Kills the HUD's tweens and destroys every HUD object. */
  dispose(): void;
};

/** Installs the Big Fix HUD for one mount. */
export const createBigFixHud = (options: BigFixHudOptions): BigFixHud => {
  const { scene, front, reducedMotion } = options;
  const objects = createHudObjects(scene, front, options.pump);
  let disposed = false;

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    for (const puff of objects.steam) {
      scene.tweens.killTweensOf(puff);
      puff.destroy();
    }
    objects.gaugeFrame.destroy();
    objects.gaugeBack.destroy();
    objects.gaugeFill.destroy();
    objects.handle.destroy();
    objects.reticle.destroy();
    objects.jet.destroy();
  };

  const setVisible = (visible: boolean): void => {
    if (disposed) return;
    // The gauge, hand pump, and pinned-edge reticle stand with the stage; the
    // spray appears only while spraying and the steam pool only on a round
    // commit.
    for (const object of [
      objects.gaugeFrame,
      objects.gaugeBack,
      objects.gaugeFill,
      objects.handle,
      objects.reticle,
    ]) {
      object.setVisible(visible);
    }
    if (visible) {
      return;
    }
    scene.tweens.killTweensOf(objects.reticle);
    objects.jet.setVisible(false);
    for (const puff of objects.steam) {
      scene.tweens.killTweensOf(puff);
      puff.setVisible(false);
    }
  };

  let stageVisible = true;

  return {
    showTank: (fill) => objects.gaugeFill.setScale(1, Math.max(fill, 0.001)),
    showHandle: (pose) => {
      objects.handle.setY(HANDLE_REST_Y + (pose === 'pull' ? HANDLE_PULL_PX : 0));
    },
    flashRefill: () => {
      scene.tweens.killTweensOf(objects.gaugeFill);
      scene.tweens.add({
        targets: objects.gaugeFill,
        alpha: { from: 0.5, to: 1 },
        duration: 140,
        yoyo: true,
      });
    },
    aim: () => {
      if (!disposed) pulseReticle(scene, objects.reticle, reducedMotion);
    },
    setSpraying: (active) => {
      if (!disposed) objects.jet.setVisible(active && stageVisible);
    },
    playSteam: () => {
      if (!disposed && stageVisible) playSteamPlume(scene, objects, front, reducedMotion);
    },
    setVisible: (visible) => {
      stageVisible = visible;
      setVisible(visible);
    },
    dispose,
  };
};