import { describe, expect, it } from 'vitest';

import type { Profile, Settings } from '../contract/index';
import { SCHEMA_VERSION } from './defaults';
import { migrateProfile, migrateSettings, runMigrations, type V0Profile } from './migrations';

/**
 * Fabricated v0 fixtures: no build ever shipped them, but the upgrade path
 * must be proven before real user data depends on it (task file authorizes
 * the fabrication). The shapes mirror what a pre-registry-era release would
 * have stored once the launch catalogue and word bank existed.
 */

/** The v0 settings already carried every current field. */
const v0Settings: Settings = {
  schemaVersion: 0,
  displayLanguage: 'en',
  motherLanguage: 'vi',
  musicVolume: 0.35,
  effectsVolume: 0.65,
};

/** The v0 profile carried stars, enabled choices, and word history, but no `seeded`. */
const v0Profile: V0Profile = {
  schemaVersion: 0,
  enabledGameIds: ['volcano', 'teach-cog'],
  stars: { volcano: 2, 'teach-cog': 1 },
  wordExposures: [
    { wordId: 'lava', type: 'heard', at: 101 },
    { wordId: 'lava', type: 'found', at: 102 },
  ],
};

describe('profile migration from a v0 fixture', () => {
  it('preserves stars, enabled ids, and word exposures', () => {
    const result = migrateProfile(v0Profile);

    expect(result.warning).toBeNull();
    expect(result.state.schemaVersion).toBe(SCHEMA_VERSION);
    expect(result.state.enabledGameIds).toEqual(['volcano', 'teach-cog']);
    expect(result.state.stars).toEqual({ volcano: 2, 'teach-cog': 1 });
    expect(result.state.wordExposures).toEqual(v0Profile.wordExposures);
  });

  it('migrates a stored record with seeded: true', () => {
    expect(migrateProfile(v0Profile).state.seeded).toBe(true);
  });

  it('migrates an all-disabled v0 profile with seeded: true and an empty list', () => {
    const allDisabled = { ...v0Profile, enabledGameIds: [] };

    const result = migrateProfile(allDisabled);

    expect(result.state.seeded).toBe(true);
    expect(result.state.enabledGameIds).toEqual([]);
  });

  it('stamps the schema version last', () => {
    const keys = Object.keys(migrateProfile(v0Profile).state);
    expect(keys.at(-1)).toBe('schemaVersion');
  });
});

describe('settings migration from a v0 fixture', () => {
  it('preserves languages and volumes', () => {
    const result = migrateSettings(v0Settings);

    expect(result.warning).toBeNull();
    expect(result.state.schemaVersion).toBe(SCHEMA_VERSION);
    expect(result.state.displayLanguage).toBe('en');
    expect(result.state.motherLanguage).toBe('vi');
    expect(result.state.musicVolume).toBe(0.35);
    expect(result.state.effectsVolume).toBe(0.65);
  });

  it('stamps the schema version last', () => {
    expect(Object.keys(migrateSettings(v0Settings).state).at(-1)).toBe('schemaVersion');
  });
});

describe('idempotence', () => {
  it('a second run on a migrated profile changes nothing', () => {
    const once = migrateProfile(v0Profile);
    const twice = migrateProfile(once.state);

    expect(twice.state).toBe(once.state); // same reference: nothing rewritten
    expect(twice.warning).toBeNull();
  });

  it('running on an already-current state changes nothing', () => {
    const current: Profile = {
      schemaVersion: SCHEMA_VERSION,
      seeded: true,
      enabledGameIds: ['volcano'],
      stars: { volcano: 3 },
      wordExposures: [],
    };

    expect(migrateProfile(current).state).toBe(current);
  });

  it('running on already-current settings changes nothing', () => {
    const current = { ...v0Settings, schemaVersion: SCHEMA_VERSION };
    expect(migrateSettings(current).state).toBe(current);
  });
});

describe('newer-schema safety', () => {
  it('a profile from a newer app comes back untouched with a warning', () => {
    const future: Profile = {
      schemaVersion: SCHEMA_VERSION + 1,
      seeded: false,
      enabledGameIds: ['volcano'],
      stars: { volcano: 2 },
      wordExposures: [],
    };

    const result = migrateProfile(future);

    expect(result.warning).toBe('newer-schema');
    expect(result.state).toBe(future); // untouched reference: nothing downgraded or deleted
    expect(result.state.schemaVersion).toBe(SCHEMA_VERSION + 1);
    expect(result.state.stars).toEqual({ volcano: 2 });
    expect(result.state.seeded).toBe(false);
    expect(result.state.enabledGameIds).toEqual(['volcano']);
  });

  it('newer settings come back untouched with a warning', () => {
    const future: Settings = { ...v0Settings, schemaVersion: SCHEMA_VERSION + 1 };

    const result = migrateSettings(future);

    expect(result.warning).toBe('newer-schema');
    expect(result.state).toBe(future);
    expect(result.state.schemaVersion).toBe(SCHEMA_VERSION + 1);
  });
});

describe('migration chain gaps', () => {
  it('a missing ordered step reports migration-missing instead of a silent pass', () => {
    const result = runMigrations<Settings>([], v0Settings);

    expect(result.warning).toBe('migration-missing');
    // No step ran, so the state keeps its stored version and is never
    // reported as migrated.
    expect(result.state).toBe(v0Settings);
    expect(result.state.schemaVersion).toBe(0);
  });
});