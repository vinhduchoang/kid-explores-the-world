import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { getWord } from '../../platform/content/lexicon';
import { parseManifest } from '../../platform/registry/manifestSchema';
import { importSpecifiers, stripSourceComments } from '../../test/typescriptSource';
import { RESCUE_WORD_IDS } from './content/words';
import manifest from './manifest';
import { SAVE_VERSION } from './storySaveSchema';

/**
 * The manifest's pinned catalogue contract (BR-RESCUE-01, BR-RESCUE-09).
 *
 * The manifest is eager-loaded by the registry, so it must stay pure data:
 * contract types, the canonical word-ID list, the save schema's version
 * constant, and nothing that can run an effect or throw while the module is
 * evaluated. The version is the save schema's own `SAVE_VERSION`, pinning the
 * structural `v === manifest.version` coupling (CK-11).
 */

const manifestPath = join(process.cwd(), 'src', 'games', 'volcano-rescue', 'manifest.ts');
const manifestSource = stripSourceComments(readFileSync(manifestPath, 'utf8'));

describe('volcano-rescue manifest fields', () => {
  it('declares the pinned identity, host, and catalogue fields', () => {
    expect(manifest.id).toBe('volcano-rescue');
    expect(manifest.hostPup).toBe('pip');
    expect(manifest.icon).toBe('/assets/games/volcano-rescue/icon.svg');
    expect(manifest.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
    expect(manifest.title.display.trim()).not.toBe('');
    expect(manifest.title.mother.trim()).not.toBe('');
    expect(manifest.blurb.display.trim()).not.toBe('');
    expect(manifest.blurb.mother.trim()).not.toBe('');
  });

  it('pins the manifest version to the save schema version', () => {
    expect(SAVE_VERSION).toBe(1);
    expect(manifest.version).toBe(SAVE_VERSION);
  });

  it('omits station art so the hub draws the icon', () => {
    expect(manifest.stationArt).toBeUndefined();
  });

  it('carries exactly the six canonical word IDs without duplicates', () => {
    expect(manifest.targetWordIds).toEqual([...RESCUE_WORD_IDS]);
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

describe('volcano-rescue manifest purity', () => {
  it('imports only the contract types, the word list, and the save version', () => {
    expect(importSpecifiers(manifestSource)).toEqual([
      '../../platform/contract',
      './content/words',
      './storySaveSchema',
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