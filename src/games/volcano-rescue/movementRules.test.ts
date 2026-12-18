import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createFrame, stepFrame } from './__fixtures__/movementFrame';
import {
  WALK_SPEED,
  createMovementState,
  type MovementState,
} from './movementRules';

/**
 * The pure movement reducer, input half (CK-33, BR-RESCUE-16).
 *
 * Hold-pad walking, the dead-zone-free full-speed advance, tap-ground walking
 * with a single arrival, and the path-end clamp. The jump and fall physics
 * lives in `movementJump.test.ts`; both suites share the fake-timer frame
 * helpers from `__fixtures__/movementFrame`.
 */

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'performance'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('hold-pad walking with fake timers', () => {
  it('advances at full speed while held and stops on release', () => {
    const frame = createFrame();
    let state = createMovementState();

    const pressed = frame(state, { type: 'holdPad', direction: 'right' });
    expect(pressed.events).toEqual([{ type: 'walkStarted' }]);
    state = pressed.state;

    vi.advanceTimersByTime(500);
    let result = frame(state, { type: 'holdPad', direction: 'right' });
    expect(result.state.x).toBeCloseTo(WALK_SPEED * 0.5, 5);
    expect(result.state.mode).toBe('walking');

    // Release: the walk stops with a report.
    state = result.state;
    result = frame(state, { type: 'none' });
    expect(result.events).toEqual([{ type: 'walkStopped' }]);
    expect(result.state.mode).toBe('idle');

    // No drift while idle.
    const held0 = result.state.x;
    vi.advanceTimersByTime(700);
    expect(frame(result.state, { type: 'none' }).state.x).toBe(held0);
  });

  it('has no analog dead zone: the very first millisecond moves the full step', () => {
    const frame = createFrame();
    const start = createMovementState();

    vi.advanceTimersByTime(1);
    const moved = frame(start, { type: 'holdPad', direction: 'right' });
    expect(moved.state.x).toBeCloseTo(WALK_SPEED * 0.001, 5);
    expect(moved.state.x).toBeGreaterThan(0);
  });

  it('walks left with the same no-dead-zone rule', () => {
    const frame = createFrame();
    const start: MovementState = { ...createMovementState(), x: 300, lastSafeX: 300 };

    frame(start, { type: 'holdPad', direction: 'left' });
    vi.advanceTimersByTime(250);
    const moved = frame(start, { type: 'holdPad', direction: 'left' });
    expect(moved.state.x).toBeCloseTo(300 - WALK_SPEED * 0.25, 5);
  });
});

describe('tap-ground walking', () => {
  it('walks to the tapped destination and reports the arrival once', () => {
    const frame = createFrame();
    let state = createMovementState();
    let arrivals = 0;

    state = frame(state, { type: 'tapDestination', x: 300 }).state;
    for (let tick = 0; tick < 40 && state.mode !== 'idle'; tick += 1) {
      const result = stepFrame(frame, state, { type: 'none' });
      state = result.state;
      arrivals += result.events.filter((type) => type === 'destinationReached').length;
    }

    expect(state.x).toBe(300);
    expect(state.mode).toBe('idle');
    expect(arrivals).toBe(1);
  });

  it('keeps walking to the destination without any held input', () => {
    const frame = createFrame();
    let state = createMovementState();

    state = frame(state, { type: 'tapDestination', x: 200 }).state;
    state = stepFrame(frame, state, { type: 'none' }).state;
    state = stepFrame(frame, state, { type: 'none' }).state;
    expect(state.mode).toBe('walking');
    expect(state.x).toBeGreaterThan(0);
  });

  it('snaps the tapped destination to dry ground, never into a gap', () => {
    const frame = createFrame();
    const state = createMovementState();

    const insideTheGap = frame(state, { type: 'tapDestination', x: 520 });
    expect(insideTheGap.state.walkTarget).toBe(440);
  });

  it('treats a tap on the child own spot as already arrived', () => {
    const frame = createFrame();
    const state = createMovementState();

    const result = frame(state, { type: 'tapDestination', x: 0 });
    expect(result.events).toContainEqual({ type: 'destinationReached' });
    expect(result.state.mode).toBe('idle');
    expect(result.state.x).toBe(0);
  });
});

describe('path-end behaviour', () => {
  it('stops at the last segment end instead of walking off the world', () => {
    const frame = createFrame();
    let state: MovementState = { ...createMovementState(), x: 1200, lastSafeX: 1200 };

    state = frame(state, { type: 'holdPad', direction: 'right' }).state;
    for (let tick = 0; tick < 40 && state.mode !== 'idle'; tick += 1) {
      state = stepFrame(frame, state, { type: 'holdPad', direction: 'right' }).state;
    }

    expect(state.x).toBe(1280);
    expect(state.mode).toBe('idle');
  });
});