import type { Profile, Settings } from '../contract/index';

/**
 * The platform storage schema version (BR-19). Single source of truth: the
 * build stamp, defaults, migrations, and the backup format all stamp or read
 * this value. Bump it only together with a new entry in `migrations.ts`.
 */
export const SCHEMA_VERSION = 1;

/**
 * The settings a fresh device boots with: English display above Vietnamese
 * mother text (BR-10), half music and slightly louder effects, and no PIN —
 * the parent sets one on first entry to the parent area.
 */
export const createDefaultSettings = (): Settings => ({
  schemaVersion: SCHEMA_VERSION,
  displayLanguage: 'en',
  motherLanguage: 'vi',
  musicVolume: 0.5,
  effectsVolume: 0.7,
});

/**
 * The profile a fresh device boots with.
 *
 * `seeded: false` means "no profile has ever been stored" (Key Decision #7):
 * boot responds by enabling every discovered game exactly once and persisting
 * `seeded: true`. Seeding is a separate action performed by the boot flow, not
 * by these defaults, so empty storage always starts unseeded while any stored
 * profile — even an all-games-disabled one — keeps `seeded: true`.
 */
export const createDefaultProfile = (): Profile => ({
  schemaVersion: SCHEMA_VERSION,
  seeded: false,
  enabledGameIds: [],
  stars: {},
  wordExposures: [],
});