/**
 * Pure interaction rules for the festival stage (HR-9, BR-SHADOW-10, CK-14).
 *
 * The scene-level drag controller and the mission controllers ask these
 * functions what a release means; every answer is a plain value, so the whole
 * drop-and-snap decision is unit-tested without Phaser or a canvas.
 *
 * Two rules live here because they share the same geometry:
 *
 * - which prop may be dragged in the committed story state;
 * - where a released drag belongs: a snap onto the lamp stand or a rail
 *   detent, or a wobble-and-return that leaves the machine state untouched.
 *
 * Mission 2 slide semantics (the Phase-2 review note): a puppet placed during
 * mission 2 is NOT draggable again. The brief pins three medium shadows for
 * that mission and gives the size match to mission 3, so the machine's
 * permissive `m2-rack` detent guard stays unused by design; a release on a
 * locked puppet still wobbles and returns rather than advancing anything.
 */

import type { ShadowLineId } from './content/lines';
import { TARGET_RECTS } from './content/targets';
import {
  GEOMETRY,
  PUPPET_IDS,
  RAIL_IDS,
  detentFor,
  type DetentId,
  type PuppetId,
  type RailId,
} from './projection';
import type { StoryEvent } from './storyEffects';
import {
  DEFAULT_DETENT,
  HOME_RAILS,
  TARGET_DETENTS,
  type StoryState,
} from './storyState';

/** The committed story fields a drag decision reads. */
export type DragState = Pick<StoryState, 'mission' | 'beat' | 'lamp' | 'placed' | 'detents'>;

/** What the child is dragging. */
export type DraggedItem = { kind: 'lamp' } | { kind: 'puppet'; puppet: PuppetId };

/** A released drag that lands: the controller tweens, then commits this. */
export type SnapDecision =
  | { kind: 'lamp-snap' }
  | { kind: 'puppet-snap'; puppet: PuppetId; detent: DetentId; placement: boolean };

/** The full decision for one release; a wobble commits nothing. */
export type DropDecision = SnapDecision | { kind: 'wobble-return' };

/** A point in the game's design pixels. */
export type DragPoint = { x: number; y: number };

/**
 * How far from its home rail a released puppet still counts as on-rail.
 * Half the authored 140 px puppet, so a finger may release with the sprite
 * centred within its own footprint of the rail line.
 */
export const RAIL_SNAP_TOLERANCE = 70;

/** How near the stand's light point a released lamp still counts as placed. */
export const STAND_SNAP_RADIUS = 100;

/** The rack target that holds each puppet's sprite before it is placed. */
const RACK_TARGETS = {
  moon: 'puppet-moon',
  bird: 'puppet-bird',
  rabbit: 'puppet-rabbit',
} as const;

/** The centre of a game-space rect. */
const centreOf = (rect: { x: number; y: number; width: number; height: number }): DragPoint => ({
  x: rect.x + rect.width / 2,
  y: rect.y + rect.height / 2,
});

/** The floor spot the lamp rests on before it is lifted. */
export const lampFloorPoint = (): DragPoint => centreOf(TARGET_RECTS.lamp);

/** The stand's light point: the projection origin the lamp snaps to. */
export const lampStandPoint = (): DragPoint => ({ ...GEOMETRY.lamp });

/** The spot a puppet occupies in the rack while it is unplaced. */
export const rackPoint = (puppet: PuppetId): DragPoint =>
  centreOf(TARGET_RECTS[RACK_TARGETS[puppet]]);

/** The spot a puppet occupies on its home rail at one depth detent. */
export const railPoint = (puppet: PuppetId, detent: DetentId): DragPoint => ({
  x: GEOMETRY.detents[detent],
  y: GEOMETRY.rails[HOME_RAILS[puppet]],
});

/** Where a committed puppet visibly lives: the rack until placed, then its rail. */
export const committedPosition = (state: DragState, puppet: PuppetId): DragPoint =>
  state.placed[puppet] === undefined
    ? rackPoint(puppet)
    : railPoint(puppet, state.detents[puppet] ?? DEFAULT_DETENT);

/** True while the lamp may still be lifted from the floor to the stand. */
export const isLampDraggable = (state: DragState): boolean =>
  state.mission === 1 && state.lamp === 'floor';

/**
 * True when this puppet may be dragged in the committed state.
 *
 * Mission 1 arms only the unplaced Mr. Moon; mission 2 arms the two unplaced
 * rack puppets (a placed puppet is locked — see the header); mission 3 arms
 * the placed puppets while the sizes are matched, then locks them once every
 * outline is gold so the composition cannot slip before the bell.
 */
