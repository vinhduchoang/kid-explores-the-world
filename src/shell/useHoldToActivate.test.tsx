import { act, fireEvent, render } from '@testing-library/react';
import type { JSX } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  hasHeldLongEnough,
  HOLD_DURATION_MS,
  holdProgressAt,
  useHoldToActivate,
} from './useHoldToActivate';

/**
 * Hold-timing behaviour (BR-15, CK-17). BVA around the 3 000 ms boundary:
 * 2 999 ms never activates, 3 000 ms activates exactly once; release, cancel,
 * and leave before the boundary reset the hold; progress reaches 1. Fake
 * timers drive the rAF cadence and the activation timer, so no real waiting
 * and no pointer-capture support are needed.
 */

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** A button that wires the hook and exposes progress/active as data attributes. */
const HoldProbe = ({
  durationMs,
  onActivate,
  exposeReset,
}: {
  durationMs?: number;
  onActivate?: () => void;
  exposeReset?: (reset: () => void) => void;
}): JSX.Element => {
  const { handlers, progress, active, reset } = useHoldToActivate({ durationMs, onActivate });
  exposeReset?.(reset);

  return (
    <button type="button" {...handlers} data-progress={progress} data-active={String(active)}>
      hold me
    </button>
  );
};

const pressAndAdvance = (view: ReturnType<typeof render>, milliseconds: number): void => {
  fireEvent.pointerDown(view.getByRole('button'));
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
};

describe('pure timing helpers', () => {
  it('maps elapsed time to a 0..1 progress capped at 1', () => {
    expect(holdProgressAt(0)).toBe(0);
    expect(holdProgressAt(1_500)).toBe(0.5);
    expect(holdProgressAt(2_999)).toBeCloseTo(0.9997);
    expect(holdProgressAt(3_000)).toBe(1);
    expect(holdProgressAt(30_000)).toBe(1);
    expect(holdProgressAt(-5)).toBe(0);
  });

  it('declares completion only at or beyond the threshold (BVA)', () => {
    expect(hasHeldLongEnough(2_999)).toBe(false);
    expect(hasHeldLongEnough(3_000)).toBe(true);
    expect(hasHeldLongEnough(3_001)).toBe(true);
  });
});

describe('hold boundary (BVA)', () => {
  it('does not activate at 2 999 ms', () => {
    const onActivate = vi.fn();
    const view = render(<HoldProbe onActivate={onActivate} />);

    pressAndAdvance(view, 2_999);

    expect(onActivate).not.toHaveBeenCalled();
    expect(view.getByRole('button').dataset.active).toBe('false');
    expect(Number(view.getByRole('button').dataset.progress)).toBeLessThan(1);
  });

  it('activates once at exactly 3 000 ms', () => {
    const onActivate = vi.fn();
    const view = render(<HoldProbe onActivate={onActivate} />);

    pressAndAdvance(view, 2_999);
    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(view.getByRole('button').dataset.active).toBe('true');
    expect(view.getByRole('button').dataset.progress).toBe('1');

    act(() => {
      vi.advanceTimersByTime(1_000);
    });
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it('progress reaches 1 on completion', () => {
    const view = render(<HoldProbe />);

    pressAndAdvance(view, HOLD_DURATION_MS + 100);

    expect(Number(view.getByRole('button').dataset.progress)).toBe(1);
  });
});

describe('resets before the boundary', () => {
  it('contextmenu is prevented so a long press opens no menu', () => {
    const view = render(<HoldProbe />);

    // fireEvent returns false when the handler called preventDefault.
    expect(fireEvent.contextMenu(view.getByRole('button'))).toBe(false);
  });

  it.each(['pointerUp', 'pointerCancel', 'pointerLeave'] as const)(
    '%s before 3 000 ms resets the hold without activating',
    (eventName) => {
      const onActivate = vi.fn();
      const view = render(<HoldProbe onActivate={onActivate} />);
      const button = view.getByRole('button');

      fireEvent.pointerDown(button);
      act(() => {
        vi.advanceTimersByTime(1_500);
      });
      expect(Number(button.dataset.progress)).toBeCloseTo(0.5);

      fireEvent[eventName](button);
      expect(button.dataset.active).toBe('false');
      expect(button.dataset.progress).toBe('0');

      act(() => {
        vi.advanceTimersByTime(HOLD_DURATION_MS * 2);
      });
      expect(onActivate).not.toHaveBeenCalled();
    },
  );

  it('release after activation does not strip or repeat it', () => {
    const onActivate = vi.fn();
    const view = render(<HoldProbe onActivate={onActivate} />);
    const button = view.getByRole('button');

    pressAndAdvance(view, HOLD_DURATION_MS);
    fireEvent.pointerUp(button);

    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(button.dataset.active).toBe('true');
  });

  it('a second hold without an explicit reset does not re-activate', () => {
    const onActivate = vi.fn();
    const view = render(<HoldProbe onActivate={onActivate} />);

    pressAndAdvance(view, HOLD_DURATION_MS);
    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(view.getByRole('button').dataset.active).toBe('true');

    // One gate hold at a time: activation happens exactly once per hold.
    pressAndAdvance(view, HOLD_DURATION_MS);
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it('reset returns to idle so the next hold can activate again', () => {
    const onActivate = vi.fn();
    let reset: (() => void) | undefined;
    const view = render(<HoldProbe onActivate={onActivate} exposeReset={(value) => { reset = value; }} />);

    pressAndAdvance(view, HOLD_DURATION_MS);
    expect(onActivate).toHaveBeenCalledTimes(1);

    act(() => reset?.());
    expect(view.getByRole('button').dataset.active).toBe('false');
    expect(view.getByRole('button').dataset.progress).toBe('0');

    pressAndAdvance(view, HOLD_DURATION_MS);
    expect(onActivate).toHaveBeenCalledTimes(2);
  });
});