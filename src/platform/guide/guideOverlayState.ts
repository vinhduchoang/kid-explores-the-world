import type { BilingualText, GuidePrompt, TargetRect } from '../contract';

/**
 * The visual state the shell-level guide overlay renders (CK-14).
 *
 * It is a reducer rather than several state atoms so one escalation event
 * updates the model atomically and the animation key advances exactly once.
 */

/** A target that may move; the overlay re-resolves it on resize. */
export type GuideTarget = TargetRect | (() => TargetRect);

/** One pulse trigger; `key` restarts the animation when it changes. */
export type GuidePulseState = { target: GuideTarget; key: number };

/** One ghost-hand trigger; `dragTo` is present only for drag prompts. */
export type GuideGhostState = {
  target: GuideTarget;
  dragTo?: GuideTarget;
  action: GuidePrompt['action'];
  key: number;
};

/** Everything the shell-level overlay renders. */
export type GuideOverlayState = {
  line: BilingualText | null;
  pulse: GuidePulseState | null;
  ghost: GuideGhostState | null;
  cheerKey: number;
};

/** Overlay state plus the monotonic key that restarts one-shot animations. */
export type GuideOverlayModel = GuideOverlayState & { sequence: number };

/** The state before any guide line has been spoken. */
export const EMPTY_GUIDE_OVERLAY: GuideOverlayModel = {
  line: null,
  pulse: null,
  ghost: null,
  cheerKey: 0,
  sequence: 0,
};

export type GuideOverlayAction =
  | { type: 'line'; line: BilingualText }
  | { type: 'pulse'; target: GuideTarget }
  | {
      type: 'ghost';
      target: GuideTarget;
      dragTo?: GuideTarget;
      action: GuidePrompt['action'];
    }
  | { type: 'cheer' }
  | { type: 'reset' };

/** Applies one guide event to the overlay model. */
export const reduceGuideOverlay = (
  state: GuideOverlayModel,
  action: GuideOverlayAction,
): GuideOverlayModel => {
  switch (action.type) {
    case 'line':
      return { ...state, line: action.line };
    case 'pulse': {
      const sequence = state.sequence + 1;
      return { ...state, sequence, pulse: { target: action.target, key: sequence } };
    }
    case 'ghost': {
      const sequence = state.sequence + 1;
      return {
        ...state,
        sequence,
        ghost: {
          target: action.target,
          dragTo: action.dragTo,
          action: action.action,
          key: sequence,
        },
      };
    }
    case 'cheer':
      return { ...state, cheerKey: state.cheerKey + 1 };
    case 'reset':
      // The replay sentence lives in the narration queue, so the bubble text
      // can clear on navigation without losing what the replay control repeats.
      return { ...state, line: null, pulse: null, ghost: null };
  }
};