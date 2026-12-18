/**
 * The fourth extension against its real folder (BR-RESCUE-01, CK-1).
 *
 * The registry pairs a folder's eager manifest with the lazy module that
 * shares its folder name; discovery, not a shell edit, is what puts the fourth
 * station in the catalogue. This suite feeds the real manifest and the real
 * lazy module through that path, so a renamed folder, a missing default
 * export, or a drifted word list fails here instead of being quarantined at
 * boot.
 */

import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it, vi } from 'vitest';

import { getWord } from '../../platform/content/lexicon';
import { discoverGames } from '../../platform/registry/discovery';
import { parseManifest } from '../../platform/registry/manifestSchema';
import { RESCUE_WORD_IDS } from './content/words';
import volcanoRescueGame from './index';
import manifest from './manifest';

// The real loader imports Phaser, whose module evaluation probes a 2D canvas
// that jsdom cannot provide. The scene modules build only one Phaser value at
// import time (the `Phaser.Scene` base class), so a minimal stand-in lets this
// suite load the real game module; nothing here instantiates a game or a scene.
vi.mock('phaser', () => ({
  default: {
    Scene: vi.fn(),
  },
}));

/**
 * The physical folder this test lives in. Deriving it from the file URL keeps
 * the "manifest ID equals folder name" check honest: renaming the folder
 * without renaming the ID (or the reverse) fails the assertion.
 */
const GAME_FOLDER = basename(dirname(fileURLToPath(import.meta.url)));
const MANIFEST_PATH = `../../games/${GAME_FOLDER}/manifest.ts`;
const MODULE_PATH = `../../games/${GAME_FOLDER}/index.ts`;

describe('volcano-rescue discovery in its real folder', () => {
  it('declares its folder name as the game ID', () => {
    expect(GAME_FOLDER).toBe('volcano-rescue');
    expect(manifest.id).toBe(GAME_FOLDER);
  });

  it('passes the registry manifest schema without fixture stubs', () => {
    expect(parseManifest(manifest)).toEqual({ ok: true, manifest });
  });

  it('resolves every target word through the shared lexicon', () => {
    expect(manifest.targetWordIds).toEqual([...RESCUE_WORD_IDS]);
    for (const wordId of manifest.targetWordIds) {
      expect(getWord(wordId), wordId).toBeDefined();
    }
  });

  it('default-exports the lazy mount/unmount module the registry loads', () => {
    expect(typeof volcanoRescueGame.mount).toBe('function');
    expect(typeof volcanoRescueGame.unmount).toBe('function');
  });

  it('is accepted by discovery with its real loader and no quarantine', () => {
    const result = discoverGames({
      manifests: { [MANIFEST_PATH]: manifest },
      loaders: { [MODULE_PATH]: () => Promise.resolve(volcanoRescueGame) },
    });

    expect(result.quarantined).toEqual([]);
    expect(result.games).toHaveLength(1);
    expect(result.games[0]).toMatchObject({ folder: GAME_FOLDER, manifest });
  });
});