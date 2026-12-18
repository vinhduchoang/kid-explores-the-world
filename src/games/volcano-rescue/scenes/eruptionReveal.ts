/**
 * The mountain's eruption reveal: the visible half of the `ch1-lava` beat.
 *
 * The machine already spoke the eruption line and opened the `lava` word card;
 * this module plays the authored view that settles the moment — a mountain
 * rumble, then the smoke plume rises and fades, then `onDone` so the loop can
 * commit the `lavaSeen` transition. Reduced motion skips the rumble but keeps
 * the functional smoke reveal; every value is authored (CK-28).
 */

import type Phaser from 'phaser';

import { STORY_ART } from './dialogueLooks';

/** The mountain's smoke plume rests at the peak and rises above it. */
const SMOKE_REST_Y = 60;
const SMOKE_RISE_Y = 12;
const SMOKE_MS = 700;
const SMOKE_FADE_MS = 500;
const SMOKE_DEPTH = 7;

/** The reveal one mount owns: its smoke plume and its play hook. */
export type EruptionReveal = {
  /** Plays the rumble and the smoke, then reports completion. */
  erupt(onDone: () => void): void;
};

/** Creates the smoke plume and the authored reveal sequence. */
export const createEruptionReveal = (
  scene: Phaser.Scene,
  mountain: Phaser.GameObjects.Image | undefined,
  reducedMotion: boolean,
): EruptionReveal => {
  const smoke = scene.add
    .image(980, SMOKE_REST_Y, STORY_ART.smoke.texture)
    .setDisplaySize(STORY_ART.smoke.width, STORY_ART.smoke.height)
    .setDepth(SMOKE_DEPTH)
    .setVisible(false);

  const erupt = (onDone: () => void): void => {
    scene.tweens.killTweensOf(smoke);
    smoke.setVisible(false).setAlpha(0).setY(SMOKE_REST_Y);

    const reveal = (): void => {
      smoke.setVisible(true);
      scene.tweens.add({
        targets: smoke,
        alpha: { from: 0, to: 0.85 },
        y: { from: SMOKE_REST_Y, to: SMOKE_RISE_Y },
        duration: SMOKE_MS,
        ease: 'Sine.easeOut',
        onComplete: () => {
          scene.tweens.add({
            targets: smoke,
            alpha: 0,
            duration: SMOKE_FADE_MS,
            onComplete: () => {
              smoke.setVisible(false);
              onDone();
            },
          });
        },
      });
    };
    if (reducedMotion || mountain === undefined) {
      reveal();
      return;
    }
    scene.tweens.killTweensOf(mountain);
    scene.tweens.add({
      targets: mountain,
      angle: { from: -1.5, to: 1.5 },
      duration: 70,
      yoyo: true,
      repeat: 3,
      onComplete: reveal,
    });
  };

  return { erupt };
};