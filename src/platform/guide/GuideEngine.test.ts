import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GUIDE_DEMO_DELAY_MS, GUIDE_REPEAT_DELAY_MS } from './GuideEngine';
import {
  createHarness,
  DRAG_DESTINATION,
  expectedShortLine,
  guideLine,
  TARGET,
} from './__fixtures__/guideEngineFixtures';

describe('GuideEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('repeats the short line and pulses once exactly at 6 000 ms', () => {
    const harness = createHarness();
    const step = harness.prompt();

    expect(harness.sayLine).toHaveBeenCalledWith(guideLine());
    expect(harness.onLine).toHaveBeenCalledWith(guideLine());

    vi.advanceTimersByTime(GUIDE_REPEAT_DELAY_MS - 1);
    expect(harness.onPulse).not.toHaveBeenCalled();
    expect(harness.onGhostHand).not.toHaveBeenCalled();
    expect(harness.sayLine).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(harness.onPulse).toHaveBeenCalledTimes(1);
    expect(harness.onPulse).toHaveBeenCalledWith(TARGET);
    expect(harness.sayLine).toHaveBeenCalledTimes(2);
    expect(harness.sayLine.mock.calls[1]?.[0]).toEqual(expectedShortLine());
    expect(harness.onLine).toHaveBeenLastCalledWith(expectedShortLine());

    vi.advanceTimersByTime(1);
    expect(harness.onPulse).toHaveBeenCalledTimes(1);
    expect(harness.sayLine).toHaveBeenCalledTimes(2);

    step.cancel();
  });

  it('shows one ghost hand exactly at 12 000 ms and keeps a critical step waiting', async () => {
    const harness = createHarness();
    const step = harness.prompt({ action: 'drag', dragTo: DRAG_DESTINATION, critical: true });

    vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS - 1);
    expect(harness.onPulse).toHaveBeenCalledTimes(1);
    expect(harness.onGhostHand).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(harness.onGhostHand).toHaveBeenCalledTimes(1);
    expect(harness.onGhostHand).toHaveBeenCalledWith(TARGET, DRAG_DESTINATION, 'drag');

    vi.advanceTimersByTime(1);
    expect(harness.onGhostHand).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS);
    expect(harness.onGhostHand).toHaveBeenCalledTimes(1);
    expect(harness.onCheer).not.toHaveBeenCalled();

    step.complete();
    await expect(step.outcome).resolves.toBe('acted');
  });

  it('auto-advances a non-critical step after the demo with one cheer', async () => {
    const harness = createHarness();
    const step = harness.prompt();

    vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS);

    expect(harness.onGhostHand).toHaveBeenCalledTimes(1);
    expect(harness.onGhostHand).toHaveBeenCalledWith(TARGET, undefined, 'tap');
    expect(harness.onCheer).toHaveBeenCalledTimes(1);
    await expect(step.outcome).resolves.toBe('auto');

    // The first outcome wins: a later complete/cancel cannot rewrite history.
    step.complete();
    step.cancel();
    await expect(step.outcome).resolves.toBe('auto');
  });

  it('resolves target resolvers at each escalation and forwards drag destinations', () => {
    const harness = createHarness();
    const targetResolver = vi.fn(() => TARGET);
    const dragResolver = vi.fn(() => DRAG_DESTINATION);
    const step = harness.prompt({
      action: 'drag',
      target: targetResolver,
      dragTo: dragResolver,
      critical: true,
    });

    vi.advanceTimersByTime(GUIDE_REPEAT_DELAY_MS);
    expect(harness.onPulse).toHaveBeenCalledWith(TARGET);

    vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS - GUIDE_REPEAT_DELAY_MS);
    expect(harness.onGhostHand).toHaveBeenCalledWith(TARGET, DRAG_DESTINATION, 'drag');
    expect(targetResolver).toHaveBeenCalledTimes(2);
    expect(dragResolver).toHaveBeenCalledTimes(1);

    step.cancel();
  });

  it('keeps escalating when narration rejects', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const harness = createHarness({
      sayLine: async () => {
        throw new Error('voice unavailable');
      },
    });
    const step = harness.prompt();

    await Promise.resolve();
    vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS);

    expect(harness.onPulse).toHaveBeenCalledTimes(1);
    expect(harness.onGhostHand).toHaveBeenCalledTimes(1);
    await expect(step.outcome).resolves.toBe('auto');
    expect(warning).toHaveBeenCalled();
  });
});