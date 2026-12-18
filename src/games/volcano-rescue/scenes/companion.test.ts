import { describe, expect, it } from 'vitest';

import { createDemoGate } from '../../../platform/contract';
import {
  PIP_DEMO_MS,
  PIP_FOLLOW_DISTANCE,
  PIP_MARGIN,
  PIP_POINT_MS,
  pipFacingFor,
  pipFollowPose,
  runCompanionDemo,
} from './companion';

/**
 * The Pip companion's pure poses and its demo-gate usage (CK-24, CK-35).
 *
 * Pip follows one step behind An inside the surface margins and faces the way
 * a target lies. Demonstrations run through the contract gate: a newer demo
 * supersedes an older one, whose promise resolves false instead of hanging.
 */

describe('the follow pose', () => {
  it('stands one step behind An in the facing direction', () => {
    expect(pipFollowPose(500, 540, 'right')).toEqual({ x: 410, y: 540, flipX: false });
    expect(pipFollowPose(500, 540, 'left')).toEqual({ x: 590, y: 540, flipX: true });
    expect(PIP_FOLLOW_DISTANCE).toBe(90);
  });

  it('clamps inside the surface margins at both edges', () => {
    expect(pipFollowPose(10, 540, 'right').x).toBe(PIP_MARGIN);
    expect(pipFollowPose(1270, 540, 'left').x).toBe(1280 - PIP_MARGIN);
    expect(pipFollowPose(60, 540, 'right', 800).x).toBe(PIP_MARGIN);
  });
});

describe('the pointing facing', () => {
  it('flips only for a target on Pip\'s left', () => {
    expect(pipFacingFor(400, 300)).toBe(true);
    expect(pipFacingFor(400, 500)).toBe(false);
    expect(pipFacingFor(400, 400)).toBe(false);
  });
});

describe('demos through the contract gate', () => {
  it('resolves true when the scheduled motion completes', async () => {
    const gate = createDemoGate();
    const demo = runCompanionDemo(gate, (done) => done());

    await expect(demo).resolves.toBe(true);
  });

  it('settles a superseded demo false so an awaiting step cannot hang', async () => {
    const gate = createDemoGate();
    let staleDone: (() => void) | undefined;
    const first = runCompanionDemo(gate, (done) => {
      staleDone = done;
    });
    const second = runCompanionDemo(gate, (done) => done());

    await expect(first).resolves.toBe(false);
    await expect(second).resolves.toBe(true);
    // The superseded motion's completion is ignored by the gate.
    staleDone?.();
    await expect(second).resolves.toBe(true);
  });

  it('keeps the point shorter than the demonstration', () => {
    expect(PIP_POINT_MS).toBeGreaterThan(0);
    expect(PIP_POINT_MS).toBeLessThan(PIP_DEMO_MS);
  });
});