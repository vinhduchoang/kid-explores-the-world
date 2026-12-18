/**
 * The pure movement reducer: one-finger side-scroll walk (BR-RESCUE-16, CK-33).
 *
 * This is the repo's first movement game, so the reducer follows the skill's
 * new-system spec exactly: a pure function of (state, input, dt) with no
 * Phaser, no clock reads, and no IO — the scene feeds real frame deltas, and
 * the tests drive it with fake timers. The rules the design pins:
 *
 * - hold a large left/right pad OR tap a ground destination; a pad press
 *   advances the full path immediately (no analog stick, no dead zone);
 * - auto-jump at a ledge is a REQUIREMENT: the jump fires with no jump
 *   command, clearing gaps up to `JUMP_DISTANCE`;
 * - a gap too wide to clear falls and bounces back to the last safe spot
 *   with NO state loss (the safe spot IS the state the reducer returns);
 * - every path, distance, and arc is a fixed constant (BR-RESCUE-22).
 *
 * The walk and jump integration lives in `movementMotion.ts`; this module owns
 * the input vocabulary, the state shape, and the per-frame dispatch.
 */

import { advanceJump, advanceWalk } from './movementMotion';

export type MovementPath = {
  /** Grounded x-ranges, left to right; gaps between them are the ledges. */
  ground: readonly { from: number; to: number }[];
};

/** The chapter-1 animal crossing: the log's gap is a crossable ledge. */
export const ANIMAL_LOG_PATH: MovementPath = {
  ground: [
    { from: 0, to: 440 },
    { from: 600, to: 1280 },
  ],
};

/** Design px per second the child walks at full pad press. */
export const WALK_SPEED = 160;

/** The horizontal distance one auto-jump clears. */
export const JUMP_DISTANCE = 180;

/** The arc's apex height in design px (fixed, deterministic). */
export const JUMP_APEX = 80;

/** How near a destination counts as arrived. */
export const ARRIVAL_EPSILON = 0.5;

export type MovementMode = 'idle' | 'walking' | 'jumping';

export type MovementState = {
  path: MovementPath;
  x: number;
  /** Height above the ground line: 0 grounded, arcs while jumping. */
  y: number;
  facing: 'left' | 'right';
  mode: MovementMode;
  /** True when walking to a tapped destination (continues without input). */
  autoWalk: boolean;
  walkTarget: number | undefined;
  /** The last grounded x; the spot a fall bounces back to. */
  lastSafeX: number;
  /** How far the current auto-jump has travelled, or undefined on ground. */
  jumpTravelled: number | undefined;
};

/** Starts on the log path's left bank, facing right. */
export const createMovementState = (path: MovementPath = ANIMAL_LOG_PATH): MovementState => ({
  path,
  x: path.ground[0].from,
  y: 0,
  facing: 'right',
  mode: 'idle',
  autoWalk: false,
  walkTarget: undefined,
  lastSafeX: path.ground[0].from,
  jumpTravelled: undefined,
});

/** What the scene reports once per input change. */
export type MovementInput =
  | { type: 'none' }
  | { type: 'holdPad'; direction: 'left' | 'right' }
  | { type: 'tapDestination'; x: number };

/** Facts the scene animates; the reducer itself changes nothing else. */
export type MovementEvent =
  | { type: 'walkStarted' }
  | { type: 'walkStopped' }
  | { type: 'autoJump'; gapWidth: number }
  | { type: 'landed' }
  | { type: 'fell' }
  | { type: 'bouncedBack'; safeX: number }
  | { type: 'destinationReached' };

/** One frame's new state plus the facts the scene should animate. */
export type MovementAdvance = { state: MovementState; events: MovementEvent[] };

const DIRECTIONS = { left: -1, right: 1 } as const;

/** Snaps a tap to the nearest grounded x, so a tap can never aim into a gap. */
export const snapDestination = (path: MovementPath, x: number): number => {
  let nearest = path.ground[0].from;
  let distance = Number.POSITIVE_INFINITY;
  for (const segment of path.ground) {
    const clamped = Math.min(Math.max(x, segment.from), segment.to);
    const candidate = Math.abs(x - clamped);
    if (candidate < distance) {
      distance = candidate;
      nearest = clamped;
    }
  }
  return nearest;
};

/**
 * Maps one input change onto the walking intent.
 *
 * A `none` input stops a pad-held walk but never a destination walk. An
 * in-flight auto-jump carries its momentum: the input cannot steer it, and it
 * lands (or falls) on its own — the REQUIREMENT's no-command jump stays
 * physically honest.
 */
const applyInput = (
  state: MovementState,
  input: MovementInput,
): { state: MovementState; events: MovementEvent[] } => {
  if (state.mode === 'jumping') {
    return { state, events: [] };
  }
  if (input.type === 'holdPad') {
    const sign = DIRECTIONS[input.direction];
    const facing = sign === 1 ? 'right' : 'left';
    const alreadyPadWalking =
      state.mode === 'walking' && !state.autoWalk && state.facing === facing;
    return {
      state: {
        ...state,
        mode: 'walking',
        autoWalk: false,
        walkTarget: undefined,
        facing,
      },
      events: alreadyPadWalking ? [] : [{ type: 'walkStarted' }],
    };
  }
  if (input.type === 'tapDestination') {
    const walkTarget = snapDestination(state.path, input.x);
    return {
      state: {
        ...state,
        mode: 'walking',
        autoWalk: true,
        walkTarget,
        facing: walkTarget >= state.x ? 'right' : 'left',
      },
      events: state.mode === 'walking' ? [] : [{ type: 'walkStarted' }],
    };
  }
  // input.type === 'none'.
  if (state.mode === 'walking' && !state.autoWalk) {
    return { state: { ...state, mode: 'idle' }, events: [{ type: 'walkStopped' }] };
  }
  return { state, events: [] };
};

/**
 * Applies one input frame.
 *
 * `dt` is seconds; the caller (the scene loop, or a fake-timer test) supplies
 * it, so the reducer never reads a clock or allocates. Input only chooses the
 * walking intent; the motion integration then runs whatever the mode is, so a
 * released pad never freezes a jump mid-air — and a pad that is STILL held
 * when the jump lands restarts the walk on that same frame.
 */
export const advance = (
  state: MovementState,
  input: MovementInput,
  dt: number,
): MovementAdvance => {
  const intended = applyInput(state, input);
  if (intended.state.mode === 'jumping') {
    const jumped = advanceJump(intended.state, dt);
    // A still-held pad resumes the walk the moment the jump LANDS on the far
    // side; a fall-bounce does not resume (the child re-decides from the safe
    // spot instead of walking straight back into the pit).
    const landed = jumped.events.some((event) => event.type === 'landed');
    const resumed = landed
      ? applyInput(jumped.state, input)
      : { state: jumped.state, events: [] };
    return {
      state: resumed.state,
      events: [...intended.events, ...jumped.events, ...resumed.events],
    };
  }
  if (intended.state.mode === 'walking') {
    const walked = advanceWalk(intended.state, dt);
    return { state: walked.state, events: [...intended.events, ...walked.events] };
  }
  return intended;
};