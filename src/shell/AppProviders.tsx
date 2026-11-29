import { useEffect, useMemo, type JSX, type ReactNode } from 'react';

import { AudioProvider, useAudio } from '../platform/audio/AudioProvider';
import { GuideProvider } from '../platform/guide/GuideProvider';
import { NarrationProvider } from '../platform/guide/NarrationProvider';
import { PwaUpdateProvider } from '../platform/pwa/PwaUpdateProvider';
import { useSettingsStore } from '../platform/storage/settingsStore';
import { bootstrapShell, createBootOnce } from './boot';
import { useShellStore } from './store';

/**
 * Provider composition and the one boot effect (CK-8, CK-34, CK-54).
 *
 * The PWA update provider is outermost: it registers the service worker once
 * and publishes the waiting-update state before any screen renders. Audio wraps
 * narration so the narration queue can duck music; the guide provider then
 * consumes narration. The boot effect is memoized through `createBootOnce`, so
 * React StrictMode's double effect cannot hydrate or seed twice. A failed boot
 * still renders the children: the shell falls back to in-memory state with a
 * warning instead of a blank screen.
 */

/** Production boot: the app-wide stores over real IndexedDB (or its fallback). */
const bootAppShell = (): Promise<void> => bootstrapShell();

/** Bridges the audio context into the narration ducking callbacks. */
const AudioDuckedNarration = ({ children }: { children: ReactNode }): JSX.Element => {
  const { duck, unduck } = useAudio();
  const ducking = useMemo(() => ({ duck, unduck }), [duck, unduck]);
  return <NarrationProvider audio={ducking}>{children}</NarrationProvider>;
};

export type AppProvidersProps = {
  children: ReactNode;
  /** Test seam: replaces the boot pipeline; production uses `bootstrapShell`. */
  boot?: () => Promise<void>;
};

export const AppProviders = ({
  children,
  boot = bootAppShell,
}: AppProvidersProps): JSX.Element => {
  const startBoot = useMemo(() => createBootOnce(boot), [boot]);

  useEffect(() => {
    void startBoot();
  }, [startBoot]);

  const screen = useShellStore((state) => state.screen);
  const musicVolume = useSettingsStore((state) => state.settings.musicVolume);
  const effectsVolume = useSettingsStore((state) => state.settings.effectsVolume);

  return (
    <PwaUpdateProvider>
      <AudioProvider musicVolume={musicVolume} effectsVolume={effectsVolume} screen={screen}>
        <AudioDuckedNarration>
          <GuideProvider>{children}</GuideProvider>
        </AudioDuckedNarration>
      </AudioProvider>
    </PwaUpdateProvider>
  );
};