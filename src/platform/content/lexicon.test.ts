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
];

describe('launch word bank', () => {
  it('holds the 18 required words with unique IDs', () => {
    expect(WORD_ENTRIES).toHaveLength(18);
    expect(new Set(WORD_ENTRIES.map((entry) => entry.id)).size).toBe(18);
    expect(WORD_ENTRIES.map((entry) => entry.id).toSorted()).toEqual([...REQUIRED_WORD_IDS].toSorted());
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

  it('groups six science, six AI, and six light words by topic', () => {
    const scienceIds = ['magma', 'hot', 'volcano', 'lava', 'boom', 'rock'];
    const aiIds = ['robot', 'learn', 'shape', 'sort', 'color', 'toy'];
    const lightIds = ['shadow', 'light', 'puppet', 'screen', 'block', 'stage'];

    expect(SCIENCE_WORDS.map((entry) => entry.id)).toEqual(scienceIds);
    expect(AI_WORDS.map((entry) => entry.id)).toEqual(aiIds);
    expect(LIGHT_WORDS.map((entry) => entry.id)).toEqual(lightIds);
    expect(getWordsByTopic('science').map((entry) => entry.id)).toEqual(scienceIds);
    expect(getWordsByTopic('ai').map((entry) => entry.id)).toEqual(aiIds);
    expect(getWordsByTopic('light').map((entry) => entry.id)).toEqual(lightIds);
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