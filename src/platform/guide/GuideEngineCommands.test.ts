import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GUIDE_DEMO_DELAY_MS, GUIDE_REPEAT_DELAY_MS } from './GuideEngine';
import { createHarness, guideLine } from './__fixtures__/guideEngineFixtures';

describe('GuideEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('clears every timer on complete so no escalation fires afterwards', async () => {
    const harness = createHarness();
    const step = harness.prompt();

    vi.advanceTimersByTime(GUIDE_REPEAT_DELAY_MS);
    expect(harness.onPulse).toHaveBeenCalledTimes(1);

    step.complete();
    expect(harness.clearTimeoutSpy).toHaveBeenCalled();
    await expect(step.outcome).resolves.toBe('acted');

    vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS * 2);
    expect(harness.onPulse).toHaveBeenCalledTimes(1);
    expect(harness.onGhostHand).not.toHaveBeenCalled();
    expect(harness.onCheer).not.toHaveBeenCalled();
  });

  it('cancels idempotently and stops every later callback', async () => {
    const harness = createHarness();
    const step = harness.prompt();

    step.cancel();
    step.cancel();

    expect(harness.clearTimeoutSpy).toHaveBeenCalled();
    vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS * 2);
    expect(harness.onPulse).not.toHaveBeenCalled();
    expect(harness.onGhostHand).not.toHaveBeenCalled();
    expect(harness.onCheer).not.toHaveBeenCalled();
    await expect(step.outcome).resolves.toBe('cancelled');
  });

  it('cancelAll cancels every pending prompt and clears their timers', async () => {
    const harness = createHarness();
    const first = harness.prompt({ id: 'first' });
    const second = harness.prompt({ id: 'second' });

    harness.engine.cancelAll();
    vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS * 2);

    await expect(first.outcome).resolves.toBe('cancelled');
    await expect(second.outcome).resolves.toBe('cancelled');
    expect(harness.onPulse).not.toHaveBeenCalled();
    expect(harness.onGhostHand).not.toHaveBeenCalled();
    expect(harness.onCheer).not.toHaveBeenCalled();
  });

  it('say announces and speaks a line, and celebrate invokes the cheer callback', async () => {
    const harness = createHarness();
    const line = guideLine({ helper: 'Mẹ ơi, nhìn này.' });

    await harness.engine.say(line);

    expect(harness.onLine).toHaveBeenCalledWith(line);
    expect(harness.sayLine).toHaveBeenCalledWith(line);

    harness.engine.celebrate();
    expect(harness.onCheer).toHaveBeenCalledTimes(1);
  });
});