/**
 * The mounted tool belt: card creation, state sync, and teardown.
 *
 * `toolBelt.ts` is the public seam; this module owns the mount, the card set,
 * and the sync fold. The pointer layer lives in `toolBeltDrag.ts`: a card is
 * created only when the committed state gains a part (the auto-collect pop),
 * and a release hands the point to the bench, whose outcome the belt animates
 * (BR-RESCUE-05, CK-5).
 */

import type Phaser from 'phaser';

import type { PartKind } from '../assemblyRules';
import { TOOL_CARD_SIZE } from '../content/targets';
import type { BeltView } from '../toolBeltRules';
import { PART_TEXTURE_KEYS, type PartReleaseOutcome } from './assemblyBench';
import {
  BELT_DEPTH,
  CARD_POP_MS,
  beltCardSpecs,
  type BeltCardSpec,
} from './toolBeltData';
import { beginDrag, createBeltDrag } from './toolBeltDrag';
import {
  frameHitArea,
  rectContainsHitArea,
  type ScenePoint,
} from './targetGeometry';

export { BELT_DEPTH, CARD_POP_MS, CARD_SNAP_MS, CARD_WOBBLE_MS } from './toolBeltData';

/** The pop starts small so the card reads as arriving. */
const POP_FROM_SCALE = 0.6;

/** Everything the belt needs from one mounted scene. */
export type ToolBeltOptions = {
  scene: Phaser.Scene;
  getView: () => BeltView;
  /** The bench decides the release; the belt animates the outcome it returns. */
  onRelease: (part: PartKind, point: ScenePoint) => PartReleaseOutcome;
  /** Called when a drag starts so the bench can glow the matching slot. */
  onGlow?: (part: PartKind) => void;
  onCollect?: (part: PartKind) => void;
  reducedMotion?: boolean;
};

/** What the integrated scene may ask of the belt. */
export type ToolBelt = {
  /** Re-derives the cards from the committed state and pops in new ones. */
  sync(): void;
  /** Removes the input listeners and destroys every card. */
  dispose(): void;
};

/** One card under the child's finger. */
export type ActiveDrag = {
  part: PartKind;
  card: Phaser.GameObjects.Image;
  pointerId: number;
  offsetX: number;
  offsetY: number;
};

/** The mutable state the belt handlers share. */
export type BeltMount = {
  scene: Phaser.Scene;
  options: ToolBeltOptions;
  reducedMotion: boolean;
  cards: Map<PartKind, Phaser.GameObjects.Image>;
  settling: Set<PartKind>;
  active: ActiveDrag | null;
  disposed: boolean;
};

/** Creates the shared state for one belt mount. */
const createMount = (options: ToolBeltOptions): BeltMount => ({
  scene: options.scene,
  options,
  reducedMotion: options.reducedMotion ?? false,
  cards: new Map<PartKind, Phaser.GameObjects.Image>(),
  settling: new Set<PartKind>(),
  active: null,
  disposed: false,
});

/** Creates one card at its spec and plays the one-time collect pop. */
const createCard = (mount: BeltMount, spec: BeltCardSpec): void => {
  const card = mount.scene.add
    .image(spec.x, spec.y, PART_TEXTURE_KEYS[spec.part])
    .setDisplaySize(TOOL_CARD_SIZE, TOOL_CARD_SIZE)
    .setDepth(BELT_DEPTH);
  // The custom hit rect anchors at the frame top-left (contract helper).
  card.setInteractive(frameHitArea(card.width, card.height), rectContainsHitArea);
  card.on('pointerdown', (pointer: Phaser.Input.Pointer) =>
    beginDrag(mount, spec, card, pointer),
  );
  mount.cards.set(spec.part, card);
  mount.options.onCollect?.(spec.part);
  if (mount.reducedMotion) return;
  const baseX = card.scaleX;
  const baseY = card.scaleY;
  card.setScale(baseX * POP_FROM_SCALE, baseY * POP_FROM_SCALE);
  mount.scene.tweens.add({
    targets: card,
    scaleX: baseX,
    scaleY: baseY,
    duration: CARD_POP_MS,
    ease: 'Back.easeOut',
  });
};

/** Re-derives every card from the committed state. */
const syncMount = (mount: BeltMount): void => {
  if (mount.disposed) return;
  const specs = beltCardSpecs(mount.options.getView());
  const wanted = new Map(specs.map((spec) => [spec.part, spec]));
  for (const spec of specs) {
    const existing = mount.cards.get(spec.part);
    if (existing === undefined) {
      if (!mount.settling.has(spec.part)) createCard(mount, spec);
      continue;
    }
    const busy = mount.settling.has(spec.part) || mount.active?.part === spec.part;
    if (!busy) existing.setPosition(spec.x, spec.y);
  }
  for (const [part, card] of mount.cards) {
    if (wanted.has(part) || mount.settling.has(part) || mount.active?.part === part) continue;
    card.destroy();
    mount.cards.delete(part);
  }
};

/** Removes the listeners once and destroys every card. */
const disposeMount = (
  mount: BeltMount,
  handlers: ReturnType<typeof createBeltDrag>,
): void => {
  if (mount.disposed) return;
  mount.disposed = true;
  mount.scene.input.off('pointermove', handlers.move);
  mount.scene.input.off('pointerup', handlers.end);
  for (const card of mount.cards.values()) {
    mount.scene.tweens.killTweensOf(card);
    card.destroy();
  }
  mount.cards.clear();
  mount.settling.clear();
  mount.active = null;
};

/** Installs the tool belt for one mount. */
export const createToolBeltMount = (options: ToolBeltOptions): ToolBelt => {
  const mount = createMount(options);
  const sync = (): void => syncMount(mount);
  const handlers = createBeltDrag(mount, sync);
  mount.scene.input.on('pointermove', handlers.move);
  mount.scene.input.on('pointerup', handlers.end);
  return {
    sync,
    dispose: () => disposeMount(mount, handlers),
  };
};