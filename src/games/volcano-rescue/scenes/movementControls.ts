/**
 * The movement controls layer: two painted pads, the tap-ground band, and
 * their enable/teardown lifecycle.
 *
 * The view reports input through the handlers; this module owns only the
 * interactive zones, so the reducer adapter in `movementView.ts` never touches
 * scene input directly. Pads are 140 design px from the shared target table.
 */

import type Phaser from 'phaser';

import type { TargetRect } from '../../../platform/contract';
import {
  PAD_ALPHA,
  PAD_DEPTH,
  PAD_FILL,
  PAD_RECTS,
  TAP_DEPTH,
  TAP_GROUND_RECT,
} from './movementLayout';
import { rectCenter } from './targetGeometry';

/** The input callbacks the control layer reports to the view. */
export type MovementPressHandlers = {
  onPad(direction: 'left' | 'right', pointer: Phaser.Input.Pointer): void;
  onGround(pointer: Phaser.Input.Pointer): void;
  onRelease(pointer: Phaser.Input.Pointer): void;
};

/** The controls one mount owns: two pads, the tap band, and their cleanup. */
export type MovementControls = { setEnabled(value: boolean): void; dispose(): void };

/** Builds one pad zone and its painted button. */
const createPad = (
  scene: Phaser.Scene,
  rect: TargetRect,
  onPress: (pointer: Phaser.Input.Pointer) => void,
): { zone: Phaser.GameObjects.Zone; visual: Phaser.GameObjects.Rectangle } => {
  const center = rectCenter(rect);
  const visual = scene.add
    .rectangle(center.x, center.y, rect.width, rect.height, PAD_FILL, PAD_ALPHA)
    .setDepth(PAD_DEPTH);
  const zone = scene.add
    .zone(center.x, center.y, rect.width, rect.height)
    .setDepth(PAD_DEPTH + 1)
    .setInteractive();
  zone.on('pointerdown', onPress);
  return { zone, visual };
};

/** Installs the pads, the tap band, and the scene-level release listener. */
export const createMovementControls = (
  scene: Phaser.Scene,
  handlers: MovementPressHandlers,
): MovementControls => {
  const leftPad = createPad(scene, PAD_RECTS.left, (pointer) => handlers.onPad('left', pointer));
  const rightPad = createPad(scene, PAD_RECTS.right, (pointer) => handlers.onPad('right', pointer));
  const tapCenter = rectCenter(TAP_GROUND_RECT);
  const tapZone = scene.add
    .zone(tapCenter.x, tapCenter.y, TAP_GROUND_RECT.width, TAP_GROUND_RECT.height)
    .setDepth(TAP_DEPTH)
    .setInteractive();
  tapZone.on('pointerdown', handlers.onGround);
  scene.input.on('pointerup', handlers.onRelease);

  return {
    setEnabled: (value) => {
      const apply = (zone: Phaser.GameObjects.Zone): void => {
        if (value) zone.setInteractive();
        else zone.disableInteractive();
      };
      apply(leftPad.zone);
      apply(rightPad.zone);
      apply(tapZone);
    },
    dispose: () => {
      scene.input.off('pointerup', handlers.onRelease);
      leftPad.zone.destroy();
      rightPad.zone.destroy();
      tapZone.destroy();
      leftPad.visual.destroy();
      rightPad.visual.destroy();
    },
  };
};