export const isPuppetDraggable = (state: DragState, puppet: PuppetId): boolean => {
  const placed = state.placed[puppet] !== undefined;
  if (state.mission === 1) return puppet === 'moon' && !placed;
  if (state.mission === 2) return puppet !== 'moon' && !placed;
  return placed && state.beat === 'm3-detents';
};

/** True when this puppet's committed detent fills its mission-3 outline. */
export const isSizeMatched = (state: DragState, puppet: PuppetId): boolean =>
  state.detents[puppet] === TARGET_DETENTS[puppet];

/**
 * The first placed puppet, in story order, whose committed detent does not
 * fill its mission-3 outline. Undefined means the whole composition matches.
 *
 * Unplaced puppets are ignored: a hand-edited mission-3 save must not prompt
 * an impossible slide whose detent could never commit.
 */
export const firstUnmatchedPuppet = (state: DragState): PuppetId | undefined =>
  PUPPET_IDS.find(
    (puppet) => state.placed[puppet] !== undefined && !isSizeMatched(state, puppet),
  );

/** The premature-bell line that names each puppet's missing size. */
const PREMATURE_BELL_LINE: Readonly<Record<PuppetId, ShadowLineId>> = {
  moon: 'bellTooSoonMoon',
  bird: 'bellTooSoonBird',
  rabbit: 'bellTooSoonRabbit',
};

/** The premature-bell line for the first puppet that still needs a size. */
export const bellTooSoonLineFor = (state: DragState): ShadowLineId => {
  const puppet = firstUnmatchedPuppet(state);
  return puppet === undefined ? 'bellTooSoon' : PREMATURE_BELL_LINE[puppet];
};

/** The rail whose height is nearest to a released puppet's centre. */
const nearestRail = (y: number): RailId =>
  RAIL_IDS.reduce((nearest, candidate) =>
    Math.abs(y - GEOMETRY.rails[candidate]) < Math.abs(y - GEOMETRY.rails[nearest])
      ? candidate
      : nearest,
  );

/** Design-pixel distance between two points. */
const distance = (from: DragPoint, to: DragPoint): number =>
  Math.hypot(from.x - to.x, from.y - to.y);

/**
 * Decides one released drag from the committed state and the drop point.
 *
 * The lamp snaps only near the stand's light point. A puppet snaps only when
 * its centre is nearest its own home rail and within tolerance. A new
 * placement always lands at the machine's default middle depth (the brief's
 * three medium mission-2 shadows), while a slide snaps to the nearest detent
 * so a wrong detent is simply its own shadow size (TC-SHADOW-12).
 */
export const dropDecision = (
  state: DragState,
  item: DraggedItem,
  drop: DragPoint,
): DropDecision => {
  if (item.kind === 'lamp') {
    if (!isLampDraggable(state)) return { kind: 'wobble-return' };
    return distance(drop, lampStandPoint()) <= STAND_SNAP_RADIUS
      ? { kind: 'lamp-snap' }
      : { kind: 'wobble-return' };
  }
  if (!isPuppetDraggable(state, item.puppet)) return { kind: 'wobble-return' };

  const home = HOME_RAILS[item.puppet];
  const homeY = GEOMETRY.rails[home];
  if (nearestRail(drop.y) !== home || Math.abs(drop.y - homeY) > RAIL_SNAP_TOLERANCE) {
    return { kind: 'wobble-return' };
  }
  const placement = state.placed[item.puppet] === undefined;
  return {
    kind: 'puppet-snap',
    puppet: item.puppet,
    detent: placement ? DEFAULT_DETENT : detentFor(drop.x),
    placement,
  };
};

/** The exact point a snap tweens to. */
export const snapPoint = (decision: SnapDecision): DragPoint =>
  decision.kind === 'lamp-snap'
    ? lampStandPoint()
    : railPoint(decision.puppet, decision.detent);

/** The committed spot a wobbled prop returns to. */
export const returnPoint = (state: DragState, item: DraggedItem): DragPoint =>
  item.kind === 'lamp' ? lampFloorPoint() : committedPosition(state, item.puppet);

/**
 * The machine event one snap reports.
 *
 * The scene reports the fact; the machine owns acceptance, so a placement
 * outside its mission is ignored there rather than judged here (CK-15).
 */
export const commitEventFor = (decision: SnapDecision): StoryEvent => {
  if (decision.kind === 'lamp-snap') {
    return { type: 'lampPlaced' };
  }
  if (decision.placement) {
    return { type: 'puppetPlaced', puppet: decision.puppet, rail: HOME_RAILS[decision.puppet] };
  }
  return { type: 'detentChanged', puppet: decision.puppet, detent: decision.detent };
};