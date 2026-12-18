/**
 * The tool belt's pointer layer: grab, drag, and the settle after a release.
 *
 * The handlers move the one card the child grabbed and never create or clone
 * anything. On release the bench's pure decision names the outcome; a snap
 * tweens onto the slot centre and a wobble returns the card to its home spot
 * with no state change (BR-RESCUE-05, CK-5). Only `endDrag` ever reports a
 * release, so a drag that is cancelled during teardown cannot commit.
 */

import type Phaser from 'phaser';

import type { PartKind } from '../assemblyRules';
import {
  CARD_SNAP_MS,
  CARD_WOBBLE_MS,
  beltCardSpecs,
  type BeltCardSpec,
} from './toolBeltData';
import type { BeltMount } from './toolBeltMount';

/** The two scene-level handlers, kept for exact removal. */
export type BeltHandlers = {
  move(pointer: Phaser.Input.Pointer): void;
  end(pointer: Phaser.Input.Pointer): void;
};

/** Grab start: at most one card, and none while a settle tween runs. */
export const beginDrag = (
  mount: BeltMount,
  spec: BeltCardSpec,
  card: Phaser.GameObjects.Image,
  pointer: Phaser.Input.Pointer,
): void => {
  if (mount.disposed || mount.active !== null || mount.settling.has(spec.part)) return;
  mount.active = {
    part: spec.part,
    card,
    pointerId: pointer.id,
    offsetX: card.x - pointer.worldX,
    offsetY: card.y - pointer.worldY,
  };
  mount.scene.children.bringToTop(card);
  // Drag-to-glow: the bench points the child at the part's only matching slot.
  mount.options.onGlow?.(spec.part);
};

/** Free drag under the finger; only `endDrag` ever reports the release. */
const moveDrag = (mount: BeltMount, pointer: Phaser.Input.Pointer): void => {
  if (mount.active === null || pointer.id !== mount.active.pointerId) return;
  const { card, offsetX, offsetY } = mount.active;
  card.setPosition(pointer.worldX + offsetX, pointer.worldY + offsetY);
};

/**
 * Ends one settle: destroy a placed card, or leave a wobbled one registered.
 *
 * A wobbled card stays on the belt and must stay in the card map: deleting the
 * entry without destroying the card made the next sync create a duplicate that
 * sat on top of the real card and blocked the child's next drag.
 */
const settle = (
  mount: BeltMount,
  part: PartKind,
  card: Phaser.GameObjects.Image,
  destroy: boolean,
  sync: () => void,
): void => {
  mount.settling.delete(part);
  if (!destroy) {
    sync();
    return;
  }
  mount.cards.delete(part);
  card.destroy();
  sync();
};

/** Release: the bench decides, then the belt plays the named outcome. */
const endDrag = (
  mount: BeltMount,
  pointer: Phaser.Input.Pointer,
  sync: () => void,
): void => {
  if (mount.active === null || pointer.id !== mount.active.pointerId) return;
  const drag = mount.active;
  mount.active = null;
  const outcome = mount.options.onRelease(drag.part, { x: drag.card.x, y: drag.card.y });
  mount.settling.add(drag.part);
  mount.scene.tweens.killTweensOf(drag.card);
  if (outcome.kind === 'snap') {
    mount.scene.tweens.add({
      targets: drag.card,
      x: outcome.to.x,
      y: outcome.to.y,
      duration: CARD_SNAP_MS,
      ease: 'Sine.easeOut',
      onComplete: () => settle(mount, drag.part, drag.card, true, sync),
    });
    return;
  }
  const home = beltCardSpecs(mount.options.getView()).find((spec) => spec.part === drag.part);
  mount.scene.tweens.add({
    targets: drag.card,
    x: home?.x ?? drag.card.x,
    y: home?.y ?? drag.card.y,
    duration: CARD_WOBBLE_MS,
    ease: 'Back.easeOut',
    onComplete: () => settle(mount, drag.part, drag.card, false, sync),
  });
};

/** Binds the mount into the two scene-level handler shapes. */
export const createBeltDrag = (mount: BeltMount, sync: () => void): BeltHandlers => ({
  move: (pointer) => moveDrag(mount, pointer),
  end: (pointer) => endDrag(mount, pointer, sync),
});