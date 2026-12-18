/**
 * One mounted drag layer: the shared state and the pointer handlers.
 *
 * `dragControls` owns the public seam (sync, demonstration, teardown); this
 * module owns everything the scene-level DRAG_START/DRAG/DRAG_END listeners
 * touch. The mount is passed explicitly to each handler, so no single closure
 * carries the whole input layer and every handler reads on its own.
 *
 * The handlers move the prop the child grabbed and never create or clone
 * anything; a second pointer is ignored while one drag is active. On release
 * the pure `dragRules` decision either commits a home-rail snap after its
 * tween (BR-SHADOW-10) or wobbles a wrong release back with no state change.
 */

import Phaser from 'phaser';

import { createDemoGate, type DemoGate } from '../../../platform/contract';
import {
  dropDecision,
  returnPoint,
  snapPoint,
  type DragState,
  type DraggedItem,
  type SnapDecision,
} from '../dragRules';
import { PUPPET_IDS } from '../projection';
import type { FestivalArt } from './art';
import { tweenSnap, tweenWobble } from './dragTweens';

/** Everything the input layer needs from one mount. */
export type DragControlsOptions = {
  scene: Phaser.Scene;
  art: FestivalArt;
  getState(): DragState;
  isCancelled(): boolean;
  onCommit(decision: SnapDecision): void;
  onWrongDrop(item: DraggedItem): void;
};

/** One prop in flight, under the child's finger. */
type ActiveDrag = {
  item: DraggedItem;
  sprite: Phaser.GameObjects.Image;
};

/** The mutable state every handler of one mount shares. */
export type DragMount = {
  scene: Phaser.Scene;
  art: FestivalArt;
  options: DragControlsOptions;
  demoGate: DemoGate;
  active: ActiveDrag | null;
  settling: boolean;
  disposed: boolean;
};

/** The three scene-level handler shapes, kept for exact removal. */
export type DragHandlers = {
  start(pointer: Phaser.Input.Pointer, object: Phaser.GameObjects.GameObject): void;
  move(
    pointer: Phaser.Input.Pointer,
    object: Phaser.GameObjects.GameObject,
    dragX: number,
    dragY: number,
  ): void;
  end(pointer: Phaser.Input.Pointer, object: Phaser.GameObjects.GameObject): void;
};

/** Creates the shared state for one input mount. */
export const createDragMount = (options: DragControlsOptions): DragMount => ({
  scene: options.scene,
  art: options.art,
  options,
  demoGate: createDemoGate(),
  active: null,
  settling: false,
  disposed: false,
});

/** The sprite a dragged item moves. */
export const spriteOf = (art: FestivalArt, item: DraggedItem): Phaser.GameObjects.Image =>
  item.kind === 'lamp' ? art.lamp : art.puppets[item.puppet];

/** The dragged item a scene object represents, if it is a prop at all. */
const itemOf = (art: FestivalArt, object: Phaser.GameObjects.GameObject): DraggedItem | undefined => {
  if (object === art.lamp) {
    return { kind: 'lamp' };
  }
  for (const puppet of PUPPET_IDS) {
    if (object === art.puppets[puppet]) {
      return { kind: 'puppet', puppet };
    }
  }
  return undefined;
};

/** Grab start: at most one active prop, and none while a tween settles. */
const handleDragStart = (mount: DragMount, object: Phaser.GameObjects.GameObject): void => {
  if (mount.settling || mount.disposed || mount.active !== null) {
    return;
  }
  const item = itemOf(mount.art, object);
  if (item === undefined) {
    return;
  }
  const sprite = spriteOf(mount.art, item);
  mount.active = { item, sprite };
  mount.scene.children.bringToTop(sprite);
};

/** Free drag under the finger; only `DRAG_END` ever commits a position. */
const handleDragMove = (
  mount: DragMount,
  object: Phaser.GameObjects.GameObject,
  dragX: number,
  dragY: number,
): void => {
  if (mount.disposed || mount.active === null || object !== mount.active.sprite) {
    return;
  }
  mount.active.sprite.setPosition(dragX, dragY);
};

/** Release: the pure decision either snaps/commits or wobbles back untouched. */
const handleDragEnd = (mount: DragMount, object: Phaser.GameObjects.GameObject): void => {
  if (mount.disposed || mount.active === null || object !== mount.active.sprite) {
    return;
  }
  const { item, sprite } = mount.active;
  mount.active = null;
  if (mount.options.isCancelled()) {
    return;
  }

  const state = mount.options.getState();
  const decision = dropDecision(state, item, { x: sprite.x, y: sprite.y });

  if (decision.kind === 'wobble-return') {
    mount.options.onWrongDrop(item);
    mount.settling = true;
    tweenWobble(mount.scene, sprite, returnPoint(state, item), () => {
      mount.settling = false;
    });
    return;
  }

  mount.settling = true;
  tweenSnap(mount.scene, sprite, snapPoint(decision), () => {
    mount.settling = false;
    // A drop that lands after teardown or cancellation must not commit.
    if (!mount.disposed && !mount.options.isCancelled()) {
      mount.options.onCommit(decision);
    }
  });
};

/** Binds the mount into the three scene-level handler shapes. */
export const createDragHandlers = (mount: DragMount): DragHandlers => ({
  start: (_pointer, object) => handleDragStart(mount, object),
  move: (_pointer, object, dragX, dragY) => handleDragMove(mount, object, dragX, dragY),
  end: (_pointer, object) => handleDragEnd(mount, object),
});

/** Installs the scene-level listeners once per mount. */
export const installDragHandlers = (mount: DragMount, handlers: DragHandlers): void => {
  const input = mount.scene.input;
  input.on(Phaser.Input.Events.DRAG_START, handlers.start);
  input.on(Phaser.Input.Events.DRAG, handlers.move);
  input.on(Phaser.Input.Events.DRAG_END, handlers.end);
};

/** Removes exactly the handlers `installDragHandlers` installed. */
export const uninstallDragHandlers = (mount: DragMount, handlers: DragHandlers): void => {
  const input = mount.scene.input;
  input.off(Phaser.Input.Events.DRAG_START, handlers.start);
  input.off(Phaser.Input.Events.DRAG, handlers.move);
  input.off(Phaser.Input.Events.DRAG_END, handlers.end);
};