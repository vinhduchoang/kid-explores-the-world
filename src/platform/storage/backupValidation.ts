import type { LanguageCode, WordExposure } from '../contract/index';
import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION, type BackupFile } from './backup';

/**
 * Whole-document validation for the local JSON backup (BR-24, CK-56).
 *
 * An unknown document is checked completely before anything is written, and
 * every problem is reported as a field-level issue — never a first-error exit
 * that would hide later damage. Pure by construction: no DOM, no store, no
 * write of any kind.
 */

/** One field-level problem found while validating an unknown document. */
export type BackupIssue = {
  field: string;
  message: string;
};

export type BackupValidation =
  | { ok: true; backup: BackupFile }
  | { ok: false; issues: BackupIssue[] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isLanguageCode = (value: unknown): value is LanguageCode =>
  value === 'en' || value === 'vi';

const isVolume = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1;

const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value) && value >= 0;

const isIsoDate = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value));

const EXPOSURE_TYPES: readonly string[] = ['heard', 'tapped', 'found'];
const isExposureType = (value: unknown): value is WordExposure['type'] =>
  EXPOSURE_TYPES.includes(value as string);

const addIssue = (issues: BackupIssue[], field: string, message: string): void => {
  issues.push({ field, message });
};

const addEnvelopeIssues = (backup: Record<string, unknown>, issues: BackupIssue[]): void => {
  if (backup['format'] !== BACKUP_FORMAT) {
    addIssue(issues, 'format', `format must be '${BACKUP_FORMAT}'.`);
  }
  if (backup['formatVersion'] !== BACKUP_FORMAT_VERSION) {
    addIssue(issues, 'formatVersion', 'formatVersion must be 1.');
  }
  if (typeof backup['appVersion'] !== 'string' || backup['appVersion'].trim() === '') {
    addIssue(issues, 'appVersion', 'appVersion must be a non-empty string.');
  }
  if (!isNonNegativeInteger(backup['schemaVersion'])) {
    addIssue(issues, 'schemaVersion', 'schemaVersion must be a non-negative integer.');
  }
  if (!isIsoDate(backup['exportedAt'])) {
    addIssue(issues, 'exportedAt', 'exportedAt must be an ISO 8601 date string.');
  }
};

const addSettingsIssues = (settings: Record<string, unknown>, issues: BackupIssue[]): void => {
  if (!isLanguageCode(settings['displayLanguage'])) {
    addIssue(issues, 'settings.displayLanguage', "displayLanguage must be 'en' or 'vi'.");
  }
  if (!isLanguageCode(settings['motherLanguage'])) {
    addIssue(issues, 'settings.motherLanguage', "motherLanguage must be 'en' or 'vi'.");
  }
  if (!isVolume(settings['musicVolume'])) {
    addIssue(issues, 'settings.musicVolume', 'musicVolume must be a number in 0..1.');
  }
  if (!isVolume(settings['effectsVolume'])) {
    addIssue(issues, 'settings.effectsVolume', 'effectsVolume must be a number in 0..1.');
  }
};

const addEnabledGameIssues = (value: unknown, issues: BackupIssue[]): void => {
  if (!Array.isArray(value)) {
    addIssue(issues, 'profile.enabledGameIds', 'enabledGameIds must be an array.');
    return;
  }
  const ids = value as unknown[];
  if (ids.some((id) => typeof id !== 'string' || id === '')) {
    addIssue(issues, 'profile.enabledGameIds', 'every enabled game id must be a non-empty string.');
  }
  if (new Set(ids).size !== ids.length) {
    addIssue(issues, 'profile.enabledGameIds', 'enabledGameIds must not contain duplicates.');
  }
};

const addStarsIssues = (value: unknown, issues: BackupIssue[]): void => {
  if (!isRecord(value)) {
    addIssue(issues, 'profile.stars', 'stars must be an object of numbers.');
    return;
  }
  for (const [gameId, stars] of Object.entries(value)) {
    if (typeof stars !== 'number' || !Number.isFinite(stars) || stars < 0) {
      addIssue(issues, 'profile.stars', `stars for "${gameId}" must be a non-negative number.`);
    }
  }
};

