import { createContext, useContext } from 'react';

import type { GuideApi } from '../contract';
import type { GuideOverlayState } from './guideOverlayState';

/**
 * The two guide contexts the shell composes: the game-facing guide API and the
 * visual state the single shell-level overlay renders. They are separate so a
 * screen can use `useGuide()` without subscribing to bubble/animation updates.
 */

export const GuideContext = createContext<GuideApi | null>(null);
export const GuideOverlayContext = createContext<GuideOverlayState | null>(null);

/** Reads the guide API; a missing provider is a wiring bug, not a kid state. */
export const useGuide = (): GuideApi => {
  const value = useContext(GuideContext);
  if (!value) {
    throw new Error('useGuide must be used inside GuideProvider.');
  }
  return value;
};

/** Reads the visual state the shell-level overlay renders. */
export const useGuideOverlay = (): GuideOverlayState => {
  const value = useContext(GuideOverlayContext);
  if (!value) {
    throw new Error('useGuideOverlay must be used inside GuideProvider.');
  }
  return value;
};