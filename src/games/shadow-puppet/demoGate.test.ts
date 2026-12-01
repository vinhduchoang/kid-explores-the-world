import { describe, expect, it, vi } from 'vitest';

import { createDemoGate } from './demoGate';

/**
 * The guide's demonstration gate (HR-9; CK-14).
 *
 * The gate serializes the ghost-hand demos: a demo that loses to a newer one
 * must settle `false`. The regression pinned here is a killed tween leaving
 * the mission step awaiting it pending forever.
 */

describe('demonstration gate', () => {
  it('settles a current demo when it completes', () => {
    const gate = createDemoGate();
    const completion = vi.fn();

    const token = gate.begin(completion);

    expect(gate.complete(token, true)).toBe(true);
    expect(completion).toHaveBeenCalledTimes(1);
    expect(completion).toHaveBeenCalledWith(true);
  });

  it('settles a superseded demo false before the newer demo takes over', () => {
    const gate = createDemoGate();
    const superseded = vi.fn();
    const current = vi.fn();

    gate.begin(superseded);
    gate.begin(current);

    expect(superseded).toHaveBeenCalledTimes(1);
    expect(superseded).toHaveBeenCalledWith(false);
    expect(current).not.toHaveBeenCalled();
  });

  it('ignores a stale completion so an old tween cannot settle the newer caller', () => {
    const gate = createDemoGate();
    const first = vi.fn();
    const second = vi.fn();

    const staleToken = gate.begin(first);
    const currentToken = gate.begin(second);

    expect(gate.complete(staleToken, true)).toBe(false);
    expect(second).not.toHaveBeenCalled();

    expect(gate.complete(currentToken, true)).toBe(true);
    expect(second).toHaveBeenCalledWith(true);
    expect(first).toHaveBeenCalledTimes(1);
  });

  it('settles a pending demo false on cancel and ignores later completions', () => {
    const gate = createDemoGate();
    const completion = vi.fn();

    const token = gate.begin(completion);
    gate.cancel();

    expect(completion).toHaveBeenCalledTimes(1);
    expect(completion).toHaveBeenCalledWith(false);
    expect(gate.complete(token, true)).toBe(false);
    expect(completion).toHaveBeenCalledTimes(1);
  });

  it('reports no completion when nothing is pending', () => {
    const gate = createDemoGate();

    expect(gate.complete(0, true)).toBe(false);
    gate.cancel();
  });
});