import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createFrame, stepFrame } from './__fixtures__/movementFrame';
import {
  ANIMAL_LOG_PATH,
  JUMP_DISTANCE,
  createMovementState,
  type MovementPath,
} from './movementRules';

/**
 * The pure movement reducer, jump and fall half (CK-33, BR-RESCUE-16,
 * BR-RESCUE-15). The auto-jump fires at every ledge with no jump command, a
 * reachable gap lands and the walk continues, and a too-wide gap falls and
 * bounces back to the last safe spot with no state loss.
 */

/** A path whose gap is WIDER than the jump reach: falls, then bounces. */
const WIDE_GAP_PATH: MovementPath = {
  ground: [
    { from: 0, to: 440 },
    { from: 780, to: 1280 },
  ],
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'performance'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the auto-jump at a ledge', () => {
  it('jumps at the log gap with no jump command anywhere in the input set', () => {
    const frame = createFrame();
    let state = createMovementState(ANIMAL_LOG_PATH);
    const events: string[] = [];

    // Walk right with pad holds only; the input vocabulary has no jump at
    // all (BR-RESCUE-16), so the autoJump event below proves the ledge jump
    // needs no jump command.
    for (let tick = 0; tick < 160 && !events.includes('landed'); tick += 1) {
      const result = stepFrame(frame, state, { type: 'holdPad', direction: 'right' });
      state = result.state;
      events.push(...result.events);
    }

    expect(events).toContain('autoJump');
    expect(events).toContain('landed');
    // Landed past the 600 start: the gap width (160) < reach (180).
    expect(state.x).toBeGreaterThanOrEqual(600);
    expect(state.mode).not.toBe('jumping');
    expect(JUMP_DISTANCE).toBe(180);
  });

  it('crosses the log gap on the way to a far tapped destination', () => {
    const frame = createFrame();
    let state = createMovementState(ANIMAL_LOG_PATH);
    const seen: string[] = [];

    state = frame(state, { type: 'tapDestination', x: 700 }).state;
    for (let tick = 0; tick < 200 && state.mode !== 'idle'; tick += 1) {
      const result = stepFrame(frame, state, { type: 'none' });
      state = result.state;
      seen.push(...result.events);
    }

    expect(seen).toContain('autoJump');
    expect(seen).toContain('landed');
    expect(seen).toContain('destinationReached');
    expect(state.x).toBe(700);
  });

  it('keeps the pad-held walk alive after landing on the far side', () => {
    const frame = createFrame();
    let state = createMovementState(ANIMAL_LOG_PATH);
    const seen: string[] = [];

    for (let tick = 0; tick < 160 && !seen.includes('landed'); tick += 1) {
      const result = stepFrame(frame, state, { type: 'holdPad', direction: 'right' });
      state = result.state;
      seen.push(...result.events);
    }

    expect(state.mode).toBe('walking');
    expect(state.x).toBeGreaterThanOrEqual(600);
  });
});

describe('the fall bounce', () => {
  it('falls at a gap wider than the jump and bounces to the last safe spot', () => {
    const frame = createFrame();
    let state = createMovementState(WIDE_GAP_PATH);
    const events: string[] = [];
    const beforeFalling = 440;

    for (let tick = 0; tick < 160 && !events.includes('bouncedBack'); tick += 1) {
      const result = stepFrame(frame, state, { type: 'holdPad', direction: 'right' });
      state = result.state;
      events.push(...result.events);
    }

    expect(events).toContain('autoJump');
    expect(events).toContain('fell');
    expect(events).toContain('bouncedBack');
    // No state loss: the child is back on the last grounded spot, idle.
    expect(state.x).toBe(beforeFalling);
    expect(state.lastSafeX).toBe(beforeFalling);
    expect(state.y).toBe(0);
    expect(state.mode).toBe('idle');
    expect(state.walkTarget).toBeUndefined();
  });

  it('cancels a tapped destination when the fall bounces back', () => {
    const frame = createFrame();
    let state = createMovementState(WIDE_GAP_PATH);

    state = frame(state, { type: 'tapDestination', x: 900 }).state;
    for (let tick = 0; tick < 160 && state.mode !== 'idle'; tick += 1) {
      state = stepFrame(frame, state, { type: 'none' }).state;
    }

    expect(state.mode).toBe('idle');
    expect(state.x).toBe(440);
    expect(state.walkTarget).toBeUndefined();
  });
});