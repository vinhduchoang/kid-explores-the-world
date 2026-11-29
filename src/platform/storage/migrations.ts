import type { Profile, Settings, WordExposure } from '../contract/index';
import { SCHEMA_VERSION } from './defaults';

/**
 * Ordered, pure schema migrations (BR-19, AD-7).
 *
 * Schema history (the v0 shape is fabricated — no build ever shipped it — and
 * exists so the upgrade path is exercised before real user data depends on
 * it):
 *
 * - v0 settings: the current fields minus nothing; the version stamp simply
 *   did not exist as a first-class concept.
 * - v0 profile: the current fields minus the `seeded` first-boot marker,
 *   because "a stored profile always has `seeded: true`" was not yet a rule.
 *
 * Rules that keep the child's data safe:
 *
 * - Each step only *adds* or reinterprets data; it never deletes or rewrites
 *   existing fields, so stars, enabled-game choices, and word history survive.
 * - The new `schemaVersion` is the last property written in each step.
 * - Migrations are pure functions: no backend, no store access, fully
 *   deterministic, and safe to reuse for backup restores (`backup.ts`).
 * - A stored version newer than the app is returned untouched with a warning;
 *   the app never downgrades or deletes data it does not understand (BR-22).
 * - A gap in the ordered chain (a version with no step) is reported as
 *   `'migration-missing'`, never silently skipped: an unmigrated state must
 *   not be mistaken for a migrated one.
 */

/**
 * A fabricated pre-v1 profile: every current field except the `seeded` marker.
 * Only absent storage carries `seeded: false`; this shape's mere existence
 * means boot already happened.
 */
export type V0Profile = {
  schemaVersion: 0;
  enabledGameIds: string[];
  stars: Record<string, number>;
  wordExposures: WordExposure[];
};

/** Every historical profile shape the app can read; v2 adds more union members. */
export type StoredProfile = Profile | V0Profile;

/** Every way a migration run can end other than a clean upgrade. */
export type MigrationWarning = 'newer-schema' | 'migration-missing';

export type MigrationResult<T> = {
  state: T;
  /**
   * `'newer-schema'`: the stored version is newer than the app; the state is
   * untouched. `'migration-missing'`: the ordered chain has a gap, so the
   * state is only partially migrated and must not be persisted. `null` when
   * the state reached the current schema.
   */
  warning: MigrationWarning | null;
};

/** A single ordered step: index N upgrades a state at version N to version N+1. */
type Migration<S extends { schemaVersion: number }> = (state: S, fromVersion: number) => S;

/** v0 → v1: every setting already exists; only the version advances. */
const migrateSettingsFromV0: Migration<Settings> = (state, fromVersion) => {
  // Strip the old stamp, copy the data untouched, then stamp the new version
  // last — the final write on a migrated record is always its version.
  const { schemaVersion: _storedVersion, ...rest } = state;
  return { ...rest, schemaVersion: fromVersion + 1 };
};

/**
 * v0 → v1: a stored profile record means boot already happened, so `seeded`
 * becomes `true` — including a profile whose enabled list is empty, because an
 * all-disabled choice by a parent is real and must never be reseeded.
 */
const migrateProfileFromV0: Migration<StoredProfile> = (state, fromVersion) => {
  const { schemaVersion: _storedVersion, ...rest } = state;
  return { ...rest, seeded: true, schemaVersion: fromVersion + 1 };
};

const SETTINGS_MIGRATIONS: readonly Migration<Settings>[] = [migrateSettingsFromV0];
const PROFILE_MIGRATIONS: readonly Migration<StoredProfile>[] = [migrateProfileFromV0];

/**
 * Applies every step from the stored version up to the current one.
 *
 * Already-current states take no step, so the same reference (and data) comes
 * back: migration is idempotent. A state newer than the app is returned
 * exactly as stored, with `warning: 'newer-schema'`, so no data written by a
 * newer app is ever downgraded or destroyed. A missing step stops the walk
 * with `warning: 'migration-missing'` and the partially migrated state, which
 * callers must not persist. Exported so the gap path is testable with a chain
 * that omits a step; production chains come only from the arrays below.
 */
export const runMigrations = <S extends { schemaVersion: number }>(
  migrations: readonly Migration<S>[],
  state: S,
): MigrationResult<S> => {
  if (state.schemaVersion > SCHEMA_VERSION) {
    return { state, warning: 'newer-schema' };
  }
  let current = state;
  for (let version = state.schemaVersion; version < SCHEMA_VERSION; version++) {
    const step = migrations[version];
    if (!step) {
      return { state: current, warning: 'migration-missing' };
    }
    current = step(current, version);
  }
  return { state: current, warning: null };
};

/** Upgrades stored settings to the current schema, preserving every value. */
export const migrateSettings = (state: Settings): MigrationResult<Settings> =>
  runMigrations(SETTINGS_MIGRATIONS, state);

/**
 * Upgrades a stored profile to the current schema, preserving stars, enabled
 * choices, and word history.
 */
export const migrateProfile = (state: StoredProfile): MigrationResult<Profile> => {
  const result = runMigrations(PROFILE_MIGRATIONS, state);
  // A complete chain ends at the current Profile shape. With `newer-schema`
  // or `migration-missing`, the state is not a full Profile, so callers must
  // inspect `warning` and never persist the returned state.
  return { state: result.state as Profile, warning: result.warning };
};