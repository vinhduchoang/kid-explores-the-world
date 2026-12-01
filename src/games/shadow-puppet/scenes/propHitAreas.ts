/**
 * The festival props' generous grab areas.
 *
 * A custom hit area is measured in texture pixels, not design pixels: the
 * authored 160 px lamp and 140 px puppets are rasterized at twice that size,
 * so the area doubles too. Both sizes are read from `TARGET_RECTS`, so a
 * finger target can never drift from the pip sizes the brief names (HR-10);
 * 140 design px is still 112 CSS px on the 1024x768 4:3 reference.
 *
 * Phaser normalises a custom hit area into top-left frame pixels (it adds the
 * display origin before the callback), so the rectangle anchors at (0, 0) via
 * the contract's `frameHitRect`; a centred rectangle would leave only the
 * top-left quadrant grabbable.
 */

import Phaser from 'phaser';

import {
  SURFACE_RENDER_SCALE,
  frameHitRect,
  type FrameHitRect,
} from '../../../platform/contract';
import { TARGET_RECTS } from '../content/targets';

/** A custom hit area measured from a design-pixel size. */
const hitAreaOf = (designSize: number): FrameHitRect => {
  const size = designSize * SURFACE_RENDER_SCALE;
  return frameHitRect(size, size);
};

/** The lamp's grab area: its authored 160 design px target. */
export const LAMP_HIT_AREA = hitAreaOf(TARGET_RECTS.lamp.width);

/** A puppet's grab area: the authored 140 design px puppet target. */
export const PUPPET_HIT_AREA = hitAreaOf(TARGET_RECTS['puppet-moon'].width);

/**
 * Enables or disables dragging on one prop.
 *
 * Phaser destroys `scene.sys` before the scene's DESTROY listener runs, so a
 * teardown must not call into input again (the teach-cog precedent). The
 * configuration form keeps the hand cursor and marks the object draggable in
 * the same call that installs the custom hit area.
 */
export const setPropDraggable = (
  scene: Phaser.Scene,
  sprite: Phaser.GameObjects.Image,
  hitArea: FrameHitRect,
  enabled: boolean,
): void => {
  const systems: Phaser.Scenes.Systems | undefined = scene.sys;
  if (systems === undefined) {
    return;
  }
  if (!enabled) {
    sprite.disableInteractive();
    return;
  }
  // The props are made interactive when the art is created. Phaser's
  // `setInteractive` only re-enables an object that already has an
  // InteractiveObject and ignores the rest of a config, so the authored grab
  // area and the drag flag must be applied through that existing object.
  if (sprite.input === null) {
    sprite.setInteractive({
      hitArea,
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      useHandCursor: true,
    });
  } else {
    sprite.input.hitArea = hitArea;
    sprite.input.hitAreaCallback = Phaser.Geom.Rectangle.Contains;
    sprite.setInteractive();
  }
  scene.input.setDraggable(sprite);
};