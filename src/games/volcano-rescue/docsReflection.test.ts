import { describe, expect, it } from 'vitest';

import { readRepoFile } from '../../test/repoFile';
import { RESCUE_WORD_IDS } from './content/words';
import { RESCUE_SCIENCE } from './science';

/**
 * Documentation-reflection audit (CK-14 unit half, CK-34 docs half, CK-42,
 * CK-44, BR-RESCUE-20, BR-RESCUE-24).
 *
 * The design doc's promises are pinned to the shipped code and data so a
 * later documentation edit cannot silently drop the science spine, the word
 * moments, the source set, or the empty playtest record — and no runtime
 * record carries a remote URL.
 */

const DOCS_ROOT = 'docs/game/volcano-rescue';

/** Reads one of the four game docs. */
const gameDoc = (fileName: string): string => readRepoFile(`${DOCS_ROOT}/${fileName}`);

/** The four game documentation artifacts, for the cross-file pins. */
const DOC_FILES = ['design.md', 'business-rules.md', 'use-cases.md', 'test-cases.md'] as const;

describe('the five BR-25 answers (CK-14)', () => {
  it('answers all five questions in the design', () => {
    const design = gameDoc('design.md');
    expect(design).toMatch(/### The five BR-25 answers/);
    expect(design).toMatch(/1\. \*\*Phenomenon\.\*/);
    expect(design).toMatch(/2\. \*\*Causal chain\.\*/);
    expect(design).toMatch(/3\. \*\*Interaction mapping\.\*/);
    expect(design).toMatch(/4\. \*\*Simplifications\.\*/);
    expect(design).toMatch(/5\. \*\*Visible feedback\.\*/);
  });

  it('names every implemented interaction in the mapping table', () => {
    const design = gameDoc('design.md');
    expect(RESCUE_SCIENCE.interactions.length).toBe(8);
    for (const entry of RESCUE_SCIENCE.interactions) {
      expect(design, entry.interaction).toContain(entry.interaction);
    }
  });
});

describe('the word-moment table matches the shipped words (CK-8, CK-38)', () => {
  it('lists exactly the six declared word IDs in the design table', () => {
    const design = gameDoc('design.md');
    for (const wordId of RESCUE_WORD_IDS) {
      expect(design, `word ${wordId}`).toMatch(new RegExp(`\`${wordId}\``));
    }
    expect(RESCUE_WORD_IDS).toHaveLength(6);
  });

  it('separates the heard-only words from the six targets', () => {
    const design = gameDoc('design.md');
    expect(design).toMatch(/`volcano`, `hot`, `rock`, and `water` are heard words only/);
  });
});

describe('the science sources (CK-34 docs half)', () => {
  it('names the re-verified 2026-12-07 source set', () => {
    const design = gameDoc('design.md');
    expect(design).toMatch(/re-verified by live search on 2026-12-07/);
    for (const source of RESCUE_SCIENCE.sources) {
      for (const fragment of source.title.split(/[,"]/)) {
        if (fragment.trim().length >= 12) {
          expect(design, source.id).toContain(fragment.trim());
        }
      }
    }
  });

  it('flags the hand-pump source for pre-release re-verification', () => {
    const design = gameDoc('design.md');
    expect(design).toMatch(/Pre-release flag/);
    expect(design).toMatch(/hand-pump source/);
    expect(design).toMatch(/re-verification before release/i);
    const flagged = RESCUE_SCIENCE.sources.filter((source) => source.flaggedForReverify === true);
    expect(flagged.map((source) => source.id)).toEqual(['hand-pump-wiki']);
  });
});

describe('the playtest record stays honest (CK-42)', () => {
  it('records no observation before any session has run', () => {
    const design = gameDoc('design.md');
    const section = design.slice(design.indexOf('## Playtest record'));
    const bodyRows = section
      .split('\n')
      .filter((line) => line.startsWith('|'))
      .filter((line) => !line.includes('Field |'))
      .filter((line) => !/^\|[\s|:-]+\|$/.test(line));

    expect(section).toMatch(/No session has run/);
    expect(section).toMatch(/empty table below is deliberate/);
    expect(bodyRows).toEqual([]);
  });
});

describe('the durable artifacts carry no temporary paths or runtime URLs', () => {
  it('references no temporary working-task path anywhere in the four docs (CK-44)', () => {
    for (const file of DOC_FILES) {
      expect(gameDoc(file), file).not.toMatch(/\.specs\/|\.specs\\/);
    }
  });

  it('keeps every citation URL out of runtime data (CK-14)', () => {
    // The science spine and the content barrel are the shipped runtime
    // records; neither may carry a remote URL as a string value.
    expect(JSON.stringify(RESCUE_SCIENCE)).not.toMatch(/https?:\/\//i);
  });
});