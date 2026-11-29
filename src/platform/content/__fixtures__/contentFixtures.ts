/**
 * Shared synthetic fixtures for the content-validator tests.
 *
 * The content-lint and reading-gate suites both need one minimal valid game so
 * each can vary a single field and assert a single rule. Keeping the fixtures
 * here means the two suites cannot drift into different definitions of
 * "valid content".
 */

import type { GameManifest, GuideLine, WordEntry } from '../../contract';
import type {
  ContentIssueCode,
  ContentValidationInput,
  GameContent,
  StepContent,
} from '../validateContent';

/** Nine distinct IDs: six for the valid baseline, three spare for boundaries. */
export const WORD_IDS = [
  'alpha',
  'bravo',
  'charlie',
  'delta',
  'echo',
  'foxtrot',
  'golf',
  'hotel',
  'india',
];

/** A lexicon with the shape the validator checks; no asset files are read. */
export const LEXICON: WordEntry[] = WORD_IDS.map((id) => ({
  id,
  display: id,
  mother: id,
  topic: 'test',
  image: `/assets/words/${id}.svg`,
}));

/** A complete bilingual line, with per-test overrides. */
export const line = (overrides: Partial<GuideLine> = {}): GuideLine => ({
  display: 'Hello',
  mother: 'Xin chào',
  ...overrides,
});

/** A resolvable step, with per-test overrides. */
export const step = (overrides: Partial<StepContent> = {}): StepContent => ({
  id: 'step-1',
  lineId: 'intro',
  targetId: 'button',
  action: 'tap',
  ...overrides,
});

/** A valid manifest declaring the first six fixture words. */
export const makeManifest = (overrides: Partial<GameManifest> = {}): GameManifest => ({
  id: 'demo',
  title: { display: 'Demo', mother: 'Thử' },
  blurb: { display: 'A demo game', mother: 'Một trò chơi thử' },
  icon: '/assets/games/demo/icon.svg',
  accent: '#123456',
  version: 1,
  targetWordIds: WORD_IDS.slice(0, 6),
  ...overrides,
});

/** A valid content record for the `demo` game. */
export const makeContent = (overrides: Partial<GameContent> = {}): GameContent => ({
  gameId: 'demo',
  lines: { intro: line() },
  steps: [step()],
  targetIds: ['button'],
  ...overrides,
});

/** The complete validator input for the `demo` game. */
export const input = (
  overrides: Partial<ContentValidationInput> = {},
): ContentValidationInput => ({
  manifests: [makeManifest()],
  contents: [makeContent()],
  lexicon: LEXICON,
  ...overrides,
});

/** Valid input with one broken line, for negative validator checks. */
export const invalid = (): ContentValidationInput =>
  input({ contents: [makeContent({ lines: { intro: line({ mother: '' }) } })] });

/** Compacts an issue list to its codes for exact assertions. */
export const issueCodes = (issues: { code: ContentIssueCode }[]): ContentIssueCode[] =>
  issues.map((issue) => issue.code);