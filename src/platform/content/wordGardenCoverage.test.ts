import { describe, expect, it } from 'vitest';

import shadowManifest from '../../games/shadow-puppet/manifest';
import teachCogManifest from '../../games/teach-cog/manifest';
import volcanoManifest from '../../games/volcano/manifest';
import rescueManifest from '../../games/volcano-rescue/manifest';
import type { GameManifest } from '../contract';
import { makeManifest } from './__fixtures__/contentFixtures';
import { WORD_BANK } from './lexicon';
import {
  distinctCollectibleWordIds,
  meetsWordGardenTarget,
  WORD_GARDEN_TARGET,
} from './wordGardenCoverage';

/**
 * CK-16: completing every declared word moment across the shipped games must
 * yield at least ten distinct Word Garden cards. The union is taken over the
 * games' declared target words; the per-game 6-8 band is the manifest rule's
 * job (`validateTargetWords`), so these fixtures use two valid six-word games.
 */

/** A manifest with no discovery meaning: only its declared words are read. */
const manifestWithWords = (id: string, targetWordIds: string[]): GameManifest =>
  makeManifest({
    id,
    title: { display: id, mother: id },
    blurb: { display: id, mother: id },
    icon: `/assets/games/${id}/icon.svg`,
    targetWordIds,
  });

/** Two six-word games sharing enough IDs to reach the requested union size. */
const unionOf = (distinctCount: 9 | 10 | 11): string[] => {
  const shared = 12 - distinctCount;
  const firstGame = Array.from({ length: 6 }, (_, index) => `word-${index}`);
  const secondGame = [
    ...firstGame.slice(0, shared),
    ...Array.from({ length: 6 - shared }, (_, index) => `word-${6 + index}`),
  ];

  return distinctCollectibleWordIds([
    manifestWithWords('first', firstGame),
    manifestWithWords('second', secondGame),
  ]);
};

describe('word garden coverage (CK-16)', () => {
  it('pins the minimum of ten distinct collectible words', () => {
    expect(WORD_GARDEN_TARGET).toBe(10);
  });

  it('yields twenty-three distinct collectible words from the four shipped manifests', () => {
    const wordIds = distinctCollectibleWordIds([
      volcanoManifest,
      teachCogManifest,
      shadowManifest,
      rescueManifest,
    ]);

    expect(volcanoManifest.targetWordIds).toHaveLength(6);
    expect(teachCogManifest.targetWordIds).toHaveLength(6);
    expect(shadowManifest.targetWordIds).toHaveLength(6);
    expect(rescueManifest.targetWordIds).toHaveLength(6);
    expect(wordIds).toEqual([
      'block', 'boom', 'color', 'cool', 'hose', 'hot',
      'lava', 'learn', 'light', 'magma', 'pump', 'puppet',
      'robot', 'rock', 'screen', 'shadow', 'shape', 'sort',
      'stage', 'steam', 'toy', 'volcano', 'wheel',
    ]);
    expect(wordIds).toHaveLength(23);
    expect(meetsWordGardenTarget(wordIds.length)).toBe(true);
    for (const wordId of wordIds) {
      expect(WORD_BANK[wordId], wordId).toBeDefined();
    }
  });

  it.each<[9 | 10 | 11, boolean]>([
    [9, false],
    [10, true],
    [11, true],
  ])('applies the >=10 threshold to %i distinct words', (count, expected) => {
    expect(unionOf(count)).toHaveLength(count);
    expect(meetsWordGardenTarget(count)).toBe(expected);
  });
});