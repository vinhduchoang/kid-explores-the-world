import { describe, expect, it } from 'vitest';

import {
  buildBackupFileName,
  createBackup,
  MAX_BACKUP_BYTES,
  planRestore,
  type BackupFile,
} from './backup';
import { exportStamp, profile, settingsWithPin, validDocument, validated } from './backupFixtures';
import { validateBackup } from './backupValidation';
import { SCHEMA_VERSION } from './defaults';

describe('export shape', () => {
  it('has exactly the contract fields and never a PIN', () => {
    const backup = createBackup(settingsWithPin, profile, exportStamp);

    expect(backup.format).toBe('science-pups-backup');
    expect(backup.formatVersion).toBe(1);
    expect(backup.appVersion).toBe('0.1.0');
    expect(backup.schemaVersion).toBe(SCHEMA_VERSION);
    expect(backup.exportedAt).toBe('2026-01-02T03:04:05.678Z');

    expect(Object.keys(backup).toSorted()).toEqual([
      'appVersion',
      'exportedAt',
      'format',
      'formatVersion',
      'profile',
      'schemaVersion',
      'settings',
    ]);
    expect(Object.keys(backup.settings).toSorted()).toEqual([
      'displayLanguage',
      'effectsVolume',
      'motherLanguage',
      'musicVolume',
    ]);
    expect(Object.keys(backup.profile).toSorted()).toEqual([
      'enabledGameIds',
      'seeded',
      'stars',
      'wordExposures',
    ]);

    expect(JSON.stringify(backup)).not.toContain('pin');
    expect(backup.settings).not.toHaveProperty('pin');
  });

  it('copies values so later state mutations cannot alter the document', () => {
    const liveSettings = { ...settingsWithPin };
    const liveProfile = { ...profile };
    const backup = createBackup(liveSettings, liveProfile, exportStamp);

    liveSettings.musicVolume = 0;
    liveProfile.stars = {};
    liveProfile.enabledGameIds.length = 0;
    liveProfile.wordExposures[0].type = 'tapped';

    expect(backup.settings.musicVolume).toBe(0.4);
    expect(backup.profile.stars).toEqual({ volcano: 2, 'teach-cog': 1 });
    expect(backup.profile.enabledGameIds).toEqual(['volcano', 'teach-cog']);
    expect(backup.profile.wordExposures[0].type).toBe('heard');
  });
});

describe('export file name and size bound', () => {
  it('names the file with the app version and the UTC export date', () => {
    const name = buildBackupFileName('0.1.0', new Date('2026-01-02T03:04:05.678Z'));

    expect(name).toBe('science-pups-backup-0.1.0-2026-01-02.json');
    expect(name).toMatch(/^science-pups-backup-[\d.]+-\d{4}-\d{2}-\d{2}\.json$/);
    // No path separators: the name seeds a download attribute, never a path.
    expect(name).not.toMatch(/[/\\]/);
  });

  it('bounds the import file size at one megabyte', () => {
    expect(MAX_BACKUP_BYTES).toBe(1_000_000);
  });

  it('an exported document round-trips through stringify, parse, and validation', () => {
    const backup = createBackup(settingsWithPin, profile, exportStamp);

    const parsed: unknown = JSON.parse(JSON.stringify(backup));
    const result = validateBackup(parsed);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.backup).toEqual(backup);
    }
  });
});

describe('per-game state stays out of the backup', () => {
  it('a restore plan contains only settings and profile', () => {
    const plan = planRestore(validated(validDocument()));
    if (plan.kind !== 'restore') throw new Error('expected a restore plan');

    expect(Object.keys(plan.migrated).toSorted()).toEqual(['profile', 'settings']);
    expect(plan.migrated.profile).not.toHaveProperty('gameState');
  });

  it('the backup modules never reference the game namespace', () => {
    const sources = import.meta.glob(['./backup.ts', './backupValidation.ts'], {
      eager: true,
      query: '?raw',
      import: 'default',
    }) as Record<string, string>;

    expect(sources['./backup.ts']).not.toContain('game:');
    expect(sources['./backupValidation.ts']).not.toContain('game:');
  });

  it('exported documents carry no game-scoped data', () => {
    const backup: BackupFile = createBackup(settingsWithPin, profile, exportStamp);
    expect(JSON.stringify(backup)).not.toContain('game:');
  });
});
