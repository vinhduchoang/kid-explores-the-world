import { describe, expect, it } from 'vitest';

import {
  AUDIO_ENTRY_POINT,
  AUDIO_FILE,
  COMMIT_IMPORT,
  EMPTY_CATCH,
  NETWORK_CALL,
  REMOTE_URL,
} from './__fixtures__/auditPatterns';
import { listRepoFiles, readRepoFile } from '../../test/repoFile';
import { stripSourceComments } from '../../test/typescriptSource';

/**
 * Static policy audit for Volcano Rescue (CK-14, CK-19, CK-27, CK-10).
 *
 * The offline and no-audio conformance, the catch discipline, the one audio
 * owner, and the one save-commit owner are pinned here as a source walk. The
 * play-surface rules (text, random, timers, update discipline) live in
 * `sceneAudit.test.ts`.
 */

const GAME_ROOT = 'src/games/volcano-rescue';
const SCENE_ROOT = `${GAME_ROOT}/scenes`;
const ASSET_ROOT = 'public/assets/games/volcano-rescue';

/** Every non-test, non-fixture TypeScript source of the game, in path order. */
const gameSourcePaths = (): string[] =>
  listRepoFiles(GAME_ROOT).filter(
    (path) => path.endsWith('.ts') && !path.includes('.test.') && !path.includes('/__fixtures__/'),
  );

/** Comment-stripped source, so audit terms in documentation never match. */
const code = (path: string): string => stripSourceComments(readRepoFile(path));

describe('rescue offline and no-audio audit (CK-19)', () => {
  it('keeps the one audio owner in zoneMusic.ts and nowhere else', () => {
    const owners = gameSourcePaths().filter((path) => AUDIO_ENTRY_POINT.test(readRepoFile(path)));

    expect(owners).toEqual([`${SCENE_ROOT}/zoneMusic.ts`]);
    // Every swallowed audio failure still logs in DEV, now through the shared
    // contract logger the module composes (CK-24).
    expect(code(`${SCENE_ROOT}/zoneMusic.ts`)).toMatch(/createDevLogger|logDev/);
  });

  it('ships no audio file under the game asset folder', () => {
    const audioFiles = listRepoFiles(ASSET_ROOT).filter((path) => AUDIO_FILE.test(path));

    expect(audioFiles).toEqual([]);
  });

  it('makes no runtime network call (CK-19)', () => {
    for (const path of gameSourcePaths()) {
      expect(code(path), path).not.toMatch(NETWORK_CALL);
    }
  });

  it('carries no remote URL in runtime data (CK-14)', () => {
    for (const path of gameSourcePaths()) {
      expect(code(path), path).not.toMatch(REMOTE_URL);
    }
  });
});

describe('rescue catch discipline (CK-27)', () => {
  it('logs in DEV whenever a file swallows an error, and never swallows empty', () => {
    for (const path of gameSourcePaths()) {
      const source = readRepoFile(path);
      expect(source, path).not.toMatch(EMPTY_CATCH);
      if (/\bcatch\b/.test(source)) {
        // A catch must log in DEV (directly or through the shared logDev),
        // route the failure to the host, or rethrow; an idiomatic swallow
        // that does none of these is exactly what CK-27 forbids.
        expect(source, path).toMatch(/import\.meta\.env\.DEV|routeToHost\b|\bthrow\b|\blogDev\b/);
      }
    }
  });
});

describe('save writes flow through one port (CK-10)', () => {
  it('keeps storyPorts.ts the only importer of the save commit', () => {
    const importers = gameSourcePaths().filter((path) => COMMIT_IMPORT.test(code(path)));

    expect(importers).toEqual([`${SCENE_ROOT}/storyPorts.ts`]);
  });
});