import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { getWord } from '../../platform/content/lexicon';
import { parseManifest } from '../../platform/registry/manifestSchema';
import { importSpecifiers, stripSourceComments } from '../../test/typescriptSource';
import { SHADOW_WORD_IDS } from './content/words';
import manifest from './manifest';

/**
 * The manifest's pinned catalogue contract (HR-3, HR-4).
 *
 * The manifest is eager-loaded by the registry, so it must stay pure data:
 * one contract type import, the canonical word-ID list from the game's own
 * content module, and nothing that can run an effect or throw while the
 * module is evaluated. The static section reads the source itself, because a
 * behavioural test cannot observe an import that only matters at boot.
 */

const manifestPath = join(process.cwd(), 'src', 'games', 'shadow-puppet', 'manifest.ts');
const manifestSource = stripSourceComments(readFileSync(manifestPath, 'utf8'));

describe('shadow-puppet manifest fields', () => {
  it('declares the pinned identity, host, and catalogue fields', () => {
    expect(manifest.id).toBe('shadow-puppet');
    expect(manifest.version).toBe(1);
    expect(manifest.hostPup).toBe('cog');
    expect(manifest.icon).toBe('/assets/games/shadow-puppet/icon.svg');
    expect(manifest.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
    expect(manifest.title.display.trim()).not.toBe('');
    expect(manifest.title.mother.trim()).not.toBe('');
    expect(manifest.blurb.display.trim()).not.toBe('');
    expect(manifest.blurb.mother.trim()).not.toBe('');
  });

  it('omits station art so the hub draws the icon', () => {
    expect(manifest.stationArt).toBeUndefined();
  });

  it('carries exactly the six canonical word IDs without duplicates', () => {
    expect(manifest.targetWordIds).toEqual([...SHADOW_WORD_IDS]);
    expect(new Set(manifest.targetWordIds).size).toBe(6);
  });

  it('resolves every target word in the shared lexicon', () => {
    for (const wordId of manifest.targetWordIds) {
      expect(getWord(wordId), wordId).toBeDefined();
    }
  });

  it('passes the registry strict manifest validation', () => {
    expect(parseManifest(manifest)).toEqual({ ok: true, manifest });
  });
});

describe('shadow-puppet manifest purity', () => {
  it('imports only the contract type and the canonical word list', () => {
    expect(importSpecifiers(manifestSource)).toEqual([
      '../../platform/contract',
      './content/words',
    ]);
  });

  it('reaches no Phaser, DOM, browser API, or module-evaluation call', () => {
    expect(manifestSource).not.toMatch(/\bphaser\b/i);
    expect(manifestSource).not.toMatch(/\b(?:document|window|localStorage|import\.meta)\b/);
    // A module-level call is the only way this file could run an effect or
    // throw during eager evaluation; the data literal above contains none.
    expect(manifestSource).not.toMatch(/\w\s*\(/);
  });
});