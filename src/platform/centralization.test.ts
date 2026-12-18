// @vitest-environment node

import { describe, expect, it } from 'vitest';

import {
  findAssetProvenanceTests,
  findBilingualRendererOwners,
  findDefinitionOwners,
  findDocumentationStructureCheckers,
  findWordRecordOwners,
  shippedSourceFiles,
} from '../test/centralizationChecks';
import { listRepoFiles, readRepoFile, readRepoFiles } from '../test/repoFile';
import { findDuplicateWordIds, WORD_ENTRIES } from './content/lexicon';

/**
 * Centralization audit (CK-35, CK-55; BR-10, BR-13, BR-24).
 *
 * Each shared concern has exactly one definition owner: the extension registry,
 * the lexicon, the bilingual renderer, the backup format and validator, the
 * asset-provenance test, and the documentation-structure checker. Duplicated
 * word records or a second renderer would drift; a synthetic second owner
 * proves the scan reports it.
 */

const sourceFiles = shippedSourceFiles(readRepoFiles(listRepoFiles('src')));
const allSourcePaths = listRepoFiles('src');
/** Every non-test source, including the audit helpers under `src/test/`. */
const auditedSourcePaths = allSourcePaths.filter(
  (path) => !/\.test\./.test(path) && !path.includes('/__fixtures__/'),
);
const auditedSourceFiles = readRepoFiles(auditedSourcePaths);

/** The single owner of one definition, asserted by exact path. */
const owners = (pattern: RegExp): string[] => findDefinitionOwners(sourceFiles, pattern);

describe('one owner per shared concern', () => {
  it('has exactly one extension registry', () => {
    expect(owners(/export const createRegistry\b/)).toEqual(['src/platform/registry/registry.ts']);
  });

  it('has exactly one lexicon index and no second word-record table', () => {
    expect(owners(/export const WORD_ENTRIES\b/)).toEqual([
      'src/platform/content/lexicon/index.ts',
    ]);
    expect(findWordRecordOwners(sourceFiles)).toEqual([
      'src/platform/content/lexicon/ai.ts',
      'src/platform/content/lexicon/light.ts',
      'src/platform/content/lexicon/rescue.ts',
      'src/platform/content/lexicon/science.ts',
    ]);
  });

  it('has exactly one bilingual renderer', () => {
    expect(owners(/export const BilingualText\b/)).toEqual([
      'src/platform/content/BilingualText.tsx',
    ]);
    expect(findBilingualRendererOwners(sourceFiles)).toEqual([
      'src/platform/content/BilingualText.tsx',
    ]);
  });

  it('has one backup format and one backup validator', () => {
    expect(owners(/export const BACKUP_FORMAT\b/)).toEqual(['src/platform/storage/backup.ts']);
    expect(owners(/export const validateBackup\b/)).toEqual([
      'src/platform/storage/backupValidation.ts',
    ]);
  });

  it('has one asset-provenance test and one documentation-structure checker', () => {
    expect(findAssetProvenanceTests(allSourcePaths)).toEqual([
      'src/platform/content/assetProvenance.test.ts',
    ]);
    expect(findDocumentationStructureCheckers(auditedSourceFiles)).toEqual([
      'src/test/documentationStructureChecks.ts',
    ]);
  });
});

describe('games reuse the shared word bank', () => {
  it('declares target IDs through the manifest and no word records of its own', () => {
    for (const path of [
      'src/games/volcano/manifest.ts',
      'src/games/teach-cog/manifest.ts',
      'src/games/shadow-puppet/manifest.ts',
      'src/games/volcano-rescue/manifest.ts',
    ]) {
      expect(readRepoFile(path)).toContain('targetWordIds');
    }
    expect(findWordRecordOwners(sourceFiles).filter((path) => path.startsWith('src/games/'))).toEqual(
      [],
    );
  });

  it('defines every word exactly once in the shared lexicon', () => {
    expect(findDuplicateWordIds(WORD_ENTRIES)).toEqual([]);
    expect(new Set(WORD_ENTRIES.map((entry) => entry.id)).size).toBe(WORD_ENTRIES.length);
  });
});

describe('detectors reject a second copy', () => {
  it('reports both definition owners', () => {
    const duplicates = [
      { path: 'src/a.ts', text: 'export const createRegistry = 1;' },
      { path: 'src/b.ts', text: 'export const createRegistry = 2;' },
    ];
    const syntheticProvenanceTests = [
      'src/platform/content/assetProvenance.test.ts',
      'src/platform/content/fixtures/assetProvenance.test.ts',
    ];

    expect(findDefinitionOwners(duplicates, /export const createRegistry\b/)).toEqual([
      'src/a.ts',
      'src/b.ts',
    ]);
    expect(findAssetProvenanceTests(syntheticProvenanceTests)).toHaveLength(2);
    expect(findDocumentationStructureCheckers(duplicates)).toHaveLength(0);
    expect(
      findDocumentationStructureCheckers([
        { path: 'src/test/documentationStructureChecks.ts', text: 'export const checkDocumentationStructure = () => [];' },
        { path: 'src/test/secondChecker.ts', text: 'export const checkDocumentationStructure = () => [];' },
      ]),
    ).toHaveLength(2);
    expect(
      findBilingualRendererOwners([
        { path: 'src/BilingualText.tsx', text: '<span className="bilingual__display" />' },
        { path: 'src/WordCard.tsx', text: '<span className="bilingual__mother" />' },
      ]),
    ).toEqual(['src/BilingualText.tsx', 'src/WordCard.tsx']);
  });
});