import type { LanguageCode, Profile, Settings, StorageApi, WordExposure } from '../platform/contract';
import { createDefaultProfile, createDefaultSettings } from '../platform/storage/defaults';
import type { OpenedBackend } from '../platform/storage/db';
import {
  migrateProfile,
  migrateSettings,
  type MigrationWarning,
  type StoredProfile,
} from '../platform/storage/migrations';
import { createProfileStorage, createSettingsStorage } from '../platform/storage/namespace';
import { bindProfileStorage, profileStorage, profileStore } from '../platform/storage/profileStore';
import { bindSettingsStorage, settingsStorage, settingsStore } from '../platform/storage/settingsStore';
import { trackStorageWrites } from '../platform/storage/writeFailures';

/**
 * Boot hydration of the two persisted stores (BR-19, BR-22; CK-7).
 *
 * Reading is field-by-field through the scoped namespaces, so a partial or
 * older record never throws. Absent storage yields current defaults; any
 * stored profile migrates with `seeded: true` because its existence means boot
 * already happened. A newer-schema record is hydrated as stored and reported,
 * never downgraded, rewritten, or deleted.
 */

/** A stored record plus the migration warning that came with reading it. */
export type Hydrated<T> = {
  state: T;
  warning: MigrationWarning | null;
};

/**
 * Reads settings. Only a namespace with no keys at all is a fresh device and
 * yields current defaults. A stored record whose version key is missing still
 * holds real parent data — languages, volumes, or the PIN may have been saved
 * field-by-field before any version stamp existed — so its fields are read
 * with defaults and migrated as the fabricated v0 shape, the same rule
 * `readStoredProfile` applies. Treating a versionless record as absent storage
 * would silently discard those settings on the next reload.
 */
export const readStoredSettings = async (storage: StorageApi): Promise<Hydrated<Settings>> => {
  const storedKeys = await storage.keys();
  if (storedKeys.length === 0) {
    return { state: createDefaultSettings(), warning: null };
  }

  const defaults = createDefaultSettings();
  const stored: Settings = {
    schemaVersion: (await storage.get<number>('schemaVersion')) ?? 0,
    displayLanguage:
      (await storage.get<LanguageCode>('displayLanguage')) ?? defaults.displayLanguage,
    motherLanguage:
      (await storage.get<LanguageCode>('motherLanguage')) ?? defaults.motherLanguage,
    musicVolume: (await storage.get<number>('musicVolume')) ?? defaults.musicVolume,
    effectsVolume: (await storage.get<number>('effectsVolume')) ?? defaults.effectsVolume,
  };
  const pin = await storage.get<Settings['pin']>('pin');
  const result = migrateSettings(pin ? { ...stored, pin } : stored);
  return { state: result.state, warning: result.warning };
};

/**
 * Reads the profile. Only absent storage yields `seeded: false`; any stored
 * record — even one whose enabled list is empty — migrates with
 * `seeded: true`, so a parent's all-disabled choice is never reseeded.
 */
export const readStoredProfile = async (storage: StorageApi): Promise<Hydrated<Profile>> => {
  const storedKeys = await storage.keys();
  if (storedKeys.length === 0) {
    return { state: createDefaultProfile(), warning: null };
  }

  const seeded = await storage.get<boolean>('seeded');
  const stored: StoredProfile = {
    schemaVersion: (await storage.get<number>('schemaVersion')) ?? 0,
    seeded: seeded === true,
    enabledGameIds: (await storage.get<string[]>('enabledGameIds')) ?? [],
    stars: (await storage.get<Record<string, number>>('stars')) ?? {},
    wordExposures: (await storage.get<WordExposure[]>('wordExposures')) ?? [],
  };
  const result = migrateProfile(stored);
  return { state: result.state, warning: result.warning };
};

/**
 * Binds both scoped namespaces and mirrors the backend kind into the store.
 * Each bound scope is tracked: a rejected settings or profile write counts
 * toward the About durability warning (CK-56).
 */
export const bindStorage = (opened: OpenedBackend): void => {
  bindSettingsStorage(trackStorageWrites(createSettingsStorage(opened.backend)));
  bindProfileStorage(trackStorageWrites(createProfileStorage(opened.backend)));
  settingsStore.getState().setStorageWarning(opened.kind === 'memory');
};

/**
 * The migration outcome per store. A non-null profile warning means the stored
 * shape is not fully understood (newer schema or a chain gap), so boot must
 * not reseed or persist anything over it (BR-22).
 */
export type HydrationResult = {
  settingsWarning: MigrationWarning | null;
  profileWarning: MigrationWarning | null;
};

/**
 * Reads the persisted service-worker update-check time. It lives in the
 * settings namespace but outside the settings record, so boot must restore it
 * explicitly; otherwise the Diagnostics row has nothing to show after a reload.
 */
const readLastUpdateCheckAt = async (): Promise<string | null> =>
  (await settingsStorage.get<string>('lastUpdateCheckAt')) ?? null;

/** Migrates and hydrates both app stores from the bound namespaces. */
export const hydrateStores = async (): Promise<HydrationResult> => {
  const settings = await readStoredSettings(settingsStorage);
  const profile = await readStoredProfile(profileStorage);
  settingsStore.getState().hydrate(settings.state, await readLastUpdateCheckAt());
  profileStore.getState().hydrate(profile.state);
  return { settingsWarning: settings.warning, profileWarning: profile.warning };
};