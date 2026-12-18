import { describe, expect, it } from 'vitest';

import { SHADOW_CONTENT, SHADOW_LINES } from '../games/shadow-puppet/content';
import shadowManifest from '../games/shadow-puppet/manifest';
import teachManifest from '../games/teach-cog/manifest';
import { TEACH_LINES } from '../games/teach-cog/content/lines';
import { CORRECTION_STEP, TEACH_STEPS } from '../games/teach-cog/content/steps';
import { TEACH_TARGETS } from '../games/teach-cog/content/targets';
import { VOLCANO_CONTENT, VOLCANO_LINES } from '../games/volcano/content';
import volcanoManifest from '../games/volcano/manifest';
import { RESCUE_CONTENT, RESCUE_LINES } from '../games/volcano-rescue/content';
import rescueManifest from '../games/volcano-rescue/manifest';
import { findDuplicateWordIds, getWord, WORD_ENTRIES } from './content/lexicon';
import { validateAll, type GameContent } from './content/validateContent';
import { findDuplicateValues } from './content/wordRules';

/**
 * Real-content lint integration (CK-10, CK-16, CK-35; BR-13, BR-14).
 *
 * Loads every shipped game's authored content and manifests exactly as the
 * build does, then runs the same aggregate validator dev boot uses. The checks
 * below add the cross-game facts the validator cannot see: the six-to-eight
 * band per game, the ten-word minimum union, and globally unique word, line,
 * and step IDs.
 */

/** Teach Cog's content in the shared validator shape. */
const TEACH_COG_CONTENT: GameContent = {
  gameId: teachManifest.id,
  lines: Object.fromEntries(Object.entries(TEACH_LINES)),
  steps: [...TEACH_STEPS, CORRECTION_STEP],
  targetIds: Object.keys(TEACH_TARGETS),
};

const CONTENTS: readonly GameContent[] = [
  VOLCANO_CONTENT,
  TEACH_COG_CONTENT,
  SHADOW_CONTENT,
  RESCUE_CONTENT,
];
const MANIFESTS = [
  volcanoManifest,
  teachManifest,
  shadowManifest,
  rescueManifest,
] as const;
const LEXICON_IDS = new Set(WORD_ENTRIES.map((entry) => entry.id));

describe('real game content passes the shared lint', () => {
  it('reports zero issues across all four games', () => {
    expect(
      validateAll({
        manifests: [...MANIFESTS],
        contents: [...CONTENTS],
        lexicon: WORD_ENTRIES,
      }),
    ).toEqual([]);
  });

  it('declares six to eight target words per game and at least ten distinct across games', () => {
    for (const manifest of MANIFESTS) {
      expect(manifest.targetWordIds.length, manifest.id).toBeGreaterThanOrEqual(6);
      expect(manifest.targetWordIds.length, manifest.id).toBeLessThanOrEqual(8);
    }
    const union = new Set(MANIFESTS.flatMap((manifest) => manifest.targetWordIds));
    expect(union.size).toBeGreaterThanOrEqual(10);
  });
});

describe('bilingual lines and resolvable references', () => {
  it('gives every line non-empty display, mother, and repeat text', () => {
    for (const content of CONTENTS) {
      for (const [lineId, line] of Object.entries(content.lines)) {
        expect(line.display.trim(), `${content.gameId}.${lineId}.display`).not.toBe('');
        expect(line.mother.trim(), `${content.gameId}.${lineId}.mother`).not.toBe('');
        if (line.repeat !== undefined) {
          expect(line.repeat.display.trim(), `${content.gameId}.${lineId}.repeat`).not.toBe('');
          expect(line.repeat.mother.trim(), `${content.gameId}.${lineId}.repeat`).not.toBe('');
        }
      }
    }
  });

  it('resolves every target word, key word, step line, and step target', () => {
    for (const manifest of MANIFESTS) {
      for (const wordId of manifest.targetWordIds) {
        expect(getWord(wordId), `${manifest.id}.${wordId}`).toBeDefined();
      }
    }
    for (const content of CONTENTS) {
      for (const [lineId, line] of Object.entries(content.lines)) {
        for (const wordId of line.keyWords ?? []) {
          expect(LEXICON_IDS.has(wordId), `${content.gameId}.${lineId}.${wordId}`).toBe(true);
        }
      }
      for (const step of content.steps) {
        expect(Object.hasOwn(content.lines, step.lineId), step.id).toBe(true);
        expect(content.targetIds, step.id).toContain(step.targetId);
      }
    }
  });

  it('keeps word IDs globally unique and lines and steps unique per game', () => {
    expect(findDuplicateWordIds(WORD_ENTRIES)).toEqual([]);
    expect(WORD_ENTRIES.length).toBe(LEXICON_IDS.size);

    for (const content of CONTENTS) {
      expect(findDuplicateValues(Object.keys(content.lines)), content.gameId).toEqual([]);
      expect(findDuplicateValues(content.steps.map((step) => step.id)), content.gameId).toEqual(
        [],
      );
    }
  });

  it('loads every authored line record, not empty stand-ins', () => {
    expect(Object.keys(VOLCANO_LINES).length).toBeGreaterThan(0);
    expect(Object.keys(TEACH_LINES).length).toBeGreaterThan(0);
    expect(Object.keys(SHADOW_LINES).length).toBeGreaterThan(0);
    expect(Object.keys(RESCUE_LINES).length).toBeGreaterThan(0);
    expect(VOLCANO_CONTENT.gameId).toBe('volcano');
    expect(TEACH_COG_CONTENT.gameId).toBe('teach-cog');
    expect(SHADOW_CONTENT.gameId).toBe('shadow-puppet');
    expect(RESCUE_CONTENT.gameId).toBe('volcano-rescue');
  });
});