import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { AI_WORDS } from './lexicon/ai';
import {
  buildWordBank,
  findDuplicateWordIds,
  getWord,
  getWordsByTopic,
  WORD_BANK,
  WORD_ENTRIES,
} from './lexicon/index';
import { LIGHT_WORDS } from './lexicon/light';
import { RESCUE_WORDS } from './lexicon/rescue';
import { SCIENCE_WORDS } from './lexicon/science';

// `npm test` and `npx vitest` both run from the package root.
const repoRoot = process.cwd();

const REQUIRED_WORD_IDS = [
  'magma',
  'hot',
  'volcano',
  'lava',
  'boom',
  'rock',
  'robot',
  'learn',
  'shape',
  'sort',
  'color',
  'toy',
  'shadow',
  'light',
  'puppet',
  'screen',
  'block',
  'stage',
  'steam',
  'hose',
  'pump',
  'wheel',
  'cool',
];

describe('launch word bank', () => {
  it('holds the 23 required words with unique IDs', () => {
    expect(WORD_ENTRIES).toHaveLength(23);
    expect(new Set(WORD_ENTRIES.map((entry) => entry.id)).size).toBe(23);
    expect(WORD_ENTRIES.map((entry) => entry.id).toSorted()).toEqual([...REQUIRED_WORD_IDS].toSorted());
  });

  it('appends the five rescue words without reordering the original eighteen', () => {
    const originalIds = [...SCIENCE_WORDS, ...AI_WORDS, ...LIGHT_WORDS].map((entry) => entry.id);

    expect(WORD_ENTRIES.slice(0, 18).map((entry) => entry.id)).toEqual(originalIds);
    expect(WORD_ENTRIES.slice(18).map((entry) => entry.id)).toEqual(
      RESCUE_WORDS.map((entry) => entry.id),
    );
  });

  it('authors every card bilingually', () => {
    const incomplete = WORD_ENTRIES.filter(
      (entry) => entry.display.trim() === '' || entry.mother.trim() === '',
    ).map((entry) => entry.id);

    expect(incomplete).toEqual([]);
  });

  it('points every card at its matching /assets/words/<id>.svg file', () => {
    const wrongPaths = WORD_ENTRIES.filter(
      (entry) => entry.image !== `/assets/words/${entry.id}.svg`,
    ).map((entry) => entry.id);

    expect(wrongPaths).toEqual([]);
  });

  it('ships a non-empty image for every card', () => {
    const missingImages = WORD_ENTRIES.filter((entry) => {
      const filePath = join(repoRoot, 'public', entry.image.slice(1));
      return !existsSync(filePath) || statSync(filePath).size === 0;
    }).map((entry) => entry.image);

    expect(missingImages).toEqual([]);
  });

  it('groups six science, six AI, six light, and five rescue words by topic', () => {
    const scienceIds = ['magma', 'hot', 'volcano', 'lava', 'boom', 'rock'];
    const aiIds = ['robot', 'learn', 'shape', 'sort', 'color', 'toy'];
    const lightIds = ['shadow', 'light', 'puppet', 'screen', 'block', 'stage'];
    const rescueIds = ['steam', 'hose', 'pump', 'wheel', 'cool'];

    expect(SCIENCE_WORDS.map((entry) => entry.id)).toEqual(scienceIds);
    expect(AI_WORDS.map((entry) => entry.id)).toEqual(aiIds);
    expect(LIGHT_WORDS.map((entry) => entry.id)).toEqual(lightIds);
    expect(RESCUE_WORDS.map((entry) => entry.id)).toEqual(rescueIds);
    expect(getWordsByTopic('science').map((entry) => entry.id)).toEqual(scienceIds);
    expect(getWordsByTopic('ai').map((entry) => entry.id)).toEqual(aiIds);
    expect(getWordsByTopic('light').map((entry) => entry.id)).toEqual(lightIds);
    expect(getWordsByTopic('rescue').map((entry) => entry.id)).toEqual(rescueIds);
    expect(getWordsByTopic('space')).toEqual([]);
  });

  it('resolves every ID through the word bank and getWord', () => {
    for (const entry of WORD_ENTRIES) {
      expect(WORD_BANK[entry.id]).toBe(entry);
      expect(getWord(entry.id)).toBe(entry);
    }

    expect(getWord('unknown')).toBeUndefined();
  });

  it('resolves the six shadow-puppet words from the shared index', () => {
    for (const id of ['shadow', 'light', 'puppet', 'screen', 'block', 'stage']) {
      expect(getWord(id)?.topic, id).toBe('light');
    }
  });

  it('resolves the five rescue words, reusing the existing lava entry', () => {
    for (const id of ['steam', 'hose', 'pump', 'wheel', 'cool']) {
      expect(getWord(id)?.topic, id).toBe('rescue');
    }

    expect(getWord('lava')?.topic).toBe('science');
    expect(RESCUE_WORDS.some((entry) => entry.id === 'lava')).toBe(false);
  });

  it('rejects duplicate IDs when building a word bank', () => {
    const duplicate = { ...SCIENCE_WORDS[0] };
    const entries = [...WORD_ENTRIES, duplicate];

    expect(() => buildWordBank(entries)).toThrow(/Duplicate lexicon word IDs/);
    expect(findDuplicateWordIds(entries)).toEqual([duplicate.id]);
  });

  it('reports duplicate IDs in first-duplicate order', () => {
    const entries = [SCIENCE_WORDS[0], SCIENCE_WORDS[1], SCIENCE_WORDS[1], SCIENCE_WORDS[0]];

    expect(findDuplicateWordIds(entries)).toEqual([SCIENCE_WORDS[1].id, SCIENCE_WORDS[0].id]);
  });
});