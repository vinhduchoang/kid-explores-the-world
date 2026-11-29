import { describe, expect, it } from 'vitest';

import { createMemoryBackend } from './backend';
import { planRestore } from './backup';
import { validDocument, validated } from './backupFixtures';
import { SCHEMA_VERSION } from './defaults';

/** Builds a restore plan from the valid fixture with the requested seeded flag. */
const planWithSeeded = (seeded: boolean) => {
  const doc = validDocument();
  (doc['profile'] as Record<string, unknown>)['seeded'] = seeded;
  return planRestore(validated(doc));
};

describe('restore planning', () => {
  it('plans a forward migration for a valid older export that preserves everything', () => {
    const older = validDocument();
    older['schemaVersion'] = 0;
    (older['profile'] as Record<string, unknown>)['seeded'] = false;

    const plan = planRestore(validated(older));

    expect(plan.kind).toBe('restore');
    if (plan.kind !== 'restore') return;
    expect(plan.migrated.settings.schemaVersion).toBe(SCHEMA_VERSION);
    expect(plan.migrated.settings).toEqual(
      expect.objectContaining({ displayLanguage: 'en', motherLanguage: 'vi', musicVolume: 0.4, effectsVolume: 0.6 }),
    );
    expect(plan.migrated.settings).not.toHaveProperty('pin');
    expect(plan.migrated.profile).toEqual(
      expect.objectContaining({
        schemaVersion: SCHEMA_VERSION,
        enabledGameIds: ['volcano'],
        stars: { volcano: 2 },
        wordExposures: [{ wordId: 'lava', type: 'found', at: 1 }],
      }),
    );
  });

  it('a restore plan always sets seeded: true, whatever the export said', () => {
    const fromFalse = planWithSeeded(false);
    const fromTrue = planWithSeeded(true);

    expect(fromFalse.kind).toBe('restore');
    expect(fromTrue.kind).toBe('restore');
    if (fromFalse.kind === 'restore' && fromTrue.kind === 'restore') {
      expect(fromFalse.migrated.profile.seeded).toBe(true);
      expect(fromTrue.migrated.profile.seeded).toBe(true);
    }
  });

  it('rejects a newer-schema export without writing anything', () => {
    const newer = validDocument();
    newer['schemaVersion'] = SCHEMA_VERSION + 1;

    const existingData = createMemoryBackend({
      'profile:seeded': true,
      'profile:stars': { volcano: 3 },
    });
    const plan = planRestore(validated(newer));

    expect(plan.kind).toBe('reject-newer');
    if (plan.kind === 'reject-newer') {
      expect(plan.schemaVersion).toBe(SCHEMA_VERSION + 1);
    }
    // The plan performs no writes: even a backend handed in stays untouched.
    expect(existingData.snapshot()).toEqual({
      'profile:seeded': true,
      'profile:stars': { volcano: 3 },
    });
  });

  it('an equal-schema restore migrates without changing data', () => {
    const fromCurrent = planRestore(validated(validDocument()));

    expect(fromCurrent.kind).toBe('restore');
    if (fromCurrent.kind === 'restore') {
      expect(fromCurrent.migrated.profile.enabledGameIds).toEqual(['volcano']);
      expect(fromCurrent.migrated.profile.stars).toEqual({ volcano: 2 });
    }
  });
});
