import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { SFX_NAMES, SFX_RECIPE_LIST } from './sfx';

/**
 * Invariants that keep every sound original and local (CK-26, CK-55): the
 * audio modules use synthesis only, and the provenance manifest is the single
 * registry of recipes, each resolving to the module that defines it.
 */

const repoRoot = process.cwd();
const readAudioSource = (file: string): string =>
  readFileSync(join(repoRoot, 'src/platform/audio', file), 'utf8');

const AUDIO_SOURCES = ['AudioManager.ts', 'AudioProvider.tsx', 'sfx.ts', 'synth.ts', 'HubMusicLoop.ts'];

/** The platform SFX module owns the shared effect recipes. */
const SFX_SOURCE_FILE = 'src/platform/audio/sfx.ts';

/** Every module allowed to own a recipe; a new owner must be listed here. */
const RECIPE_SOURCE_FILES = [SFX_SOURCE_FILE, 'src/games/teach-cog/scenes/feedbackTone.ts'];

/** The manifest fields this test reads; the full schema is checked by the provenance suite. */
type AudioRecipeEntry = {
  id: string;
  sourceFile: string;
  description: string;
  license: string;
  date: string;
};

const manifest = JSON.parse(readFileSync(join(repoRoot, 'assets-src/provenance.json'), 'utf8')) as {
  audioRecipes: AudioRecipeEntry[];
};

describe('audio module boundaries', () => {
  it('uses synthesis only: no fetch, media element, socket, or remote URL', () => {
    for (const file of AUDIO_SOURCES) {
      const source = readAudioSource(file);
      expect(source, file).not.toMatch(/\bfetch\s*\(/);
      expect(source, file).not.toMatch(/new\s+Audio\s*\(/);
      expect(source, file).not.toMatch(/XMLHttpRequest|WebSocket|sendBeacon/);
      expect(source, file).not.toMatch(/https?:\/\//);
    }
  });
});

describe('audio provenance', () => {
  it('registers every synthesized recipe exactly once in the manifest', () => {
    const recipeIds = SFX_RECIPE_LIST.map((recipe) => recipe.id);
    const registeredIds = manifest.audioRecipes.map((recipe) => recipe.id);
    const registeredSfxIds = manifest.audioRecipes
      .filter((recipe) => recipe.sourceFile === SFX_SOURCE_FILE)
      .map((recipe) => recipe.id);

    expect(recipeIds.toSorted()).toEqual([...SFX_NAMES].toSorted());
    expect(registeredSfxIds.toSorted()).toEqual(recipeIds.toSorted());
    expect(new Set(registeredIds).size).toBe(registeredIds.length);
  });

  it('resolves every listed recipe to its source module and license', () => {
    for (const recipe of manifest.audioRecipes) {
      expect(RECIPE_SOURCE_FILES, recipe.id).toContain(recipe.sourceFile);
      expect(existsSync(join(repoRoot, recipe.sourceFile))).toBe(true);
      expect(recipe.license).toBe('LicenseRef-Synthesized');
      expect(recipe.description.length).toBeGreaterThan(0);
      expect(recipe.date.length).toBeGreaterThan(0);
    }
  });
});