/**
 * The scene's only input wiring: one generous drag area, one active toy.
 *
 * Phaser's scene-level drag events are installed once in `create` and removed
 * on teardown. The handlers move the object the child grabbed and never add,
 * clone, or re-create anything (CK-33). Non-active toys are made
 * non-interactive, so a stray finger cannot move a waiting toy.
 */

import Phaser from 'phaser';

import { SURFACE_RENDER_SCALE, frameHitRect } from '../../../platform/contract';

/**
 * A custom hit area is measured in texture pixels, not design pixels.
 *
 * 180 design px still renders at 144 CSS px on the 4:3 reference viewport;
 * with a 2x texture the same area is 360 texture px. A default (frame-based)
 * hit area needs no such conversion. The custom rectangle anchors at the
 * frame top-left (0, 0) through the contract's `frameHitRect`: Phaser adds
 * the display origin before the callback, so a centred rectangle would cover
 * only the top-left quadrant.
 */
const TOY_HIT_WIDTH = 180 * SURFACE_RENDER_SCALE;
const TOY_HIT_AREA = frameHitRect(TOY_HIT_WIDTH, TOY_HIT_WIDTH);

/** Called when the child releases a dragged toy. */
export type DragDropHandler = (
  toy: Phaser.GameObjects.Image,
  pointer: Phaser.Input.Pointer,
) => void;

/** The two operations phases need from the input layer. */
export type DragInput = {
  setDraggable(toy: Phaser.GameObjects.Image, draggable: boolean): void;
  dispose(): void;
};

/** Installs scene-level drag handlers and returns the phase-facing surface. */
export const createDragInput = (scene: Phaser.Scene, onDrop: DragDropHandler): DragInput => {
  let dragging: Phaser.GameObjects.Image | null = null;

  const handleStart = (
    _pointer: Phaser.Input.Pointer,
    object: Phaser.GameObjects.GameObject,
  ): void => {
    if (!(object instanceof Phaser.GameObjects.Image)) {
      return;
    }
    dragging = object;
    scene.children.bringToTop(object);
  };

  const handleDrag = (
    _pointer: Phaser.Input.Pointer,
    object: Phaser.GameObjects.GameObject,
    dragX: number,
    dragY: number,
  ): void => {
    if (!(object instanceof Phaser.GameObjects.Image) || object !== dragging) {
      return;
    }
    object.setPosition(dragX, dragY);
  };

  const handleEnd = (
    pointer: Phaser.Input.Pointer,
    object: Phaser.GameObjects.GameObject,
  ): void => {
    if (!(object instanceof Phaser.GameObjects.Image) || object !== dragging) {
      return;
    }
    dragging = null;
    onDrop(object, pointer);
  };

  scene.input.on(Phaser.Input.Events.DRAG_START, handleStart);
  scene.input.on(Phaser.Input.Events.DRAG, handleDrag);
  scene.input.on(Phaser.Input.Events.DRAG_END, handleEnd);

  return {
    setDraggable: (toy, draggable) => {
      // Phaser destroys `scene.sys` before the scene's DESTROY listener runs,
      // so a phase cancelled during teardown must not call into input again.
      const systems: Phaser.Scenes.Systems | undefined = scene.sys;
      if (systems === undefined) {
        return;
      }
      if (!draggable) {
        toy.disableInteractive();
        return;
      }
      toy.setInteractive(TOY_HIT_AREA, Phaser.Geom.Rectangle.Contains);
      scene.input.setDraggable(toy);
    },
    dispose: () => {
      scene.input.off(Phaser.Input.Events.DRAG_START, handleStart);
      scene.input.off(Phaser.Input.Events.DRAG, handleDrag);
      scene.input.off(Phaser.Input.Events.DRAG_END, handleEnd);
      dragging = null;
    },
  };
};