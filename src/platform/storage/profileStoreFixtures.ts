import type { Profile, Settings, StorageApi, WordExposure } from '../contract';
import { createMemoryBackend, type MemoryBackend } from './backend';
import { createDefaultProfile, SCHEMA_VERSION } from './defaults';
import { createProfileStorage, createSettingsStorage } from './namespace';
import { createProfileStore, type ProfileStoreApi } from './profileStore';

/**
 * Shared fixtures for the profile-store test files.
 *
 * Seeding, progress, and restore tests must agree on one store setup and one
 * persisted-profile reader; keeping them here (like `backupFixtures.ts`) stops
 * the harness from drifting between the three concern areas.
 */

export const pinCredential: NonNullable<Settings['pin']> = {
  v: 1,
  alg: 'PBKDF2-SHA256',
  iterations: 210_000,
  salt: 'c2FsdA==',
  hash: 'aGFzaA==',
};

export type ProfileStoreHarness = {
  backend: MemoryBackend;
  settingsStorage: StorageApi;
  profileStorage: StorageApi;
  store: ProfileStoreApi;
};

/** A store over fresh memory scopes, hydrated with a first-boot profile. */
export const createProfileStoreHarness = (
  onSettingsRestored?: (settings: Settings) => void,
): ProfileStoreHarness => {
  const backend = createMemoryBackend();
  const settingsStorage = createSettingsStorage(backend);
  const profileStorage = createProfileStorage(backend);
  const store = createProfileStore({ profileStorage, settingsStorage, onSettingsRestored });
  store.getState().hydrate(createDefaultProfile());
  return { backend, settingsStorage, profileStorage, store };
};

/** Rebuilds the persisted profile, proving a reload sees the same record. */
export const readPersistedProfile = async (storage: StorageApi): Promise<Profile> => ({
  schemaVersion: (await storage.get<number>('schemaVersion')) ?? SCHEMA_VERSION,
  seeded: (await storage.get<boolean>('seeded')) ?? false,
  enabledGameIds: (await storage.get<string[]>('enabledGameIds')) ?? [],
  stars: (await storage.get<Record<string, number>>('stars')) ?? {},
  wordExposures: (await storage.get<WordExposure[]>('wordExposures')) ?? [],
});

/** Only the game-private namespace, which profile actions must never touch. */
export const gameKeys = (backend: MemoryBackend): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(backend.snapshot()).filter(([key]) => key.startsWith('game:')),
  );

/**
 * The fixture-contract check, re-exported from its single owner so the
 * profile-restore tests validate backup documents the same way the backup
 * suites do.
 */
export { validatedBackup } from './backupFixtureValidation';