import {
  useCallback,
  useMemo,
  useReducer,
  useRef,
  type Dispatch,
  type MutableRefObject,
} from 'react';

import type { GuidePrompt } from '../contract';
import {
  createGuideEngine,
  type GuideCallbacks,
  type GuideEngine,
  type GuideNarration,
  type GuideScheduler,
} from './GuideEngine';
import {
  EMPTY_GUIDE_OVERLAY,
  reduceGuideOverlay,
  type GuideOverlayAction,
  type GuideOverlayModel,
  type GuideTarget,
} from './guideOverlayState';

/**
 * Owns the guide engine and the overlay model for one provider lifetime.
 *
 * The engine is created once per narration/scheduler pair, so re-renders never
 * duplicate timers. The overlay wants the *resolver*, not the rect the engine
 * already resolved, so the last prompt's targets are remembered here.
 */

/** The target shapes and gesture of the most recently started prompt. */
type PromptTargets = {
  target: GuideTarget;
  dragTo?: GuideTarget;
  action: GuidePrompt['action'];
};

/** Maps engine escalation callbacks onto overlay actions. */
const createOverlayCallbacks = (
  dispatch: Dispatch<GuideOverlayAction>,
  activePrompt: MutableRefObject<PromptTargets | null>,
): GuideCallbacks => ({
  onLine: (line) => dispatch({ type: 'line', line }),
  onPulse: () => {
    const prompt = activePrompt.current;
    if (prompt) {
      dispatch({ type: 'pulse', target: prompt.target });
    }
  },
  onGhostHand: () => {
    const prompt = activePrompt.current;
    if (prompt) {
      dispatch({
        type: 'ghost',
        target: prompt.target,
        dragTo: prompt.dragTo,
        action: prompt.action,
      });
    }
  },
  onCheer: () => dispatch({ type: 'cheer' }),
});

export type GuideOverlayController = {
  engine: GuideEngine;
  model: GuideOverlayModel;
  /** Records the targets of a prompt about to start, for pulse/ghost geometry. */
  rememberPrompt: (prompt: GuidePrompt) => void;
  /** Clears the visual cues and the current bubble line on navigation. */
  reset: () => void;
};

export const useGuideOverlayController = (
  narration: GuideNarration,
  scheduler: GuideScheduler,
): GuideOverlayController => {
  const [model, dispatch] = useReducer(reduceGuideOverlay, EMPTY_GUIDE_OVERLAY);
  const activePrompt = useRef<PromptTargets | null>(null);

  const engine = useMemo(
    () =>
      createGuideEngine({
        narration,
        scheduler,
        ...createOverlayCallbacks(dispatch, activePrompt),
      }),
    [narration, scheduler],
  );

  const rememberPrompt = useCallback((prompt: GuidePrompt): void => {
    // A new step starts from a clean cue state: the previous step's pulse or
    // hand must not linger over the object the child is now being shown.
    dispatch({ type: 'reset' });
    activePrompt.current = {
      target: prompt.target,
      dragTo: prompt.dragTo,
      action: prompt.action,
    };
  }, []);

  const reset = useCallback((): void => {
    activePrompt.current = null;
    dispatch({ type: 'reset' });
  }, []);

  return { engine, model, rememberPrompt, reset };
};