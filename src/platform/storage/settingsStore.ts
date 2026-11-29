import { useStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { createStore, type StateCreator, type StoreApi } from 'zustand/vanilla';

import type { LanguageCode, Settings, StorageApi } from '../contract';
import { createDefaultSettings } from './defaults';

/**
 * Zustand-backed settings state (BR-10, BR-24; Layer 3 adapter).
 *
 * This store is the single in-memory owner of the two language settings, the
 * two volumes, and the PIN credential. Every persisted setter resolves the
 * next `Settings` object from the current state and writes it through the
 * scoped `settings:*` API, so no caller ever handles a raw key. The storage
 * warning and the voice warning are session state and are deliberately not
 * persisted: they describe this run, not a preference.
 */

/** Everything the settings store exposes to boot, screens, and the parent area. */
export type SettingsStoreState = {
  settings: Settings;
  /** True when IndexedDB is unavailable or a storage probe failed. */
  storageWarning: boolean;
  /** The one language whose voice is missing, or null when all voices exist. */
  voiceWarning: LanguageCode | null;
  /** ISO time of the last service-worker update check; diagnostics metadata only. */
  lastUpdateCheckAt: string | null;
  hydrate: (settings: Settings, lastUpdateCheckAt?: string | null) => void;
  setDisplayLanguage: (language: LanguageCode) => Promise<void>;
  setMotherLanguage: (language: LanguageCode) => Promise<void>;
  setMusicVolume: (volume: number) => Promise<void>;
  setEffectsVolume: (volume: number) => Promise<void>;
  setPinCredential: (pin: Settings['pin']) => Promise<void>;
  setStorageWarning: (warning: boolean) => void;
  setVoiceWarning: (language: LanguageCode | null) => void;
  setLastUpdateCheckAt: (iso: string) => Promise<void>;
};

export type SettingsStoreApi = StoreApi<SettingsStoreState>;

/** Copies a record so store state cannot alias a caller's object. */
const copySettings = (settings: Settings): Settings => ({
  ...settings,
  ...(settings.pin ? { pin: { ...settings.pin } } : {}),
});

/** Resolves one field into a fresh settings object (read-modify-write). */
const withField = <K extends keyof Settings>(
  settings: Settings,
  key: K,
  value: Settings[K],
): Settings => {
  const next: Settings = { ...settings };
  next[key] = value;
  return next;
};

/**
 * Writes one settings value together with the record's schema-version stamp.
 * A reader can then detect the schema instead of inferring v0 from a missing
 * marker. The value lands first and the stamp last: if the stamp fails, the
 * setting is still stored and `readStoredSettings` migrates it from v0, while
 * a stamp written without its value would leave the parent's change lost. A
 * rejected first write also keeps one failed setting change at one failure.
 */
const writeSettingWithVersion = async (
  storage: StorageApi,
  key: keyof Settings,
  value: unknown,
  schemaVersion: number,
): Promise<void> => {
  await storage.set(key, value);
  await storage.set('schemaVersion', schemaVersion);
};

const createSettingsState = (
  storage: StorageApi,
): StateCreator<SettingsStoreState, [], []> => (set, get) => {
  /**
   * Persists one setting after publishing the resolved record in memory.
   *
   * The schema version is written alongside every value, so a settings record
   * carries its migration marker from its first write — the same discipline a
   * seeded profile follows. Without the stamp a later boot would read an
   * unversioned record, and a future migration chain would always start at v0.
   */
  const persistField = async <K extends keyof Settings>(
    key: K,
    value: Settings[K],
  ): Promise<void> => {
    const resolved = withField(get().settings, key, value);
    set({ settings: resolved });
    await writeSettingWithVersion(storage, key, resolved[key], resolved.schemaVersion);
  };

  return {
    settings: createDefaultSettings(),
    storageWarning: false,
    voiceWarning: null,
    lastUpdateCheckAt: null,

    hydrate: (settings, lastUpdateCheckAt = null) =>
      set({ settings: copySettings(settings), lastUpdateCheckAt }),

    setDisplayLanguage: (displayLanguage) => persistField('displayLanguage', displayLanguage),
    setMotherLanguage: (motherLanguage) => persistField('motherLanguage', motherLanguage),
    setMusicVolume: (musicVolume) => persistField('musicVolume', musicVolume),
    setEffectsVolume: (effectsVolume) => persistField('effectsVolume', effectsVolume),

    setPinCredential: async (pin) => {
      // The PIN is optional in `Settings`, so clearing it removes the key
      // instead of storing `undefined`, which IndexedDB would keep as a value.
      if (!pin) {
        const { pin: _clearedPin, ...withoutPin } = get().settings;
        set({ settings: withoutPin });
        await storage.remove('pin');
        return;
      }

      const resolved: Settings = { ...get().settings, pin: { ...pin } };
      set({ settings: resolved });
      await writeSettingWithVersion(storage, 'pin', resolved.pin, resolved.schemaVersion);
    },

    setStorageWarning: (storageWarning) => set({ storageWarning }),
    setVoiceWarning: (voiceWarning) => set({ voiceWarning }),

    setLastUpdateCheckAt: async (lastUpdateCheckAt) => {
      set({ lastUpdateCheckAt });
      await storage.set('lastUpdateCheckAt', lastUpdateCheckAt);
    },
  };
};

/** Builds an isolated settings store over one scoped `settings:*` API. */
export const createSettingsStore = (storage: StorageApi): SettingsStoreApi =>
  createStore<SettingsStoreState>()(createSettingsState(storage));

/** A `StorageApi` whose real scope is attached later, during boot. */
export type BindableStorage = StorageApi & { bind(storage: StorageApi): void };

/**
 * Defers the storage target until boot has opened IndexedDB (or its memory
 * fallback), while the module-level store still exists at import time. It
 * throws on first use when unbound, so a forgotten binding fails loudly
 * instead of silently writing to a throwaway backend.
 */
export const createBindableStorage = (): BindableStorage => {
  let target: StorageApi | null = null;

  const requireTarget = (): StorageApi => {
    if (!target) {
      throw new Error('Storage is not bound yet. Bind the scoped storage during boot.');
    }
    return target;
  };

  return {
    get: <T>(key: string): Promise<T | undefined> => requireTarget().get<T>(key),
    set: <T>(key: string, value: T): Promise<void> => requireTarget().set(key, value),
    remove: (key: string): Promise<void> => requireTarget().remove(key),
    keys: (): Promise<string[]> => requireTarget().keys(),
    bind: (storage: StorageApi): void => {
      target = storage;
    },
  };
};

/**
 * The app-wide `settings:*` scope. Boot binds it once with
 * `bindSettingsStorage`; the profile store shares the same object for restore
 * writes and last-export metadata, so the runtime has one settings namespace.
 */
export const settingsStorage = createBindableStorage();

/** Attaches the opened `settings:*` storage to the module-level store. */
export const bindSettingsStorage = (storage: StorageApi): void => {
  settingsStorage.bind(storage);
};

/** The app-wide settings store; tests build isolated stores with the factory. */
export const settingsStore: SettingsStoreApi = createSettingsStore(settingsStorage);

/** Subscribes a component to one settings value (or a shallow object selector). */
export const useSettingsStore = <T>(selector: (state: SettingsStoreState) => T): T =>
  useStore(settingsStore, selector);

/** Both warning flags in one shallow subscription, safe to render as an object. */
export const useSettingsWarnings = (): Pick<
  SettingsStoreState,
  'storageWarning' | 'voiceWarning'
> =>
  useStore(
    settingsStore,
    useShallow((state: SettingsStoreState) => ({
      storageWarning: state.storageWarning,
      voiceWarning: state.voiceWarning,
    })),
  );