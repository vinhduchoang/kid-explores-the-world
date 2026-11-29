import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import type { GuideLine, LanguageCode } from '../contract';
import { getWord } from '../content/lexicon';
import {
  createFakePort,
  createQueue,
  ENGLISH,
  segment,
  settle,
  spoken,
  VIETNAMESE,
} from './__fixtures__/narrationFixtures';

describe('speakSegments', () => {
  it('speaks segments in order, each with the matching installed voice', async () => {
    const fake = createFakePort();

    await createQueue(fake).speakSegments([segment('hello', 'en'), segment('xin chào', 'vi')]);

    expect(spoken(fake)).toEqual([
      { text: 'hello', lang: 'en' },
      { text: 'xin chào', lang: 'vi' },
    ]);
    expect(fake.utterances.map(({ voice: selected }) => selected)).toEqual([ENGLISH, VIETNAMESE]);
  });

  it('a second speak cancels the first and its stale completion speaks nothing', async () => {
    const fake = createFakePort();
    fake.manual();
    const queue = createQueue(fake);

    const first = queue.speakSegments([segment('first', 'en'), segment('second', 'en')]);
    await settle();
    const second = queue.speakSegments([segment('third', 'en')]);
    await settle();
    fake.complete();
    await Promise.all([first, second]);

    expect(fake.utterances.map(({ text }) => text)).toEqual(['first', 'third']);
  });
});

describe('ducking', () => {
  it('ducks once around a sequence and ends ducking on success, error or cancel', async () => {
    const fake = createFakePort();
    const queue = createQueue(fake, {
      onDuckStart: () => fake.events.push('duck-start'),
      onDuckEnd: () => fake.events.push('duck-end'),
    });

    await queue.speakSegments([segment('one', 'en'), segment('two', 'vi')]);
    expect(fake.events).toEqual(['duck-start', 'speak:one', 'speak:two', 'duck-end']);

    fake.events.length = 0;
    fake.failNext();
    await queue.speakSegments([segment('bad', 'en')]);
    expect(fake.events).toEqual(['duck-start', 'speak:bad', 'duck-end']);

    fake.events.length = 0;
    fake.manual();
    const cancelled = queue.speakSegments([segment('waiting', 'en'), segment('never', 'vi')]);
    await settle();
    queue.cancel();
    await cancelled;
    expect(fake.events).toEqual(['duck-start', 'speak:waiting', 'duck-end']);
  });
});

describe('sayLine', () => {
  it('speaks the injected helper segments in their own languages', async () => {
    const fake = createFakePort();
    const seen: GuideLine[] = [];
    const queue = createQueue(fake, {
      buildHelper: (line) => {
        seen.push(line);
        return [segment(line.mother, 'vi'), segment('volcano', 'en')];
      },
    });
    const guideLine = { display: 'The volcano is hot!', mother: 'Núi lửa nóng!' };

    await queue.sayLine(guideLine);

    expect(seen).toEqual([guideLine]);
    expect(spoken(fake)).toEqual([
      { text: 'Núi lửa nóng!', lang: 'vi' },
      { text: 'volcano', lang: 'en' },
    ]);
  });

  it('falls back to the mother sentence and treats an empty voice list as not loaded', async () => {
    const fake = createFakePort([]);
    const warnings: LanguageCode[] = [];
    const queue = createQueue(fake, {
      onVoiceUnavailable: (language) => warnings.push(language),
    });

    await queue.sayLine({ display: 'Hello', mother: 'Xin chào' });

    expect(spoken(fake)).toEqual([{ text: 'Xin chào', lang: 'vi' }]);
    expect(warnings).toEqual([]);
  });

  it('signals a missing language once and still speaks the available one', async () => {
    const fake = createFakePort([ENGLISH]);
    const warnings: LanguageCode[] = [];
    const queue = createQueue(fake, {
      buildHelper: () => [segment('Núi lửa nóng!', 'vi'), segment('volcano', 'en')],
      onVoiceUnavailable: (language) => warnings.push(language),
    });
    const guideLine = { display: 'The volcano is hot!', mother: 'Núi lửa nóng!' };

    await queue.sayLine(guideLine);
    await queue.sayLine(guideLine);

    expect(warnings).toEqual(['vi']);
    expect(fake.utterances.map(({ text }) => text)).toEqual(['volcano', 'volcano']);
    // Both written languages remain a UI concern; the queue renders nothing.
    expect(document.body.textContent).toBe('');
  });
});

describe('sayWord', () => {
  it('speaks exactly two utterances: display first, then mother', async () => {
    const fake = createFakePort();
    const magma = getWord('magma');

    await createQueue(fake).sayWord('magma');

    expect(fake.utterances).toHaveLength(2);
    expect(spoken(fake)).toEqual([
      { text: magma?.display, lang: 'en' },
      { text: magma?.mother, lang: 'vi' },
    ]);
  });
});

describe('replayLastDisplay', () => {
  it('repeats the full display sentence instead of the helper', async () => {
    const fake = createFakePort();
    const queue = createQueue(fake, {
      buildHelper: () => [segment('Núi lửa nóng! volcano', 'vi'), segment('volcano', 'en')],
    });
    await queue.sayLine({ display: 'The volcano is hot!', mother: 'Núi lửa nóng!' });

    queue.replayLastDisplay();
    await settle();

    expect(fake.utterances.at(-1)).toMatchObject({ text: 'The volcano is hot!', lang: 'en' });
  });
});

const QUEUE_SOURCE = readFileSync(
  join(process.cwd(), 'src', 'platform', 'guide', 'NarrationQueue.ts'),
  'utf8',
);

describe('module boundary', () => {
  it('imports only the contract, lexicon and speech port', () => {
    // Matches static, type-only, side-effect, re-export and dynamic imports.
    const imports = [
      ...QUEUE_SOURCE.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g),
    ].map((match) => match[1]);

    expect(imports).toEqual(['../contract', '../content/lexicon', './speech']);
    expect(QUEUE_SOURCE).not.toMatch(/\bspeechSynthesis\b|\bwindow\.|\bdocument\./);
  });
});