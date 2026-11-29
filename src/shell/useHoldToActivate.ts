import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';

/**
 * The 3-second hold gate (BR-15, CK-17).
 *
 * Progress renders at animation-frame cadence from `performance.now()`, while
 * activation is an exact timer at the hold duration. The timer re-checks the
 * monotonic clock before firing, so a clamped early `setTimeout` re-schedules
 * instead of activating: activation happens exactly once, at or after the
 * threshold, never before.
 *
 * The pure helpers carry the boundary arithmetic so tests pin the
 * 2 999 ms / 3 000 ms rule without pointer-capture support: jsdom lacks
 * `setPointerCapture`, so capture is attempted and treated as an enhancement.
 */

/** The kid-proof hold duration; the design pins three seconds. */
export const HOLD_DURATION_MS = 3_000;

/**
 * Maps elapsed hold time to a 0..1 progress value, clamped to that range.
 */
export const holdProgressAt = (elapsedMs: number, durationMs: number = HOLD_DURATION_MS): number =>
  Math.min(1, Math.max(0, elapsedMs / durationMs));

/**
 * True when a hold has crossed the activation threshold (BVA: 2 999 false,
 * 3 000 true). The activation timer proves its firing time against this before
 * it unlocks once.
 */
export const hasHeldLongEnough = (elapsedMs: number, durationMs: number = HOLD_DURATION_MS): boolean =>
  elapsedMs >= durationMs;

export type UseHoldToActivateOptions = {
  /** Threshold override; tests pass a short value, production never does. */
  durationMs?: number;
  /** Fires exactly once per hold, at or after the threshold. */
  onActivate?: () => void;
};

/** The pointer/context handlers a gate control spreads onto its element. */
export type HoldHandlers = {
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  onPointerLeave: () => void;
  onContextMenu: (event: ReactMouseEvent) => void;
};

export type HoldController = {
  handlers: HoldHandlers;
  /** Ring progress in 0..1, re-rendered at animation-frame cadence. */
  progress: number;
  /** True from the activation moment until `reset()`. */
  active: boolean;
  /** Returns to idle so a fresh hold can activate again. */
  reset: () => void;
};

/** Captures the pointer so a slightly wandering finger still completes the hold. */
const capturePointer = (event: ReactPointerEvent<HTMLElement>): void => {
  const element = event.currentTarget as HTMLElement & {
    setPointerCapture?: (pointerId: number) => void;
  };
  if (typeof element.setPointerCapture !== 'function' || typeof event.pointerId !== 'number') {
    // jsdom and older engines lack capture; release/cancel handlers still reset.
    return;
  }
  try {
    element.setPointerCapture(event.pointerId);
  } catch {
    // Capture is an enhancement on platforms that support it.
  }
};

/**
 * Starts a pointer hold and reports its progress and activation.
 *
 * State lives in refs so the rAF loop and the activation timer never capture
 * stale renders; the returned values re-render the ring at frame cadence.
 */
export const useHoldToActivate = (options: UseHoldToActivateOptions = {}): HoldController => {
  const { durationMs = HOLD_DURATION_MS, onActivate } = options;

  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(false);
  const startedAtRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activatedRef = useRef(false);
  const activateCallbackRef = useRef<(() => void) | undefined>(onActivate);
  activateCallbackRef.current = onActivate;

  const cancelFrame = useCallback((): void => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const cancelActivationTimer = useCallback((): void => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /** Ends a hold in progress; ignored once the hold has already activated. */
  const abandonHold = useCallback((): void => {
    if (activatedRef.current || startedAtRef.current === null) {
      return;
    }
    cancelFrame();
    cancelActivationTimer();
    startedAtRef.current = null;
    setProgress(0);
  }, [cancelFrame, cancelActivationTimer]);

  /** Activates exactly once per hold, only after the threshold truly passed. */
  const activate = useCallback((): void => {
    if (activatedRef.current || startedAtRef.current === null) {
      return;
    }
    cancelFrame();
    cancelActivationTimer();
    const elapsed = performance.now() - startedAtRef.current;
    if (!hasHeldLongEnough(elapsed, durationMs)) {
      // A clamped early timer fires before the threshold; wait the remainder.
      timerRef.current = setTimeout(activate, durationMs - elapsed);
      return;
    }
    startedAtRef.current = null;
    activatedRef.current = true;
    setProgress(1);
    setActive(true);
    activateCallbackRef.current?.();
  }, [durationMs, cancelFrame, cancelActivationTimer]);

  /** Renders one progress frame and continues while the hold is below threshold. */
  const tick = useCallback((): void => {
    if (startedAtRef.current === null) {
      return;
    }
    const elapsed = performance.now() - startedAtRef.current;
    setProgress(holdProgressAt(elapsed, durationMs));
    if (!hasHeldLongEnough(elapsed, durationMs)) {
      frameRef.current = requestAnimationFrame(tick);
    }
  }, [durationMs]);

  const startHold = useCallback(
    (event: ReactPointerEvent<HTMLElement>): void => {
      if (activatedRef.current || startedAtRef.current !== null) {
        return;
      }
      event.preventDefault();
      capturePointer(event);
      startedAtRef.current = performance.now();
      timerRef.current = setTimeout(activate, durationMs);
      frameRef.current = requestAnimationFrame(tick);
    },
    [durationMs, activate, tick],
  );

  const preventContextMenu = useCallback((event: ReactMouseEvent): void => {
    // A long press must open no selection or OS menu while the ring fills.
    event.preventDefault();
  }, []);

  const reset = useCallback((): void => {
    cancelFrame();
    cancelActivationTimer();
    startedAtRef.current = null;
    activatedRef.current = false;
    setProgress(0);
    setActive(false);
  }, [cancelFrame, cancelActivationTimer]);

  useEffect(() => () => {
    cancelFrame();
    cancelActivationTimer();
  }, [cancelFrame, cancelActivationTimer]);

  const handlers = useMemo<HoldHandlers>(
    () => ({
      onPointerDown: startHold,
      onPointerUp: abandonHold,
      onPointerCancel: abandonHold,
      onPointerLeave: abandonHold,
      onContextMenu: preventContextMenu,
    }),
    [startHold, abandonHold, preventContextMenu],
  );

  return { handlers, progress, active, reset };
};