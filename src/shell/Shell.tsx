import { useMemo, type ComponentType, type JSX, type ReactNode } from 'react';

import { useAudio } from '../platform/audio/AudioProvider';
import type { GameManifest, Screen } from '../platform/contract';
import { useGuide } from '../platform/guide/GuideProvider';
import { GuideOverlay } from '../platform/guide/GuideOverlay';
import { useNarration } from '../platform/guide/NarrationProvider';
import { useGamesAvailability } from '../platform/storage/profileStore';
import { createNavigation, NavigationContext } from './navigation';
import { SplashScreen } from './SplashScreen';
import { ShellErrorBoundary } from './ShellFallback';
import GameSlot from './screens/GameSlot';
import HubSlot from './screens/HubSlot';
import ParentSlot, { ParentGateEntry } from './screens/ParentSlot';
import { shellRegistry, shellStore, useShellStore } from './store';

import './shell.css';

/**
 * The shell kernel (BR-15, CK-17, CK-24, CK-34, CK-39).
 *
 * It renders exactly one of the four screens inside a `data-screen-root`
 * wrapper, mounts the one shared guide overlay above the screen area, and
 * renders the parent gear only in the clubhouse. Screen modules are reached
 * only through the three slot files: steps 15, 16, and 17 each replace one slot
 * and never edit this file. `Shell.tsx` is frozen after step 14.
 */

/** What every screen slot receives from the shell. */
export type ScreenSlotProps = {
  /** Every validated manifest, in stable catalogue order. */
  catalogue: readonly GameManifest[];
  /** The parent's enabled game IDs; slots render only these. */
  enabledGameIds: readonly string[];
};

/**
 * The replaceable screen surfaces. Steps 15/16/17 swap one entry at a time by
 * editing only their own slot module; the defaults below are the step-14
 * placeholders (the parent entry additionally exports the hub gear).
 */
export type ShellSlots = {
  hub: ComponentType<ScreenSlotProps>;
  game: ComponentType<ScreenSlotProps>;
  parent: ComponentType<ScreenSlotProps>;
  parentGate: ComponentType;
};

export const DEFAULT_SHELL_SLOTS: ShellSlots = {
  hub: HubSlot,
  game: GameSlot,
  parent: ParentSlot,
  parentGate: ParentGateEntry,
};

/** The presentational shell: every dependency arrives as a prop. */
export type ShellViewProps = {
  screen: Screen;
  catalogue: readonly GameManifest[];
  enabledGameIds: readonly string[];
  splash: ReactNode;
  guideOverlay: ReactNode;
  /** Test seam: replace individual slots without touching the real modules. */
  slots?: Partial<ShellSlots>;
};

export const ShellView = ({
  screen,
  catalogue,
  enabledGameIds,
  splash,
  guideOverlay,
  slots,
}: ShellViewProps): JSX.Element => {
  const activeSlots = { ...DEFAULT_SHELL_SLOTS, ...slots };
  const slotProps: ScreenSlotProps = { catalogue, enabledGameIds };

  return (
    <div className="shell-root">
      <div className="screen-root" data-screen-root={screen}>
        {screen === 'splash' ? splash : null}
        {screen === 'hub' ? <activeSlots.hub {...slotProps} /> : null}
        {screen === 'game' ? <activeSlots.game {...slotProps} /> : null}
        {screen === 'parent' ? <activeSlots.parent {...slotProps} /> : null}
      </div>

      {guideOverlay}
      {screen === 'hub' ? <activeSlots.parentGate /> : null}
    </div>
  );
};

/** Optional entry points for tests; production renders the real slots. */
export type ShellProps = {
  slots?: Partial<ShellSlots>;
  guideOverlay?: ReactNode;
};

/**
 * The wired shell. It publishes the guarded navigation commands to every
 * screen, passes the registry catalogue and enabled IDs to the active slot,
 * and renders the splash until the child taps it.
 */
export const Shell = ({ slots, guideOverlay }: ShellProps = {}): JSX.Element => {
  const screen = useShellStore((state) => state.screen);
  const { enabledGameIds } = useGamesAvailability();
  const narration = useNarration();
  const guide = useGuide();
  const audio = useAudio();

  const navigation = useMemo(
    () =>
      createNavigation({
        store: shellStore,
        narration: { cancel: narration.cancel },
        guide: { cancelAll: guide.cancelAll },
        audio: { startMusicLoop: audio.startMusicLoop, stopMusic: audio.stopMusic },
      }),
    [narration.cancel, guide.cancelAll, audio.startMusicLoop, audio.stopMusic],
  );

  const catalogue = useMemo(() => shellRegistry.catalogue(), []);

  return (
    <ShellErrorBoundary>
      <NavigationContext.Provider value={navigation}>
        <ShellView
          screen={screen}
          catalogue={catalogue}
          enabledGameIds={enabledGameIds}
          splash={
            <SplashScreen
              unlockAudio={audio.unlock}
              warmUpVoice={narration.warmUp}
              onStart={navigation.navigateToHub}
            />
          }
          guideOverlay={guideOverlay ?? <GuideOverlay />}
          slots={slots}
        />
      </NavigationContext.Provider>
    </ShellErrorBoundary>
  );
};