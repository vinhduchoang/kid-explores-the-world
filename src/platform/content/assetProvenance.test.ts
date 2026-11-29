import { describe, expect, it } from 'vitest';

import {
  findAudioFileIssues,
  findAudioRecipeIssues,
  findChecksumIssues,
  findFranchiseTermMatches,
  findIconRenditionIssues,
  findRemoteReferenceIssues,
  findSetEqualityIssues,
  findSourceIssues,
  listShippedAssets,
  parseFranchiseTerms,
  readPngDimensions,
} from '../../test/assetProvenanceChecks';
import { findWordImageIssues, readFranchiseScanDocuments } from '../../test/assetContentChecks';
import {
  cc0FillerEntry,
  commissionEntry,
  manifestWith,
  validFileEntry,
} from '../../test/assetProvenanceFixtures';
import {
  findCharacterFileIssues,
  findConceptReferenceIssues,
  findOriginIssues,
  findPackIssues,
  findSignOffIssues,
} from '../../test/assetProvenancePolicy';
import { provenanceManifestSchema } from '../../test/assetProvenanceSchema';
import { readRepoFile } from '../../test/repoFile';
import { WORD_ENTRIES } from './lexicon';

import type { ProvenanceFileEntry } from '../../test/assetProvenanceSchema';
import type { ShippedAsset } from '../../test/assetProvenanceChecks';

// `npm test` and `npx vitest` both run from the package root.
const repoRoot = process.cwd();

const provenanceText = readRepoFile('assets-src/provenance.json');
const manifest = provenanceManifestSchema.parse(JSON.parse(provenanceText));
const shipped = listShippedAssets(repoRoot);
const shippedPaths = shipped.map((asset) => asset.path);
const shippedByPath = new Map(shipped.map((asset) => [asset.path, asset]));
const listedPaths = manifest.files.map((entry) => entry.path);
const franchiseTerms = parseFranchiseTerms(readRepoFile('assets-src/franchise-terms.txt'));
const svgDocuments = shipped.filter((asset) => asset.path.endsWith('.svg')).map((asset) => ({ label: asset.path, text: asset.bytes.toString('utf8') }));

describe('provenance manifest schema', () => {
  it('accepts the committed manifest with no unknown field', () => {
    expect(provenanceManifestSchema.safeParse(JSON.parse(provenanceText)).success).toBe(true);
  });

  it.each([
    ['an unknown field', { ...validFileEntry, surprise: true }],
    ['an unknown license', { ...validFileEntry, license: 'MIT' }],
    ['an AI origin', { ...validFileEntry, origin: 'ai-generated' }],
    ['a character kind', { ...validFileEntry, kind: 'character' }],
    ['a malformed checksum', { ...validFileEntry, sha256: 'abc' }],
    ['an impossible date', { ...validFileEntry, date: '2026-02-30' }],
  ])('rejects %s', (_label, entry) => {
    expect(provenanceManifestSchema.safeParse(manifestWith([entry])).success).toBe(false);
  });

  it('rejects an entry missing a required field', () => {
    const { reviewedBy, ...withoutReviewer } = validFileEntry;
    void reviewedBy;
    expect(provenanceManifestSchema.safeParse(manifestWith([withoutReviewer])).success).toBe(false);
  });

  it('enforces the synthesized license for audio recipes', () => {
    const recipe = {
      id: 'hub-loop',
      sourceFile: 'src/platform/audio/sfx.ts',
      description: 'Hub loop',
      license: 'CC0-1.0',
      date: '2026-11-28',
    };
    expect(provenanceManifestSchema.safeParse({ ...manifestWith([validFileEntry]), audioRecipes: [recipe] }).success).toBe(false);
  });

  it('requires a current owner sign-off with a semver release version', () => {
    expect(findSignOffIssues(manifest.signOff)).toEqual([]);
    expect(manifest.signOff?.releaseVersion).toMatch(/^\d+\.\d+\.\d+$/);
    expect(findSignOffIssues(undefined)).not.toEqual([]);
    expect(findSignOffIssues({ ...manifest.signOff, releaseVersion: 'v1' })).not.toEqual([]);
  });
});

