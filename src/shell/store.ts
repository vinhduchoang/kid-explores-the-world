import { useStore } from 'zustand';
import { createStore, type StateCreator, type StoreApi } from 'zustand/vanilla';

import type { Screen } from '../platform/contract';
import { discoveredGames } from '../platform/registry/glob';
import { createRegistry, type Registry } from '../platform/registry/registry';
import type { PersistenceRequest } from '../platform/storage/durability';
import { profileStore } from '../platform/storage/profileStore';

/**
 * The guarded shell screen machine (BR-15, CK-17, CK-39; Gap #14).
 *
 * There is no router. The screen is memory state and every transition is a
 * guarded command, so a reload always returns to the splash screen and no URL
 * or browser-back navigation can reach the parent area. `parentUnlocked` is
 * memory-only: the parent area opens only after the gate's in-memory unlock,
 * and a fresh store (a reload) starts locked on the splash screen.
 */

/** How far the asynchronous bootstrap has progressed. */
export type BootStatus = 'loading' | 'ready' | 'error';

/** The one parent-visible boot warning; `null` when boot was clean. */
export type BootWarning = 'storage' | null;

/** The recorded persistent-storage probe result; `null` before it resolves. */
export type StoragePersistence = PersistenceRequest | null;

/** The screen-independent state the shell renders from. */
export type ShellState = {
  screen: Screen;
  currentGameId: string | null;
  parentUnlocked: boolean;
  needRefresh: boolean;
  bootStatus: BootStatus;
  bootWarning: BootWarning;
  storagePersistence: StoragePersistence;
};

/** Everything the shell can ask the screen machine to do. */
export type ShellActions = {
  goSplash: () => void;
  goHub: () => void;
  goGame: (gameId: string) => boolean;
  goParentArea: () => boolean;
  requestParentGate: () => void;
  unlockParentArea: () => void;
  lockParentArea: () => void;
  canPlayGame: (gameId: string) => boolean;
  setNeedRefresh: (needRefresh: boolean) => void;
  setBootStatus: (bootStatus: BootStatus) => void;
  setBootWarning: (bootWarning: BootWarning) => void;
  setStoragePersistence: (storagePersistence: StoragePersistence) => void;
};

export type ShellStoreState = ShellState & ShellActions;
export type ShellStoreApi = StoreApi<ShellStoreState>;

/** A fresh app session: locked, on the splash screen, before boot finished. */
export const INITIAL_SHELL_STATE = {
  screen: 'splash',
  currentGameId: null,
  parentUnlocked: false,
  needRefresh: false,
  bootStatus: 'loading',
  bootWarning: null,
  storagePersistence: null,
} as const satisfies ShellState;

/** The game catalogue the shell boots with; discovery is module-eager. */
export const shellRegistry: Registry = createRegistry(discoveredGames);

/** Test seams: boot and tests can supply their own known/enabled game sets. */
export type ShellStoreOptions = {
  isKnownGame?: (gameId: string) => boolean;
  isEnabledGame?: (gameId: string) => boolean;
};

const knownInAppRegistry = (gameId: string): boolean =>
  shellRegistry.catalogue().some((manifest) => manifest.id === gameId);

const enabledInProfile = (gameId: string): boolean =>
  profileStore.getState().isEnabled(gameId);

const createShellState =
  (options: ShellStoreOptions): StateCreator<ShellStoreState, [], []> =>
  (set, get) => {
    const isKnownGame = options.isKnownGame ?? knownInAppRegistry;
    const isEnabledGame = options.isEnabledGame ?? enabledInProfile;

    // The hold-and-PIN gate unlocks first; a bare request can never open it.
    const enterParentArea = (): boolean => {
      if (!get().parentUnlocked) {
        return false;
      }
      set({ screen: 'parent', currentGameId: null });
      return true;
    };

    return {
      ...INITIAL_SHELL_STATE,

      // The splash is the kid's reset point; it re-locks the parent area too.
      goSplash: () => set({ screen: 'splash', currentGameId: null, parentUnlocked: false }),

      goHub: () => set({ screen: 'hub', currentGameId: null }),

      goGame: (gameId) => {
        if (!isKnownGame(gameId) || !isEnabledGame(gameId)) {
          return false;
        }
        set({ screen: 'game', currentGameId: gameId });
        return true;
      },

      goParentArea: enterParentArea,

      // The hub gear's intent hook: only the clubhouse may request the gate,
      // and the request still fails closed until the gate has unlocked.
      requestParentGate: () => {
        if (get().screen === 'hub') {
          enterParentArea();
        }
      },

      unlockParentArea: () => set({ parentUnlocked: true }),
      lockParentArea: () => set({ parentUnlocked: false }),

      canPlayGame: (gameId) => isKnownGame(gameId) && isEnabledGame(gameId),

      setNeedRefresh: (needRefresh) => set({ needRefresh }),
      setBootStatus: (bootStatus) => set({ bootStatus }),
      setBootWarning: (bootWarning) => set({ bootWarning }),
      setStoragePersistence: (storagePersistence) => set({ storagePersistence }),
    };
  };

/** Builds an isolated screen machine; tests inject their own game sets. */
export const createShellStore = (options: ShellStoreOptions = {}): ShellStoreApi =>
  createStore<ShellStoreState>()(createShellState(options));

/** The app-wide screen machine; a reload recreates it at its initial state. */
export const shellStore: ShellStoreApi = createShellStore();

/** Subscribes a component to one shell value. */
export const useShellStore = <T>(selector: (state: ShellStoreState) => T): T =>
  useStore(shellStore, selector);