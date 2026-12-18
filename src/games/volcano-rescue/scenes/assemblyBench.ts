/**
 * The assembly bench view: blueprint ghosts, glow targeting, and drop outcomes.
 * The four-part decision belongs to the pure `assemblyRules.ts` table; this
 * view adds the authored geometry, ghost outlines, and snap/wobble tweens. A
 * wrong drop reports `onWobble` with NO state change (the guide re-prompts);
 * a matching part reports `onSnap` and returns the slot centre (BR-RESCUE-05).
 */

import type Phaser from 'phaser';

import {
  PART_KINDS,
  dropOnSlot,
  glowSlotFor,
  type AssemblyView,
  type PartKind,
  type SlotDecision,
} from '../assemblyRules';
import type { TargetRect } from '../../../platform/contract';
import { TARGET_RECTS, TOOL_CARD_SIZE, type RescueTargetId } from '../content/targets';
import { rectCenter, rectContains, targetCenter, type ScenePoint } from './targetGeometry';
import { playToolSnap } from './zoneMusic';

/** The part art key each part kind uses (registered by the scene textures). */
export const PART_TEXTURE_KEYS: Readonly<Record<PartKind, string>> = {
  wheels: 'part-wheels',
  hose: 'part-hose',
  tank: 'part-tank',
  pump: 'part-pump',
};

/** The truck chassis drawn under the slots. */
export const BLUEPRINT_TEXTURE_KEY = 'fire-truck-body';

/** The blueprint slot target each part kind owns. */
export const SLOT_TARGET_IDS: Readonly<Record<PartKind, RescueTargetId>> = {
  wheels: 'slot-wheels',
  hose: 'slot-hose',
  tank: 'slot-tank',
  pump: 'slot-pump',
};

/** Ghost outlines are faint until their part clicks in. */
export const GHOST_ALPHA = 0.22;
/** The guide's glow is a brighter, still outline (reduced motion keeps it). */
export const GHOST_GLOW_ALPHA = 0.5;

/** Paint order: the chassis sits under the slots and above the backdrop. */
export const BENCH_DEPTH = 12;

/** The glow pulse length; one soft breath, never a strobe. */
export const GLOW_MS = 420;

/** A released card's outcome: the belt plays the animation it names. */
export type PartReleaseOutcome = { kind: 'snap'; to: ScenePoint } | { kind: 'wobble' };

/** One pure drop resolution: the rule's decision plus the snap destination. */
export type BenchDrop = { decision: SlotDecision; snapTo: ScenePoint };

/** The authored rect of one blueprint slot. */
export const slotRect = (slot: PartKind): TargetRect => TARGET_RECTS[SLOT_TARGET_IDS[slot]];

/** The slot under a design-space point, or undefined off the blueprint row. */
export const slotUnderPoint = (point: ScenePoint): PartKind | undefined =>
  PART_KINDS.find((part) => rectContains(slotRect(part), point));

/**
 * Resolves one release without touching any state.
 *
 * A release off every slot wobbles; on a slot the pure 4x4 table decides. The
 * snap destination is the slot centre, so the belt's tween lands exactly where
 * the ghost sits.
 */
export const resolveDrop = (
  view: AssemblyView,
  part: PartKind,
  point: ScenePoint,
): BenchDrop => {
  const slot = slotUnderPoint(point);
  if (slot === undefined) {
    return { decision: { kind: 'wobble' }, snapTo: { x: point.x, y: point.y } };
  }
  return { decision: dropOnSlot(view, part, slot), snapTo: rectCenter(slotRect(slot)) };
};

/** Everything the bench needs from one mounted scene. */
export type AssemblyBenchOptions = {
  scene: Phaser.Scene;
  getView: () => AssemblyView;
  onSnap: (part: PartKind) => void;
  onWobble: (part: PartKind) => void;
  reducedMotion?: boolean;
  /** True while the repair station is on stage; defaults to always visible. */
  zoneVisible?: () => boolean;
};

