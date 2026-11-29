import { createContext, useContext } from 'react';

import type { GuideApi, NarrationApi } from '../platform/contract';
import type { ShellStoreApi } from './store';

/**
 * Guarded screen transitions (BR-15, CK-34, CK-39).
 *
 * Every transition cancels speech and guide timers before the screen changes,
 * then applies the right music state: the hub loop starts on the hub and stops
 * for a game or the parent area. There is intentionally no URL, history, or
 * router usage here, so browser back/forward cannot drive the machine.
 */

/** The capability each transition needs; the shell supplies provider values. */
export type NavigationDeps = {
  store: ShellStoreApi;
  narration: Pick<NarrationApi, 'cancel'>;
  guide: Pick<GuideApi, 'cancelAll'>;
  audio: {
    startMusicLoop: () => void;
    stopMusic: () => void;
  };
};

/** The five guarded transitions every screen shares. */
export type Navigation = {
  navigateToHub: () => void;
  /** Returns `false` (and changes nothing) for an unknown or disabled game. */
  navigateToGame: (gameId: string) => boolean;
  /** Returns `false` (and changes nothing) before the gate's in-memory unlock. */
  navigateToParentArea: () => boolean;
  exitParentArea: () => void;
  exitGame: () => void;
};

/**
 * Builds the navigation commands over one store and the live guide, narration,
 * and audio handles. It is a factory rather than module-level singletons so
 * tests can drive exact fakes without React providers.
 */
export const createNavigation = (deps: NavigationDeps): Navigation => {
  const cancelSpeechAndGuide = (): void => {
    deps.narration.cancel();
    deps.guide.cancelAll();
  };

  const enterHub = (): void => {
    cancelSpeechAndGuide();
    deps.audio.startMusicLoop();
    deps.store.getState().goHub();
  };

  return {
    navigateToHub: enterHub,

    navigateToGame: (gameId) => {
      if (!deps.store.getState().canPlayGame(gameId)) {
        return false;
      }
      cancelSpeechAndGuide();
      deps.audio.stopMusic();
      return deps.store.getState().goGame(gameId);
    },

    navigateToParentArea: () => {
      if (!deps.store.getState().parentUnlocked) {
        return false;
      }
      cancelSpeechAndGuide();
      deps.audio.stopMusic();
      return deps.store.getState().goParentArea();
    },

    exitParentArea: () => {
      // Closing the parent area always re-locks it before returning to the hub.
      deps.store.getState().lockParentArea();
      enterHub();
    },

    exitGame: enterHub,
  };
};

/** The navigation commands the shell publishes to every screen. */
export const NavigationContext = createContext<Navigation | null>(null);

/** Reads the navigation commands; a missing provider is a wiring bug. */
export const useNavigation = (): Navigation => {
  const navigation = useContext(NavigationContext);
  if (!navigation) {
    throw new Error('useNavigation must be used inside the shell NavigationContext.');
  }
  return navigation;
};