import type { Profile, Settings } from '../contract/index';
import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION } from './backup';
import { SCHEMA_VERSION } from './defaults';
import { pinCredential } from './profileStoreFixtures';

/**
 * Shared fixtures for the backup test files.
 *
 * Stored in a non-test module so `backup.test.ts` (export), `backupRestore.test.ts`
 * (restore planning), and `backupValidation.test.ts` (validation) use one
 * definition each; the backup document shape must not drift between the
 * concern areas.
 */

export const settingsWithPin: Settings = {
  schemaVersion: SCHEMA_VERSION,
  displayLanguage: 'en',
  motherLanguage: 'vi',
  musicVolume: 0.4,
  effectsVolume: 0.6,
  pin: pinCredential,
};

export const profile: Profile = {
  schemaVersion: SCHEMA_VERSION,
  seeded: true,
  enabledGameIds: ['volcano', 'teach-cog'],
  stars: { volcano: 2, 'teach-cog': 1 },
  wordExposures: [
    { wordId: 'lava', type: 'heard', at: 101 },
    { wordId: 'lava', type: 'found', at: 102 },
  ],
};

export const exportStamp = { appVersion: '0.1.0', exportedAt: new Date('2026-01-02T03:04:05.678Z') };

/** A structurally valid document at the current schema, as an unknown value. */
export const validDocument = (): Record<string, unknown> => ({
  format: BACKUP_FORMAT,
  formatVersion: BACKUP_FORMAT_VERSION,
  appVersion: '0.1.0',
  schemaVersion: SCHEMA_VERSION,
  exportedAt: '2026-01-02T03:04:05.678Z',
  settings: { displayLanguage: 'en', motherLanguage: 'vi', musicVolume: 0.4, effectsVolume: 0.6 },
  profile: {
    seeded: true,
    enabledGameIds: ['volcano'],
    stars: { volcano: 2 },
    wordExposures: [{ wordId: 'lava', type: 'found', at: 1 }],
  },
});

/**
 * The fixture-contract check, re-exported under the name the backup suites
 * already import. Its one implementation lives in `backupFixtureValidation.ts`,
 * shared with the profile-store fixtures rather than restated here.
 */
export { validatedBackup as validated } from './backupFixtureValidation';