describe('provenance set equality and integrity', () => {
  it('lists every shipped file exactly once and nothing else', () => {
    expect(findSetEqualityIssues(listedPaths, shipped)).toEqual([]);
  });

  it('detects an unlisted shipped file, a listed ghost, and an empty file', () => {
    const extra: ShippedAsset = { path: 'public/assets/words/extra.svg', bytes: Buffer.from('<svg/>') };
    expect(findSetEqualityIssues(listedPaths, [...shipped, extra])).toContain(`shipped but not listed: ${extra.path}`);
    expect(findSetEqualityIssues([...listedPaths, extra.path], shipped)).toContain(`listed but not shipped: ${extra.path}`);
    expect(findSetEqualityIssues([extra.path], [{ ...extra, bytes: Buffer.alloc(0) }])).toContain(`empty shipped file: ${extra.path}`);
  });

  it('matches every lexicon word ID to one listed, shipped /assets/words/<id>.svg', () => {
    expect(findWordImageIssues(WORD_ENTRIES, shippedPaths, listedPaths)).toEqual([]);
    expect(WORD_ENTRIES).toHaveLength(12);
    expect(new Set(WORD_ENTRIES.map((word) => word.id)).size).toBe(12);

    const ghost = [{ id: 'ghost', image: '/assets/words/ghost.svg' }];
    expect(findWordImageIssues(ghost, shippedPaths, listedPaths)).not.toEqual([]);
    expect(findWordImageIssues([{ ...WORD_ENTRIES[0], image: '/assets/words/wrong.svg' }], shippedPaths, listedPaths)).not.toEqual([]);
  });

  it('matches every recorded SHA-256 and detects a mutated file', () => {
    expect(findChecksumIssues(manifest.files, shippedByPath)).toEqual([]);
    const mutated: ProvenanceFileEntry = { ...validFileEntry, path: 'public/icons/icon-192.png', sha256: '0'.repeat(64) };
    expect(findChecksumIssues([mutated], shippedByPath)).not.toEqual([]);
  });

  it('retains every source and keeps non-shipped sources outside public/', () => {
    expect(findSourceIssues(manifest.files, repoRoot)).toEqual([]);
    const missing = findSourceIssues([{ ...validFileEntry, sourceFile: 'assets-src/icons/gone.svg' }], repoRoot);
    const deployed = findSourceIssues([{ ...validFileEntry, sourceFile: 'public/assets/hub/cog.svg' }], repoRoot);
    expect(missing).not.toEqual([]);
    expect(deployed).not.toEqual([]);
  });

  it('enforces the per-origin license and evidence fields', () => {
    expect(findOriginIssues(manifest.files)).toEqual([]);
    expect(findOriginIssues([cc0FillerEntry, commissionEntry])).toEqual([]);
    expect(findOriginIssues([{ ...cc0FillerEntry, sourceUrl: undefined }])).not.toEqual([]);
    expect(findOriginIssues([{ ...commissionEntry, receiptRef: undefined }])).not.toEqual([]);
    expect(findOriginIssues([{ ...validFileEntry, license: 'CC0-1.0' }])).not.toEqual([]);
  });

  it('allows CC0 only for generic filler, never a character', () => {
    expect(findPackIssues([cc0FillerEntry])).toEqual([]);
    expect(findPackIssues([{ ...cc0FillerEntry, path: 'public/assets/hub/cog-helper.svg' }])).not.toEqual([]);
  });
});

describe('originality and deployment exclusions', () => {
  it('finds zero banned franchise terms in asset filenames or SVG content', () => {
    expect(franchiseTerms.length).toBeGreaterThan(0);
    expect(findFranchiseTermMatches(franchiseTerms, [
      ...shipped.map((asset) => ({ label: asset.path, text: asset.path })),
      ...svgDocuments,
    ])).toEqual([]);
    expect(findFranchiseTermMatches(['paw patrol'], [{ label: 'x', text: 'PAW PATROL' }])).not.toEqual([]);
  });

  it('finds zero banned terms in UI strings, both manifests, and both games content', () => {
    const documents = readFranchiseScanDocuments(repoRoot);

    expect(documents.map((document) => document.label)).toEqual(expect.arrayContaining(['src/platform/content/ui-strings.ts', 'src/games/volcano/manifest.ts']));
    expect(findFranchiseTermMatches(franchiseTerms, documents)).toEqual([]);
  });

  it('has exactly the Pip, Cog, and Sprout character files', () => {
    expect(findCharacterFileIssues(listedPaths)).toEqual([]);
    expect(findCharacterFileIssues([])).not.toEqual([]);
  });

  it('ships no audio files and resolves every audio recipe source', () => {
    expect(findAudioFileIssues(shipped)).toEqual([]);
    expect(findAudioFileIssues([{ path: 'public/assets/loop.mp3', bytes: Buffer.from('x') }])).not.toEqual([]);
    expect(findAudioRecipeIssues(manifest.audioRecipes, repoRoot)).toEqual([]);
    const missingRecipe = {
      id: 'x',
      sourceFile: 'src/platform/audio/gone.ts',
      description: 'd',
      license: 'LicenseRef-Synthesized' as const,
      date: '2026-11-28',
    };
    expect(findAudioRecipeIssues([missingRecipe], repoRoot)).not.toEqual([]);
  });

  it('contains no remote reference in any SVG', () => {
    expect(findRemoteReferenceIssues(svgDocuments)).toEqual([]);
    expect(findRemoteReferenceIssues([{ label: 'x', text: '<image href="https://example.com/a.svg"/>' }])).not.toEqual([]);
  });

  it('keeps concept references out of the deployed set', () => {
    const reference = {
      id: 'concept-1',
      tool: 'placeholder tool',
      termsUrl: 'https://example.com/terms',
      termsDate: '2026-11-28',
      reviewedBy: 'Science Pups owner',
      usedFor: 'concept only',
    };
    expect(findConceptReferenceIssues(manifest.conceptReferences)).toEqual([]);
    expect(findConceptReferenceIssues([{ ...reference, file: 'public/assets/hub/pip.svg' }])).not.toEqual([]);
    expect(findConceptReferenceIssues([{ ...reference, termsUrl: 'mailto:legal@example.com' }])).not.toEqual([]);
  });

  it('ships valid PNG icons at the declared dimensions', () => {
    expect(findIconRenditionIssues(shipped)).toEqual([]);
    expect(findIconRenditionIssues([])).not.toEqual([]);
    expect(readPngDimensions(Buffer.from('not a png'))).toBeUndefined();
  });
});