import { useStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { createStore, type StateCreator, type StoreApi } from 'zustand/vanilla';

import type { Profile, Settings, StorageApi } from '../contract';
import { createDefaultProfile } from './defaults';
import {
  createGameActions,
  createRestoreActions,
  createStarActions,
  createWordActions,
  type ProfileGameActions,
  type ProfileMutationContext,
  type ProfileRestoreActions,
  type ProfileStarActions,
  type ProfileWordActions,
} from './profileMutations';
import { createBindableStorage, settingsStorage, settingsStore } from './settingsStore';

/**
 * Zustand-backed profile state (BR-4, BR-13, BR-19; Layer 3 adapter).
 *
 * This store is the single in-memory owner of the `seeded` first-boot marker,
 * the enabled game list, stars, and word exposures. Mutations live in
 * `profileMutations.ts`; this module composes them with Zustand state and the
 * app-wide singleton. Every mutation still persists through the scoped
 * `profile:*` API, so opt-out and reset never touch `game:<id>:*` data, and a
 * stored profile keeps `seeded: true` even when every game is disabled.
 */

export { MAX_STARS_PER_GAME } from './profileMutations';
export type {
  ProfileGameActions,
  ProfileRestoreActions,
  ProfileStarActions,
  ProfileWordActions,
} from './profileMutations';

export type ProfileStoreState = ProfileGameActions &
  ProfileStarActions &
  ProfileWordActions &
  ProfileRestoreActions & {
    profile: Profile;
    /** ISO time of the parent's last backup export; UI metadata only. */
    lastExportAt: string | null;
    hydrate: (profile: Profile, lastExportAt?: string | null) => void;
  };

export type ProfileStoreApi = StoreApi<ProfileStoreState>;

export type ProfileStoreOptions = {
  profileStorage: StorageApi;
  /** The shared `settings:*` scope used by restore and last-export metadata. */
  settingsStorage: StorageApi;
  /** Lets the settings store follow a restored settings record. */
  onSettingsRestored?: (settings: Settings) => void;
};

/** Copies a profile so state cannot alias a caller's arrays or objects. */
const copyProfile = (profile: Profile): Profile => ({
  ...profile,
  enabledGameIds: [...profile.enabledGameIds],
  stars: { ...profile.stars },
  wordExposures: profile.wordExposures.map((exposure) => ({ ...exposure })),
});

const createProfileState = (
  options: ProfileStoreOptions,
): StateCreator<ProfileStoreState, [], []> => (set, get) => {
  const context: ProfileMutationContext = {
    profileStorage: options.profileStorage,
    settingsStorage: options.settingsStorage,
    onSettingsRestored: options.onSettingsRestored,
    getProfile: () => get().profile,
    publish: (patch) => set(patch),
  };

  return {
    profile: createDefaultProfile(),
    lastExportAt: null,
    hydrate: (profile, lastExportAt = null) =>
      set({ profile: copyProfile(profile), lastExportAt }),
    ...createGameActions(context),
    ...createStarActions(context),
    ...createWordActions(context),
    ...createRestoreActions(context),
  };
};

/** Builds an isolated profile store over scoped `profile:*` and `settings:*` APIs. */
export const createProfileStore = (options: ProfileStoreOptions): ProfileStoreApi =>
  createStore<ProfileStoreState>()(createProfileState(options));

/** The app-wide `profile:*` scope, bound by boot before hydration. */
export const profileStorage = createBindableStorage();

/** Attaches the opened `profile:*` storage to the module-level store. */
export const bindProfileStorage = (storage: StorageApi): void => {
  profileStorage.bind(storage);
};

/**
 * The app-wide profile store; tests build isolated stores with the factory.
 * Restoring rehydrates the settings store too, so the About tab's one call
 * leaves both stores consistent without touching `game:<id>:*` data.
 */
export const profileStore: ProfileStoreApi = createProfileStore({
  profileStorage,
  settingsStorage,
  onSettingsRestored: (settings) => settingsStore.getState().hydrate(settings),
});

/**
 * Subscribes a component to one profile value.
 *
 * Select stored fields only: `getGarden()` and `getExposureCounts()` build new
 * values, so call them in render rather than inside a selector, or the
 * subscription would re-render forever.
 */
export const useProfileStore = <T>(selector: (state: ProfileStoreState) => T): T =>
  useStore(profileStore, selector);

/** The seeded marker and enabled list in one shallow subscription. */
export const useGamesAvailability = (): {
  seeded: boolean;
  enabledGameIds: readonly string[];
} =>
  useStore(
    profileStore,
    useShallow((state: ProfileStoreState) => ({
      seeded: state.profile.seeded,
      enabledGameIds: state.profile.enabledGameIds,
    })),
  );