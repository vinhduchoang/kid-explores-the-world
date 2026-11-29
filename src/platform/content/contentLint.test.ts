import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import type { GuideLine } from '../contract';
import {
  input,
  invalid,
  issueCodes,
  line,
  LEXICON,
  makeContent,
  makeManifest,
  step,
  WORD_IDS,
} from './__fixtures__/contentFixtures';
import { runDevContentCheck } from './devCheck';
import {
  assertValidContent,
  validateAll,
  validateLines,
  type ContentIssueCode,
  type GameContent,
  type StepAction,
} from './validateContent';

describe('content lint: bilingual completeness (CK-10)', () => {
  it('accepts complete content with six target words', () => {
    expect(validateAll(input())).toEqual([]);
  });
  it('accepts complete optional helper and repeat text', () => {
    const content = makeContent({
      lines: { intro: line({ helper: 'Say hello', repeat: { display: 'Hi', mother: 'Chào' } }) },
    });
    expect(validateAll(input({ contents: [content] }))).toEqual([]);
  });
  it.each<[string, Partial<GuideLine>, ContentIssueCode]>([
    ['empty display', { display: '' }, 'line-display-missing'],
    ['blank display', { display: '   ' }, 'line-display-missing'],
    ['empty mother', { mother: '' }, 'line-mother-missing'],
    ['blank mother', { mother: '  ' }, 'line-mother-missing'],
    ['empty helper', { helper: '' }, 'line-helper-empty'],
    ['incomplete repeat display', { repeat: { display: '', mother: 'Chào' } }, 'line-repeat-incomplete'],
    ['incomplete repeat mother', { repeat: { display: 'Hi', mother: ' ' } }, 'line-repeat-incomplete'],
  ])('rejects an incomplete line: %s', (_label, overrides, code) => {
    const content = makeContent({ lines: { intro: line(overrides) } });
    expect(issueCodes(validateAll(input({ contents: [content] })))).toEqual([code]);
  });
});

describe('content lint: line ID uniqueness (CK-10)', () => {
  it('rejects an empty or repeated key in one game but allows it in another game', () => {
    const emptyKey = makeContent({ lines: { '': line() }, steps: [step({ lineId: '' })] });
    expect(issueCodes(validateAll(input({ contents: [emptyKey] })))).toEqual(['line-id-empty']);
    expect(issueCodes(validateAll(input({ contents: [makeContent(), makeContent()] }))))
      .toEqual(['line-id-duplicate']);
    const contents = [makeContent({ gameId: 'a' }), makeContent({ gameId: 'b' })];
    const manifests = [makeManifest({ id: 'a' }), makeManifest({ id: 'b' })];
    expect(validateAll(input({ contents, manifests }))).toEqual([]);
  });
});

describe('content lint: reference resolution (CK-10)', () => {
  it.each<[string, () => GameContent, ContentIssueCode]>([
    ['unknown key word', () => makeContent({ lines: { intro: line({ keyWords: ['ghost'] }) } }), 'line-key-word-unknown'],
    ['unknown step line', () => makeContent({ steps: [step({ lineId: 'ghost' })] }), 'step-line-unknown'],
    ['unknown step target', () => makeContent({ steps: [step({ targetId: 'ghost' })] }), 'step-target-unknown'],
  ])('rejects an %s', (_label, content, code) => {
    expect(issueCodes(validateAll(input({ contents: [content()] })))).toEqual([code]);
  });
  it('resolves declared references and rejects an unknown target word', () => {
    const content = makeContent({ lines: { intro: line({ keyWords: ['alpha'] }) } });
    expect(validateAll(input({ contents: [content] }))).toEqual([]);
    expect(validateLines('demo', { intro: line({ keyWords: ['magma'] }) })).toEqual([]);
    expect(issueCodes(validateLines('demo', { intro: line({ keyWords: ['ghost'] }) })))
      .toEqual(['line-key-word-unknown']);
    const manifests = [makeManifest({ targetWordIds: [...WORD_IDS.slice(0, 5), 'ghost'] })];
    expect(issueCodes(validateAll(input({ manifests })))).toEqual(['target-word-unknown']);
  });
});

describe('content lint: word and step integrity (CK-10)', () => {
  it.each<[number, ContentIssueCode[]]>([
    [5, ['target-word-count']],
    [6, []],
    [8, []],
    [9, ['target-word-count']],
  ])('enforces the 6-8 target-word band at %i words', (count, expected) => {
    const manifests = [makeManifest({ targetWordIds: WORD_IDS.slice(0, count) })];
    expect(issueCodes(validateAll(input({ manifests })))).toEqual(expected);
  });
  it('rejects duplicate target, lexicon, and step IDs', () => {
    const manifests = [makeManifest({ targetWordIds: ['alpha', 'alpha', 'bravo', 'charlie', 'delta', 'echo'] })];
    expect(issueCodes(validateAll(input({ manifests })))).toEqual(['target-word-duplicate']);
    expect(issueCodes(validateAll(input({ lexicon: [...LEXICON, { ...LEXICON[0] }] }))))
      .toEqual(['lexicon-word-duplicate']);
    const steps = [step(), step({ action: 'drag' })];
    expect(issueCodes(validateAll(input({ contents: [makeContent({ steps })] }))))
      .toEqual(['step-id-duplicate']);
  });
  it('accepts the three allowed actions and rejects any other', () => {
    for (const action of ['tap', 'drag', 'hold'] satisfies StepAction[]) {
      expect(validateAll(input({ contents: [makeContent({ steps: [step({ action })] })] }))).toEqual([]);
    }
    const invalidStep = step({ action: 'swipe' as StepAction });
    expect(issueCodes(validateAll(input({ contents: [makeContent({ steps: [invalidStep] })] }))))
      .toEqual(['step-action-invalid']);
  });
});

describe('dev check and dev-boot assertion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });
  it('logs each issue with its game ID in development', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const supply = vi.fn(() => invalid());
    runDevContentCheck(supply);
    expect(supply).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledTimes(1);
    expect(log.mock.calls[0][0]).toContain('demo');
  });
  it('is silent in production and never calls the supplier', () => {
    vi.stubEnv('DEV', false);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const supply = vi.fn(input);
    runDevContentCheck(supply);
    expect(supply).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
  });
  it('never throws for a failing supplier or valid content', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => runDevContentCheck(() => { throw new Error('boom'); })).not.toThrow();
    expect(log).toHaveBeenCalledTimes(1);
    log.mockClear();
    runDevContentCheck(input);
    expect(log).not.toHaveBeenCalled();
  });
  it('throws in development and logs instead of crashing in production', () => {
    expect(() => assertValidContent(invalid())).toThrow(/line-mother-missing/);
    expect(() => assertValidContent(input())).not.toThrow();
    vi.stubEnv('DEV', false);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => assertValidContent(invalid())).not.toThrow();
    expect(log).toHaveBeenCalledTimes(1);
  });
});

describe('validator purity', () => {
  const contentDir = join(process.cwd(), 'src', 'platform', 'content');
  const read = (file: string): string => readFileSync(join(contentDir, file), 'utf8');
  it('keeps the shapes, rules, and dev check free of UI, engine, storage, and IndexedDB', () => {
    for (const file of ['validateContent.ts', 'contentRules.ts', 'devCheck.ts']) {
      const source = read(file);
      const specifiers = [...source.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((match) => match[1]);
      expect(
        specifiers.filter((specifier) => /^(react|react-dom|phaser|zustand|idb-keyval)(\/|$)/.test(specifier)),
      ).toEqual([]);
      expect(source).not.toMatch(/indexedDB/);
    }
  });
});