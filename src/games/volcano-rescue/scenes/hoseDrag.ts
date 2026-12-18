/**
 * The hose connection drag: the authored `ch2-hose` step drags the hose-end
 * connector onto the water tower (guide target `hose-end`, destination
 * `water-tower`). A release anywhere else wobbles the connector home with NO
 * state change — the machine and the guide re-prompt (BR-RESCUE-05).
 */

import type Phaser from 'phaser';

import { TARGET_RECTS } from '../content/targets';
import { applyQuietly, type KitCore, type KitLayers } from './storyKitState';
import { rectCenter, rectContains, type ScenePoint } from './targetGeometry';

/** Installs the pointer-driven hose drag; returns its teardown. */
export const createHoseDrag = (core: KitCore, layers: KitLayers): (() => void) => {
  const { scene } = core.options;
  const connector = core.options.art.byTarget['hose-end'];
  if (connector === undefined) {
    return () => undefined;
  }
  const home = rectCenter(TARGET_RECTS['hose-end']);
  const tower = TARGET_RECTS['water-tower'];
  let pointerId: number | undefined;

  const onDown = (pointer: Phaser.Input.Pointer): void => {
    const overConnector = rectContains(TARGET_RECTS['hose-end'], {
      x: pointer.worldX,
      y: pointer.worldY,
    });
    if (
      core.story.beat !== 'ch2-hose' ||
      pointerId !== undefined ||
      core.options.isInputBlocked?.() === true ||
      !overConnector
    ) {
      return;
    }
    pointerId = pointer.id;
    scene.tweens.killTweensOf(connector);
    scene.children.bringToTop(connector);
  };

  const onMove = (pointer: Phaser.Input.Pointer): void => {
    if (pointer.id !== pointerId) {
      return;
    }
    connector.setPosition(pointer.worldX, pointer.worldY);
  };

  const onUp = (pointer: Phaser.Input.Pointer): void => {
    if (pointer.id !== pointerId) {
      return;
    }
    pointerId = undefined;
    const point = { x: pointer.worldX, y: pointer.worldY } satisfies ScenePoint;
    if (rectContains(tower, point)) {
      // The commit parks the connector at the tower through the view sync.
      applyQuietly(core, layers, { type: 'hoseConnected' });
      return;
    }
    // The wrong release wobbles home: no state change, the prompt stays.
    connector.setPosition(home.x, home.y).setAngle(0);
    scene.tweens.add({
      targets: connector,
      angle: { from: -5, to: 5 },
      duration: 110,
      yoyo: true,
      ease: 'Sine.easeInOut',
      onComplete: () => connector.setAngle(0),
    });
  };

  scene.input.on('pointerdown', onDown);
  scene.input.on('pointermove', onMove);
  scene.input.on('pointerup', onUp);
  return () => {
    scene.input.off('pointerdown', onDown);
    scene.input.off('pointermove', onMove);
    scene.input.off('pointerup', onUp);
  };
};