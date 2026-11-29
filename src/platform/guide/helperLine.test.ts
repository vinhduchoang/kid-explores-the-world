import { describe, expect, it } from 'vitest';

import type { WordEntry } from '../contract';
import { guideLine } from './__fixtures__/guideEngineFixtures';
import { buildHelperLine } from './helperLine';

const wordEntry = (id: string, display: string, mother: string): WordEntry => ({
  id,
  display,
  mother,
  topic: 'test',
  image: `/assets/words/${id}.svg`,
});

const LEXICON: Readonly<Record<string, WordEntry>> = {
  hot: wordEntry('hot', 'hot', 'nóng'),
  rock: wordEntry('rock', 'rock', 'đá'),
};

describe('buildHelperLine', () => {
  it('preserves an explicit helper verbatim as the mother sentence', () => {
    const line = guideLine({ helper: 'Mẹ ơi, kéo hòn đá nóng.' });

    const helper = buildHelperLine(line, LEXICON);

    expect(helper.segments).toEqual([{ text: 'Mẹ ơi, kéo hòn đá nóng.', lang: 'mother' }]);
    expect(helper.displayReplay).toBe(line.display);
  });

  it('generates the mother sentence plus every display key word', () => {
    const helper = buildHelperLine(guideLine(), LEXICON);

    expect(helper.segments).toEqual([
      { text: 'Kéo hòn đá nóng vào núi lửa.', lang: 'mother' },
      { text: 'hot, rock', lang: 'display' },
    ]);
    expect(helper.displayReplay).toBe('Drag the hot rock into the volcano.');
  });

  it('keeps the resolvable key words when one is unknown', () => {
    const helper = buildHelperLine(guideLine({ keyWords: ['hot', 'missing'] }), LEXICON);

    expect(helper.segments).toEqual([
      { text: 'Kéo hòn đá nóng vào núi lửa.', lang: 'mother' },
      { text: 'hot', lang: 'display' },
    ]);
  });

  it('degrades to the mother sentence alone when no key word resolves or is declared', () => {
    const unresolved = buildHelperLine(guideLine({ keyWords: ['missing'] }), LEXICON);
    const undeclared = buildHelperLine(guideLine({ keyWords: undefined }), LEXICON);
    const expected = [{ text: 'Kéo hòn đá nóng vào núi lửa.', lang: 'mother' }];

    expect(unresolved.segments).toEqual(expected);
    expect(undeclared.segments).toEqual(expected);
  });
});