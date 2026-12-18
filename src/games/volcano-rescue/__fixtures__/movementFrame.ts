/**
 * The fake-timer frame helpers shared by the movement suites.
 *
 * The reducer takes `dt` as a parameter, so the tests drive it exactly like
 * the scene's update loop would: `vi.advanceTimersByTime` moves the mocked
 * clock, and the frame helper turns the elapsed fake time into the delta the
 * reducer consumes. Test-only: runtime code never imports this file.
 */

import { vi } from 'vitest';

import {
  advance,
  type MovementAdvance,
  type MovementInput,
  type MovementState,
} from '../movementRules';

/** A fake-timer frame helper: dt flows from the mocked clock, as in the loop. */
export const createFrame = () => {
  let last = Date.now();
  return (state: MovementState, input: MovementInput): MovementAdvance => {
    const now = Date.now();
    const dt = (now - last) / 1000;
    last = now;
    return advance(state, input, dt);
  };
};

/** One 50 ms fake-timer frame, reporting its events by type. */
export const stepFrame = (
  frame: (state: MovementState, input: MovementInput) => MovementAdvance,
  state: MovementState,
  input: MovementInput,
): { state: MovementState; events: string[] } => {
  vi.advanceTimersByTime(50);
  const result = frame(state, input);
  return { state: result.state, events: result.events.map((event) => event.type) };
};