/** What the integrated scene may ask of the bench. */
export type AssemblyBench = {
  /** Decides one part release, animates the glow context, and reports it. */
  dropAt(part: PartKind, point: ScenePoint): PartReleaseOutcome;
  /** Pulses the matching slot for a dragged part (the guide's glow). */
  glow(part: PartKind): void;
  sync(): void;
  dispose(): void;
};

/** The bench's created art. */
type BenchArt = {
  blueprint: Phaser.GameObjects.Image;
  ghosts: Record<PartKind, Phaser.GameObjects.Image>;
};

/** Creates the chassis and one ghost outline per slot. */
const createBenchArt = (scene: Phaser.Scene): BenchArt => {
  const truck = targetCenter('truck');
  const blueprint = scene.add
    .image(truck.x, truck.y, BLUEPRINT_TEXTURE_KEY)
    .setDisplaySize(TARGET_RECTS.truck.width, TARGET_RECTS.truck.height)
    .setAlpha(0.95)
    .setDepth(BENCH_DEPTH);
  const ghosts = {} as Record<PartKind, Phaser.GameObjects.Image>;
  for (const part of PART_KINDS) {
    const center = rectCenter(slotRect(part));
    ghosts[part] = scene.add
      .image(center.x, center.y, PART_TEXTURE_KEYS[part])
      .setDisplaySize(TOOL_CARD_SIZE, TOOL_CARD_SIZE)
      .setAlpha(GHOST_ALPHA)
      .setDepth(BENCH_DEPTH + 1);
  }
  return { blueprint, ghosts };
};

/** Pulses one slot's ghost; reduced motion keeps a still highlight. */
const pulseGlow = (
  scene: Phaser.Scene,
  ghost: Phaser.GameObjects.Image,
  reducedMotion: boolean,
): void => {
  scene.tweens.killTweensOf(ghost);
  if (reducedMotion) {
    ghost.setAlpha(GHOST_GLOW_ALPHA);
    return;
  }
  scene.tweens.add({
    targets: ghost,
    alpha: { from: GHOST_ALPHA, to: GHOST_GLOW_ALPHA },
    duration: GLOW_MS,
    yoyo: true,
    repeat: 2,
    ease: 'Sine.easeInOut',
    onComplete: () => ghost.setAlpha(GHOST_ALPHA),
  });
};

/** Installs the assembly bench for one mount. */
export const createAssemblyBench = (options: AssemblyBenchOptions): AssemblyBench => {
  const { scene } = options;
  const reducedMotion = options.reducedMotion ?? false;
  const art = createBenchArt(scene);
  let disposed = false;

  const sync = (): void => {
    if (disposed) return;
    const stageVisible = options.zoneVisible?.() ?? true;
    art.blueprint.setVisible(stageVisible);
    const view = options.getView();
    for (const part of PART_KINDS) {
      const ghost = art.ghosts[part];
      ghost.setVisible(stageVisible).setAlpha(view.placedParts[part] === true ? 1 : GHOST_ALPHA);
    }
  };

  const glow = (part: PartKind): void => {
    if (disposed) return;
    pulseGlow(scene, art.ghosts[glowSlotFor(part)], reducedMotion);
  };

  const dropAt = (part: PartKind, point: ScenePoint): PartReleaseOutcome => {
    const { decision, snapTo } = resolveDrop(options.getView(), part, point);
    if (decision.kind === 'wobble') {
      options.onWobble(part);
      return { kind: 'wobble' };
    }
    options.onSnap(part);
    playToolSnap();
    return { kind: 'snap', to: snapTo };
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    art.blueprint.destroy();
    for (const part of PART_KINDS) {
      scene.tweens.killTweensOf(art.ghosts[part]);
      art.ghosts[part].destroy();
    }
  };

  return { dropAt, glow, sync, dispose };
};