import { describe, expect, it } from 'vitest';

import { BACKUP_FORMAT } from './backup';
import { settingsWithPin, validDocument } from './backupFixtures';
import { validateBackup } from './backupValidation';

const settingsOf = (doc: Record<string, unknown>): Record<string, unknown> =>
  doc['settings'] as Record<string, unknown>;

const profileOf = (doc: Record<string, unknown>): Record<string, unknown> =>
  doc['profile'] as Record<string, unknown>;

describe('validation', () => {
  it('accepts a current valid document', () => {
    const result = validateBackup(validDocument());

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.backup.format).toBe(BACKUP_FORMAT);
      expect(result.backup.profile.stars).toEqual({ volcano: 2 });
    }
  });

  it('drops a surplus PIN field even though the envelope passes', () => {
    const smuggled = validDocument();
    settingsOf(smuggled)['pin'] = settingsWithPin.pin;

    const result = validateBackup(smuggled);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.backup.settings).not.toHaveProperty('pin');
    }
  });

  type InvalidCase = [
    label: string,
    mutate: (doc: Record<string, unknown>) => Record<string, unknown>,
    field: string,
  ];

  const invalidCases: InvalidCase[] = [
    ['a wrong format', (doc) => ({ ...doc, format: 'vault' }), 'format'],
    ['an unknown formatVersion', (doc) => ({ ...doc, formatVersion: 2 }), 'formatVersion'],
    ['a missing settings block', (doc) => { delete doc['settings']; return doc; }, 'settings'],
    ['a missing profile block', (doc) => { delete doc['profile']; return doc; }, 'profile'],
    ['a missing appVersion', (doc) => { delete doc['appVersion']; return doc; }, 'appVersion'],
    ['a non-integer schemaVersion', (doc) => ({ ...doc, schemaVersion: '1' }), 'schemaVersion'],
    ['an unparseable exportedAt', (doc) => ({ ...doc, exportedAt: 'yesterday' }), 'exportedAt'],
    ['a non-language displayLanguage', (doc) => ({ ...doc, settings: { ...settingsOf(doc), displayLanguage: 'fr' } }), 'settings.displayLanguage'],
    ['a non-language motherLanguage', (doc) => ({ ...doc, settings: { ...settingsOf(doc), motherLanguage: 'de' } }), 'settings.motherLanguage'],
    ['an out-of-range musicVolume', (doc) => ({ ...doc, settings: { ...settingsOf(doc), musicVolume: 1.5 } }), 'settings.musicVolume'],
    ['a non-numeric effectsVolume', (doc) => ({ ...doc, settings: { ...settingsOf(doc), effectsVolume: 'loud' } }), 'settings.effectsVolume'],
    ['a non-boolean seeded', (doc) => ({ ...doc, profile: { ...profileOf(doc), seeded: 'yes' } }), 'profile.seeded'],
    ['duplicate enabled ids', (doc) => ({ ...doc, profile: { ...profileOf(doc), enabledGameIds: ['volcano', 'volcano'] } }), 'profile.enabledGameIds'],
    ['a non-array enabled list', (doc) => ({ ...doc, profile: { ...profileOf(doc), enabledGameIds: 'volcano' } }), 'profile.enabledGameIds'],
    ['unknown exposure type', (doc) => ({ ...doc, profile: { ...profileOf(doc), wordExposures: [{ wordId: 'lava', type: 'watched', at: 1 }] } }), 'profile.wordExposures'],
    ['a non-array exposure history', (doc) => ({ ...doc, profile: { ...profileOf(doc), wordExposures: {} } }), 'profile.wordExposures'],
    ['an exposure missing its timestamp', (doc) => ({ ...doc, profile: { ...profileOf(doc), wordExposures: [{ wordId: 'lava', type: 'found' }] } }), 'profile.wordExposures'],
    ['a non-object stars block', (doc) => ({ ...doc, profile: { ...profileOf(doc), stars: ['volcano'] } }), 'profile.stars'],
    ['a non-numeric star value', (doc) => ({ ...doc, profile: { ...profileOf(doc), stars: { volcano: 'many' } } }), 'profile.stars'],
  ];

  it.each(invalidCases)('reports a field-level issue for %s', (_label, mutate, field) => {
    const result = validateBackup(mutate(validDocument()));

    expect(result.ok).toBe(false);
    if (!result.ok) {
      const flagged = result.issues.some(
        (issue) => issue.field === field || issue.field.startsWith(`${field}.`),
      );
      expect(flagged).toBe(true);
    }
  });

  it.each([
    ['null', null],
    ['an array', ['x']],
    ['a string', 'backup'],
  ])('rejects an entirely non-object document: %s', (_label, value) => {
    const result = validateBackup(value);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues[0].field).toBe('backup');
    }
  });

  it('reports every problem at once before anything is written', () => {
    const broken = validDocument();
    broken['format'] = 'other';
    settingsOf(broken)['musicVolume'] = 3;
    profileOf(broken)['enabledGameIds'] = ['a', 'a'];

    const result = validateBackup(broken);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues).toHaveLength(3);
    }
  });
});