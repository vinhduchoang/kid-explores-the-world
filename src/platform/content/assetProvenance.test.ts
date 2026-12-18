import { describe, expect, it } from 'vitest';

import {
  findChecksumIssues,
  findSetEqualityIssues,
  findSourceIssues,
} from '../../test/assetProvenanceChecks';
import {
  listedPaths,
  manifest,
  provenanceText,
  repoRoot,
  shipped,
  shippedByPath,
  shippedPaths,
} from '../../test/assetProvenanceContext';
import { findWordImageIssues } from '../../test/assetContentChecks';
import {
  cc0FillerEntry,
  commissionEntry,
  manifestWith,
  validFileEntry,
} from '../../test/assetProvenanceFixtures';
import {
  findOriginIssues,
  findPackIssues,
  findSignOffIssues,
} from '../../test/assetProvenancePolicy';
import { provenanceManifestSchema } from '../../test/assetProvenanceSchema';
import { WORD_ENTRIES } from './lexicon';

import type { ShippedAsset } from '../../test/assetProvenanceChecks';
import type { ProvenanceFileEntry } from '../../test/assetProvenanceSchema';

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
    expect(WORD_ENTRIES).toHaveLength(23);
    expect(new Set(WORD_ENTRIES.map((word) => word.id)).size).toBe(23);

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