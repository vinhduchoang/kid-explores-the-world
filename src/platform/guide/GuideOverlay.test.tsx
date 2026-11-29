import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TargetRect } from '../contract';
import { GUIDE_DEMO_DELAY_MS, GUIDE_REPEAT_DELAY_MS } from './GuideEngine';
import {
  DRAG_DESTINATION,
  GUIDE_LINE,
  TARGET,
  renderGuideTree,
} from './__fixtures__/guideUiFixtures';

const UNAVAILABLE: TargetRect = { x: 0, y: 0, width: 0, height: 0 };

describe('GuideOverlay', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the display line above the mother line and replays the last sentence', () => {
    const { guide, queue } = renderGuideTree();

    act(() => {
      void guide.say(GUIDE_LINE);
    });

    const bubble = screen.getByTestId('guide-bubble');
    // The line is announced politely, so a pre-reader who cannot see the text
    // still hears every guide change (CK-58 accessibility record).
    expect(bubble).toHaveAttribute('aria-live', 'polite');
    expect(within(bubble).getByTestId('bilingual-display')).toHaveTextContent(GUIDE_LINE.display);
    expect(within(bubble).getByTestId('bilingual-mother')).toHaveTextContent(GUIDE_LINE.mother);

    fireEvent.click(within(bubble).getByTestId('replay-bubble'));

    expect(queue.replayLastDisplay).toHaveBeenCalledTimes(1);
  });

  it('positions the pulse from a resolver and repositions it on resize', () => {
    const { guide } = renderGuideTree();
    const target = vi.fn((): TargetRect => TARGET);

    act(() => {
      guide.prompt({ id: 'pulse', target, action: 'tap', line: GUIDE_LINE, critical: true });
    });
    act(() => {
      vi.advanceTimersByTime(GUIDE_REPEAT_DELAY_MS);
    });

    expect(screen.getByTestId('guide-pulse')).toHaveStyle({
      left: '40px',
      top: '60px',
      width: '120px',
      height: '96px',
    });

    const moved: TargetRect = { x: 200, y: 10, width: 80, height: 80 };
    target.mockReturnValue(moved);
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(screen.getByTestId('guide-pulse')).toHaveStyle({
      left: '200px',
      top: '10px',
      width: '80px',
      height: '80px',
    });
  });

  it('renders no pulse when the target is unavailable', () => {
    const { guide } = renderGuideTree();

    act(() => {
      guide.prompt({
        id: 'missing',
        target: () => UNAVAILABLE,
        action: 'tap',
        line: GUIDE_LINE,
        critical: true,
      });
    });
    act(() => {
      vi.advanceTimersByTime(GUIDE_REPEAT_DELAY_MS);
    });

    expect(screen.queryByTestId('guide-pulse')).toBeNull();
  });

  it('drags the ghost hand from the target to dragTo at the 12 s demo', () => {
    const { guide } = renderGuideTree();

    act(() => {
      guide.prompt({
        id: 'drag',
        target: TARGET,
        dragTo: DRAG_DESTINATION,
        action: 'drag',
        line: GUIDE_LINE,
        critical: true,
      });
    });
    act(() => {
      vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS);
    });

    const ghost = screen.getByTestId('guide-ghost');
    expect(ghost).toHaveClass('guide-ghost--drag');
    // The hand starts at the target centre and travels to the destination centre.
    expect(ghost.style.left).toBe('100px');
    expect(ghost.style.top).toBe('108px');
    expect(ghost.style.getPropertyValue('--ghost-dx')).toBe('360px');
    expect(ghost.style.getPropertyValue('--ghost-dy')).toBe('0px');
  });

  it('points the ghost hand at the target for a tap prompt', () => {
    const { guide } = renderGuideTree();

    act(() => {
      guide.prompt({ id: 'tap', target: TARGET, action: 'tap', line: GUIDE_LINE, critical: true });
    });
    act(() => {
      vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS);
    });

    const ghost = screen.getByTestId('guide-ghost');
    expect(ghost).not.toHaveClass('guide-ghost--drag');
    expect(ghost.style.getPropertyValue('--ghost-dx')).toBe('0px');
    expect(ghost.style.getPropertyValue('--ghost-dy')).toBe('0px');
  });

  it('holds the ghost hand on the target for a hold prompt', () => {
    const { guide } = renderGuideTree();

    act(() => {
      guide.prompt({ id: 'hold', target: TARGET, action: 'hold', line: GUIDE_LINE, critical: true });
    });
    act(() => {
      vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS);
    });

    const ghost = screen.getByTestId('guide-ghost');
    expect(ghost).toHaveClass('guide-ghost--hold');
    expect(ghost).not.toHaveClass('guide-ghost--drag');
    expect(ghost.style.getPropertyValue('--ghost-dx')).toBe('0px');
    expect(ghost.style.getPropertyValue('--ghost-dy')).toBe('0px');
  });

  it('clears the previous step cues when the next prompt starts', () => {
    const { guide } = renderGuideTree();

    act(() => {
      guide.prompt({
        id: 'first',
        target: TARGET,
        dragTo: DRAG_DESTINATION,
        action: 'drag',
        line: GUIDE_LINE,
        critical: true,
      });
    });
    act(() => {
      vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS);
    });
    expect(screen.getByTestId('guide-ghost')).toBeInTheDocument();

    act(() => {
      guide.prompt({ id: 'second', target: TARGET, action: 'tap', line: GUIDE_LINE, critical: true });
    });

    expect(screen.queryByTestId('guide-ghost')).toBeNull();
  });

  it('plays the cheer burst when a non-critical step auto-advances', () => {
    const { guide } = renderGuideTree();

    act(() => {
      guide.prompt({ id: 'auto', target: TARGET, action: 'tap', line: GUIDE_LINE });
    });
    act(() => {
      vi.advanceTimersByTime(GUIDE_DEMO_DELAY_MS);
    });

    expect(screen.getByTestId('guide-cheer')).toBeInTheDocument();
  });
});