const addExposureIssues = (value: unknown, issues: BackupIssue[]): void => {
  if (!Array.isArray(value)) {
    addIssue(issues, 'profile.wordExposures', 'wordExposures must be an array.');
    return;
  }
  (value as unknown[]).forEach((entry, index) => {
    if (!isRecord(entry)) {
      addIssue(issues, 'profile.wordExposures', `exposure ${index} must be an object.`);
      return;
    }
    if (typeof entry['wordId'] !== 'string' || entry['wordId'] === '') {
      addIssue(issues, 'profile.wordExposures', `exposure ${index} needs a non-empty wordId.`);
    }
    if (!isExposureType(entry['type'])) {
      addIssue(issues, 'profile.wordExposures', `exposure ${index} has an unknown type.`);
    }
    if (typeof entry['at'] !== 'number' || !Number.isFinite(entry['at'])) {
      addIssue(issues, 'profile.wordExposures', `exposure ${index} needs a numeric timestamp.`);
    }
  });
};

const addProfileIssues = (profile: Record<string, unknown>, issues: BackupIssue[]): void => {
  if (typeof profile['seeded'] !== 'boolean') {
    addIssue(issues, 'profile.seeded', 'seeded must be a boolean.');
  }
  addEnabledGameIssues(profile['enabledGameIds'], issues);
  addStarsIssues(profile['stars'], issues);
  addExposureIssues(profile['wordExposures'], issues);
};

/**
 * Rebuilds the typed document from a fully validated record. The casts are
 * safe because `validateBackup` only reaches this point with zero issues, and
 * a surplus field (such as a smuggled PIN) is dropped because only the
 * contract fields are re-read here.
 */
const buildBackupFile = (record: Record<string, unknown>): BackupFile => {
  // Both sub-objects passed the record and field checks above.
  const settings = record['settings'] as Record<string, unknown>;
  const profile = record['profile'] as Record<string, unknown>;
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    appVersion: record['appVersion'] as string,
    schemaVersion: record['schemaVersion'] as number,
    exportedAt: record['exportedAt'] as string,
    settings: {
      displayLanguage: settings['displayLanguage'] as LanguageCode,
      motherLanguage: settings['motherLanguage'] as LanguageCode,
      musicVolume: settings['musicVolume'] as number,
      effectsVolume: settings['effectsVolume'] as number,
    },
    profile: {
      seeded: profile['seeded'] as boolean,
      enabledGameIds: [...(profile['enabledGameIds'] as string[])],
      stars: { ...(profile['stars'] as Record<string, number>) },
      wordExposures: (profile['wordExposures'] as WordExposure[]).map((exposure) => ({ ...exposure })),
    },
  };
};

/**
 * Validates an unknown document in one pass.
 *
 * `ok: true` returns a normalized, typed backup whose shape cannot contain a
 * PIN; `ok: false` returns every field-level issue found, because the caller
 * must see the whole judgment before deciding between restore and reject.
 */
export const validateBackup = (value: unknown): BackupValidation => {
  if (!isRecord(value)) {
    return { ok: false, issues: [{ field: 'backup', message: 'The backup must be a JSON object.' }] };
  }
  const issues: BackupIssue[] = [];
  addEnvelopeIssues(value, issues);

  if (isRecord(value['settings'])) {
    addSettingsIssues(value['settings'], issues);
  } else {
    addIssue(issues, 'settings', 'settings must be an object.');
  }

  if (isRecord(value['profile'])) {
    addProfileIssues(value['profile'], issues);
  } else {
    addIssue(issues, 'profile', 'profile must be an object.');
  }

  if (issues.length > 0) {
    return { ok: false, issues };
  }
  return { ok: true, backup: buildBackupFile(value) };
};