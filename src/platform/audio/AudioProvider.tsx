/**
 * React access to the one `AudioManager` (CK-34).
 *
 * The provider deliberately does not import the settings or profile store:
 * `AppProviders` reads the parent's volumes and the active screen and passes
 * them down as props, which keeps this step independent of the storage steps
 * and makes the provider trivial to test with an injected manager.
 *
 * Hub entry starts the soft loop; leaving the hub (a game, the parent area, or
 * the splash) stops it. Unmount is treated as leaving the hub.
 */

import { createContext, useContext, useEffect, useMemo, useState, type JSX, type ReactNode } from 'react';

import type { Screen } from '../contract';
import { AudioManager, type AudioContextFactory } from './AudioManager';

/** What any screen can reach through `useAudio()`. */
export type AudioContextValue = {
  /** The manager itself, for `playSfx` and any later audio capability. */
  manager: AudioManager;
  /** Creates/resumes the context from the splash tap; safe to call twice. */
  unlock: () => Promise<void>;
  startMusicLoop: () => void;
  stopMusic: () => void;
  /** Lowers music by one level while narration speaks. */
  duck: () => void;
  /** Releases one duck level. */
  unduck: () => void;
};

const AudioManagerContext = createContext<AudioContextValue | null>(null);

export type AudioProviderProps = {
  children: ReactNode;
  /** Parent music volume from `settings:*`, 0..1. */
  musicVolume: number;
  /** Parent effects volume from `settings:*`, 0..1. */
  effectsVolume: number;
  /** The guarded shell screen; only the hub plays background music. */
  screen: Screen;
  /** Test seam: an already-built manager over a fake context. */
  manager?: AudioManager;
  /** Test seam: forwarded to a manager created by this provider. */
  createAudioContext?: AudioContextFactory;
};

/**
 * Owns the manager instance and keeps it in sync with the two prop volumes and
 * the current screen. Every call it makes is already guarded inside the
 * manager, so a blocked browser context cannot throw through React.
 */
export const AudioProvider = ({
  children,
  musicVolume,
  effectsVolume,
  screen,
  manager,
  createAudioContext,
}: AudioProviderProps): JSX.Element => {
  const [ownedManager] = useState<AudioManager>(
    () => manager ?? new AudioManager({ createAudioContext }),
  );
  const activeManager = manager ?? ownedManager;

  useEffect(() => {
    activeManager.setMusicVolume(musicVolume);
  }, [activeManager, musicVolume]);

  useEffect(() => {
    activeManager.setEffectsVolume(effectsVolume);
  }, [activeManager, effectsVolume]);

  useEffect(() => {
    if (screen === 'hub') {
      activeManager.startMusicLoop();
      return;
    }
    activeManager.stopMusic();
  }, [activeManager, screen]);

  useEffect(() => () => activeManager.stopMusic(), [activeManager]);

  const value = useMemo<AudioContextValue>(
    () => ({
      manager: activeManager,
      unlock: () => activeManager.unlock(),
      startMusicLoop: () => activeManager.startMusicLoop(),
      stopMusic: () => activeManager.stopMusic(),
      duck: () => activeManager.duckMusic(),
      unduck: () => activeManager.unduck(),
    }),
    [activeManager],
  );

  return <AudioManagerContext.Provider value={value}>{children}</AudioManagerContext.Provider>;
};

/** Reads the audio context; a missing provider is a wiring bug, not a kid state. */
export const useAudio = (): AudioContextValue => {
  const value = useContext(AudioManagerContext);
  if (!value) {
    throw new Error('useAudio must be used inside AudioProvider.');
  }
  return value;
};