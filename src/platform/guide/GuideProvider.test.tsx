import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { GuideStep } from '../contract';
import { GUIDE_DEMO_DELAY_MS } from './GuideEngine';
import {
  GUIDE_LINE,
  TARGET,
  createWordCardHarness,
  renderGuideTree,
} from './__fixtures__/guideUiFixtures';

describe('GuideProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the prompt handle unchanged and settles it as acted on complete', async () => {
    const { guide, queue } = renderGuideTree();

    let step!: GuideStep;
    act(() => {
      step = guide.prompt({ id: 'tap-rock', target: TARGET, action: 'tap', line: GUIDE_LINE });
    });

    expect(step.id).toBe('tap-rock');
    expect(queue.sayLine).toHaveBeenCalledWith(GUIDE_LINE);

    act(() => {
      step.complete();
    });

    await expect(step.outcome).resolves.toBe('acted');
  });

  it('cancelAll resolves pending prompts, clears timers, and clears the bubble', async () => {
    const { guide, queue } = renderGuideTree();

    let step!: GuideStep;
    act(() => {
      step = guide.prompt({ id: 'waiting', target: TARGET, action: 'tap', line: GUIDE_LINE });
    });

    act(() => {
      guide.cancelAll();
    });
    act(() => {
      vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS * 2);
    });

    expect(queue.sayLine).toHaveBeenCalledTimes(1);
    expect(queue.cancel).toHaveBeenCalled();
    expect(screen.queryByTestId('guide-bubble')).toBeNull();
    await expect(step.outcome).resolves.toBe('cancelled');
  });

  it('cancels pending prompts and narration when it unmounts', async () => {
    const { guide, queue, unmount } = renderGuideTree();

    let step!: GuideStep;
    act(() => {
      step = guide.prompt({ id: 'unmounted', target: TARGET, action: 'tap', line: GUIDE_LINE });
    });

    unmount();
    act(() => {
      vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS * 2);
    });

    expect(queue.sayLine).toHaveBeenCalledTimes(1);
    expect(queue.cancel).toHaveBeenCalled();
    await expect(step.outcome).resolves.toBe('cancelled');
  });

  it('resolves word(false) when the card is skipped without success', async () => {
    const harness = createWordCardHarness();
    const { guide } = renderGuideTree({ profile: harness.profile });

    let result!: Promise<boolean>;
    act(() => {
      result = guide.word('magma');
    });

    expect(screen.getByTestId('word-card')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('word-card-skip'));

    await expect(result).resolves.toBe(false);
    expect(harness.store.getState().getExposureCounts('magma').found).toBe(0);
  });

  it('resolves word(false) without opening a card for an unknown word', async () => {
    const { guide } = renderGuideTree();

    await expect(guide.word('not-a-word')).resolves.toBe(false);

    expect(screen.queryByTestId('word-card')).toBeNull();
  });
});