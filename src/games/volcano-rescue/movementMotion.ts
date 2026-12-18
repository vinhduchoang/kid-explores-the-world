/**
 * The pure motion integration behind the movement reducer.
 *
 * One frame of walking or jumping is a plain fold over the state: the walker
 * advances at a fixed speed inside its grounded segment, any ledge fires the
 * command-free auto-jump (BR-RESCUE-16), a reachable gap lands and a too-wide
 * one falls and bounces to the last safe spot with no state loss
 * (BR-RESCUE-15). Every rule is deterministic — no randomness anywhere.
 */

import {
  ARRIVAL_EPSILON,
  JUMP_APEX,
  JUMP_DISTANCE,
  WALK_SPEED,
  type MovementEvent,
  type MovementPath,
  type MovementState,
} from './movementRules';

/** The grounded segment containing x, when one does. */
const groundSegmentAt = (
  path: MovementPath,
  x: number,
): { index: number; segment: { from: number; to: number } } | undefined => {
  const index = path.ground.findIndex((segment) => x >= segment.from && x <= segment.to);
  return index === -1 ? undefined : { index, segment: path.ground[index] };
};

/** The gap walking `direction` out of a segment, when one exists. */
const gapAheadOf = (
  path: MovementPath,
  segmentIndex: number,
  direction: -1 | 1,
): { width: number } | undefined => {
  if (path.ground[segmentIndex + direction] === undefined) return undefined;
  const segment = path.ground[segmentIndex];
  const next = path.ground[segmentIndex + direction];
  return { width: direction === 1 ? next.from - segment.to : segment.from - next.to };
};

/** Starts the auto-jump that EVERY ledge fires, reachable or not. */
const beginJump = (
  state: MovementState,
  edgeX: number,
  gapWidth: number,
  direction: -1 | 1,
): { state: MovementState; events: MovementEvent[] } => ({
  state: {
    ...state,
    x: edgeX,
    y: 0,
    mode: 'jumping',
    facing: direction === 1 ? 'right' : 'left',
    jumpTravelled: 0,
  },
  // The jump fires with NO jump command: this event is the requirement proof.
  events: [{ type: 'autoJump', gapWidth }],
});

/** Advances one jumping frame: forward along the fixed arc, then land or fall. */
export const advanceJump = (
  state: MovementState,
  dt: number,
): { state: MovementState; events: MovementEvent[] } => {
  const sign = state.facing === 'right' ? 1 : -1;
  const travelled = (state.jumpTravelled ?? 0) + WALK_SPEED * dt;
  const x = state.x + sign * WALK_SPEED * dt;
  const inGap = groundSegmentAt(state.path, x) === undefined;

  // A fall: the jump covered its full reach and the gap is still below.
  if (travelled >= JUMP_DISTANCE && inGap) {
    return {
      state: {
        ...state,
        x: state.lastSafeX,
        y: 0,
        mode: 'idle',
        autoWalk: false,
        walkTarget: undefined,
        jumpTravelled: undefined,
      },
      events: [{ type: 'fell' }, { type: 'bouncedBack', safeX: state.lastSafeX }],
    };
  }

  if (!inGap) {
    return {
      state: {
        ...state,
        x,
        lastSafeX: x,
        y: 0,
        mode: state.autoWalk && state.walkTarget !== undefined ? 'walking' : 'idle',
        jumpTravelled: undefined,
      },
      events: [{ type: 'landed' }],
    };
  }
  const progress = Math.min(travelled / JUMP_DISTANCE, 1);
  return {
    state: { ...state, x, y: JUMP_APEX * Math.sin(Math.PI * progress), jumpTravelled: travelled },
    events: [],
  };
};

/** Settles a destination arrival when the walker is grounded. */
const settleArrival = (
  state: MovementState,
  events: MovementEvent[],
): { state: MovementState; events: MovementEvent[] } => {
  if (
    state.mode !== 'jumping' &&
    state.walkTarget !== undefined &&
    Math.abs(state.x - state.walkTarget) <= ARRIVAL_EPSILON
  ) {
    return {
      state: { ...state, x: state.walkTarget, mode: 'idle', autoWalk: false, walkTarget: undefined },
      events: [...events, { type: 'destinationReached' }],
    };
  }
  return { state, events };
};

/** Walks one grounded frame toward the held pad or the tapped destination. */
export const advanceWalk = (
  state: MovementState,
  dt: number,
): { state: MovementState; events: MovementEvent[] } => {
  const target = state.autoWalk ? state.walkTarget : undefined;
  const rawDirection =
    state.autoWalk && target !== undefined
      ? Math.sign(target - state.x)
      : state.facing === 'right'
        ? 1
        : -1;
  if (rawDirection === 0) {
    // A tap on the child's own spot: already there.
    return {
      state: { ...state, mode: 'idle', autoWalk: false, walkTarget: undefined },
      events: [{ type: 'destinationReached' }],
    };
  }
  const direction: -1 | 1 = rawDirection === 1 ? 1 : -1;
  const grounded = groundSegmentAt(state.path, state.x);
  if (grounded === undefined) {
    // Should be unreachable; recover to the safe spot rather than tricking.
    return { state: { ...state, x: state.lastSafeX }, events: [] };
  }

  const step = WALK_SPEED * dt;
  const candidate = state.x + direction * step;
  const within = candidate >= grounded.segment.from && candidate <= grounded.segment.to;
  if (within) {
    // Overshoot clamp: land exactly on a destination inside this frame's step
    // instead of oscillating around it forever.
    const distanceLeft =
      state.walkTarget === undefined
        ? Number.POSITIVE_INFINITY
        : Math.abs(state.walkTarget - state.x);
    const arrival = distanceLeft <= step + ARRIVAL_EPSILON;
    const snap = arrival && state.walkTarget !== undefined ? state.walkTarget : candidate;
    const next: MovementState = {
      ...state,
      x: snap,
      lastSafeX: snap,
      facing: direction === 1 ? 'right' : 'left',
    };
    return settleArrival(next, []);
  }

  // A path end with no gap: clamp and rest.
  const gap = gapAheadOf(state.path, grounded.index, direction);
  if (gap === undefined) {
    const edgeX = direction === 1 ? grounded.segment.to : grounded.segment.from;
    const next: MovementState = {
      ...state,
      x: edgeX,
      lastSafeX: edgeX,
      facing: direction === 1 ? 'right' : 'left',
      mode: 'idle',
      walkTarget: state.walkTarget === edgeX ? undefined : state.walkTarget,
    };
    return {
      state: next,
      events:
        state.walkTarget === edgeX
          ? [{ type: 'destinationReached' }]
          : [{ type: 'walkStopped' }],
    };
  }

  // A ledge: the auto-jump fires for EVERY gap; a too-wide one falls inside
  // `advanceJump` and bounces back.
  const edgeX = direction === 1 ? grounded.segment.to : grounded.segment.from;
  return beginJump({ ...state, lastSafeX: edgeX }, edgeX, gap.width, direction);
};