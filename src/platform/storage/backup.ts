import type { Profile, Settings } from '../contract/index';
import { SCHEMA_VERSION } from './defaults';
import { migrateProfile, migrateSettings } from './migrations';

/**
 * The versioned local JSON backup format and restore planner (BR-24, CK-56).
 *
 * The About tab's flow is validate → plan → apply: `backupValidation.ts`
 * checks the unknown document as a whole, `planRestore` here computes what a
 * restore would write (upgrading older exports through the same ordered
 * migrations boot uses), and the stores later apply the plan. This module is
 * pure: no DOM, no store, and no write of any kind. The PIN is excluded from
 * the format by its type, so it can never leak into an exported file, and a
 * restore only ever produces settings and profile — per-game private state is
 * never rebuilt by an import.
 */

export const BACKUP_FORMAT = 'science-pups-backup';
export const BACKUP_FORMAT_VERSION = 1;

export type BackupSettings = Pick<
  Settings,
  'displayLanguage' | 'motherLanguage' | 'musicVolume' | 'effectsVolume'
>;

export type BackupProfile = Pick<
  Profile,
  'seeded' | 'enabledGameIds' | 'stars' | 'wordExposures'
>;

/** The exact export document; the PIN is not part of the shape. */
export type BackupFile = {
  format: typeof BACKUP_FORMAT;
  formatVersion: typeof BACKUP_FORMAT_VERSION;
  appVersion: string;
  schemaVersion: number;
  /** Export time in UTC ISO 8601. */
  exportedAt: string;
  settings: BackupSettings;
  profile: BackupProfile;
};

/** What identifies one exported file at creation time. */
export type BackupStamp = {
  appVersion: string;
  exportedAt: Date;
};

/**
 * Builds the export document from scoped state.
 *
 * Values are copied — never aliased — so later mutations of the live settings
 * or profile cannot alter an already-made backup document.
 */
export const createBackup = (settings: Settings, profile: Profile, stamp: BackupStamp): BackupFile => ({
  format: BACKUP_FORMAT,
  formatVersion: BACKUP_FORMAT_VERSION,
  appVersion: stamp.appVersion,
  schemaVersion: settings.schemaVersion,
  exportedAt: stamp.exportedAt.toISOString(),
  settings: {
    displayLanguage: settings.displayLanguage,
    motherLanguage: settings.motherLanguage,
    musicVolume: settings.musicVolume,
    effectsVolume: settings.effectsVolume,
  },
  profile: {
    seeded: profile.seeded,
    enabledGameIds: [...profile.enabledGameIds],
    stars: { ...profile.stars },
    wordExposures: profile.wordExposures.map((exposure) => ({ ...exposure })),
  },
});

/** The shape a validated restore plan produces: settings and profile, no PIN. */
export type RestorePayload = {
  settings: Settings;
  profile: Profile;
};

export type RestorePlan =
  | { kind: 'restore'; migrated: RestorePayload }
  | { kind: 'reject-newer'; schemaVersion: number };

/**
 * Upper bound for an import file; anything larger is rejected before it is
 * read. A real export is a few tens of kilobytes, so a much larger file keeps
 * a malicious or accidental upload out of memory before `JSON.parse` sees it.
 */
export const MAX_BACKUP_BYTES = 1_000_000;

/**
 * The export file name: one stable, date-versioned JSON name per artifact. The
 * date part uses UTC so the name never shifts around midnight local zones.
 */
export const buildBackupFileName = (appVersion: string, exportedAt: Date): string =>
  `science-pups-backup-${appVersion}-${exportedAt.toISOString().slice(0, 10)}.json`;

/**
 * Plans a restore without writing anything.
 *
 * - An equal or older schema runs the same ordered migrations used at boot,
 *   so an old export arrives at the current shape with stars, enabled games,
 *   word history, and settings intact.
 * - A newer schema is rejected (`reject-newer`): existing data stays exactly
 *   as it is (BR-22, CK-56).
 * - Every restore sets `seeded: true`, because an imported profile is an
 *   existing profile — a first-boot seed must never run after an import.
 * - The PIN is never constructed: `settings` carries no credential, so the
 *   parent sets a new PIN after importing.
 */
export const planRestore = (backup: BackupFile, currentSchemaVersion: number = SCHEMA_VERSION): RestorePlan => {
  if (backup.schemaVersion > currentSchemaVersion) {
    return { kind: 'reject-newer', schemaVersion: backup.schemaVersion };
  }

  const migratedSettings = migrateSettings({
    ...backup.settings,
    schemaVersion: backup.schemaVersion,
  });
  const migratedProfile = migrateProfile({
    ...backup.profile,
    schemaVersion: backup.schemaVersion,
  });

  return {
    kind: 'restore',
    migrated: {
      settings: migratedSettings.state,
      profile: { ...migratedProfile.state, seeded: true },
    },
  };
};