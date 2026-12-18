/**
 * The one version-guarded story-save store every story game composes.
 *
 * Both story games persist a single versioned record under a game-scoped
 * `story` key and share the same load/commit discipline: a stored version
 * newer than the running build is never overwritten, a corrupt value reads as
 * fresh, and a failed read or write is logged in development while play
 * continues (`log-before-swallowing`). The game-specific halves — the schema,
 * its structural parser, and the record builder — stay in each game; this
 * module owns only the version-guarded orchestration around them,
 * parameterized over the caller's tag, key, version, and parse so the contract
 * carries no game content (reuse-existing-helpers).
 */

import { createDevLogger } from './devLogger';
import { isPlainRecord } from './saveGuard';
import type { StorageApi } from './types';

/** Any persisted record the store guards: at minimum a schema version. */
export type VersionedSave = { v: number };

/** What loading the stored record found. */
export type StorySaveLoad<Save> =
  | { status: 'fresh' }
  | { status: 'resume'; save: Save }
  | { status: 'corrupt' }
  | { status: 'read-only'; storedVersion: number };

/** What one awaited write did; a failure never throws to the caller. */
export type StoryCommitOutcome = 'saved' | 'failed' | 'read-only';

/** The knobs one game writes to build its store; every piece is injected. */
export type StorySaveStoreOptions<Save extends VersionedSave> = {
  /** Names the caller in every development log. */
  tag: string;
  /** The relative key inside the game's scoped storage. */
  key: string;
  /** The schema version this build writes. */
  version: number;
  /**
   * The game's structural guard: any stored value into a detached save, or
   * `undefined` when the value is corrupt. The game's parser owns the clone
   * (`immutable-snapshots`); the store never hands out a live stored value.
   */
  parse: (value: unknown) => Save | undefined;
};

/** The load/commit surface a game re-exports from its own save module. */
export type StorySaveStore<Save extends VersionedSave> = {
  /** Reads one raw stored value: resume, fresh, corrupt, or newer read-only. */
  read: (value: unknown) => StorySaveLoad<Save>;
  /** Loads through the game-scoped storage; a failed read starts fresh. */
  load: (storage: StorageApi) => Promise<StorySaveLoad<Save>>;
  /** Writes one save after its committed action, awaiting the write. */
  commit: (storage: StorageApi, save: Save) => Promise<StoryCommitOutcome>;
};

/** The stored schema version when the raw value carries a finite number. */
const storedVersionOf = (value: unknown): number | undefined => {
  if (!isPlainRecord(value)) return undefined;
  return typeof value.v === 'number' && Number.isFinite(value.v) ? value.v : undefined;
};

/**
 * Builds one game's version-guarded story-save store from its injected knobs.
 *
 * A stored version newer than `version` is never overwritten: the value stays
 * intact and the reads and writes degrade with a development log naming
 * `tag`. A failed read or write also logs in development and resolves, so
 * play never stops on storage.
 */
export const createStorySaveStore = <Save extends VersionedSave>(
  options: StorySaveStoreOptions<Save>,
): StorySaveStore<Save> => {
  const { tag, key, version, parse } = options;
  const logDev = createDevLogger(tag);

  const read = (value: unknown): StorySaveLoad<Save> => {
    if (value === undefined) {
      return { status: 'fresh' };
    }
    const storedVersion = storedVersionOf(value);
    if (storedVersion !== undefined && storedVersion > version) {
      logDev(`story save v${storedVersion} is newer than v${version}; continuing without saving.`);
      return { status: 'read-only', storedVersion };
    }
    const save = parse(value);
    if (save === undefined) {
      logDev('story save is unreadable; starting fresh.');
      return { status: 'corrupt' };
    }
    return { status: 'resume', save };
  };

  const load = async (storage: StorageApi): Promise<StorySaveLoad<Save>> => {
    try {
      return read(await storage.get<unknown>(key));
    } catch (error) {
      logDev('story save could not be read; starting fresh.', error);
      return { status: 'fresh' };
    }
  };

  const hasNewerStoredSave = async (
    storage: StorageApi,
    writingVersion: number,
  ): Promise<boolean> => {
    let storedVersion: number | undefined;
    try {
      storedVersion = storedVersionOf(await storage.get<unknown>(key));
    } catch (error) {
      // A failed pre-write check must not block a save attempt; the write's own
      // failure path logs if storage is truly unavailable.
      logDev('could not check the stored story save before writing.', error);
      return false;
    }
    if (storedVersion === undefined || storedVersion <= writingVersion) {
      return false;
    }
    logDev(`story save v${storedVersion} is newer than v${writingVersion}; not overwriting.`);
    return true;
  };

  const commit = async (storage: StorageApi, save: Save): Promise<StoryCommitOutcome> => {
    if (await hasNewerStoredSave(storage, save.v)) {
      return 'read-only';
    }
    try {
      await storage.set(key, save);
      return 'saved';
    } catch (error) {
      logDev('save failed, continuing.', error);
      return 'failed';
    }
  };

  return { read, load, commit };
};