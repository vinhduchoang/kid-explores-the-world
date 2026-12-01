import { describe, expect, it } from 'vitest';

import {
  findAudioFileIssues,
  findAudioRecipeIssues,
  findFranchiseTermMatches,
  findIconRenditionIssues,
  findRemoteReferenceIssues,
  readPngDimensions,
} from '../../test/assetProvenanceChecks';
import { readFranchiseScanDocuments } from '../../test/assetContentChecks';
import {
  franchiseTerms,
  listedPaths,
  manifest,
  repoRoot,
  shipped,
  svgDocuments,
} from '../../test/assetProvenanceContext';
import {
  findCharacterFileIssues,
  findConceptReferenceIssues,
} from '../../test/assetProvenancePolicy';

describe('originality and deployment exclusions', () => {
  it('finds zero banned franchise terms in asset filenames or SVG content', () => {
    expect(franchiseTerms.length).toBeGreaterThan(0);
    expect(findFranchiseTermMatches(franchiseTerms, [
      ...shipped.map((asset) => ({ label: asset.path, text: asset.path })),
      ...svgDocuments,
    ])).toEqual([]);
    expect(findFranchiseTermMatches(['paw patrol'], [{ label: 'x', text: 'PAW PATROL' }])).not.toEqual([]);
  });

  it('finds zero banned terms in UI strings, every manifest, and every game content', () => {
    const documents = readFranchiseScanDocuments(repoRoot);

    expect(documents.map((document) => document.label)).toEqual(
      expect.arrayContaining([
        'src/platform/content/ui-strings.ts',
        'src/games/volcano/manifest.ts',
        'src/games/shadow-puppet/manifest.ts',
      ]),
    );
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