/**
 * One content validator shared by dev boot, the extension registry, and the
 * content-lint tests (BR-13, BR-14, CK-10).
 *
 * This module owns the exported content shapes, the aggregate validator, and
 * the dev-boot assertion; the per-rule checks live in `contentRules.ts`. Both
 * are pure: no React, Phaser, Zustand, IndexedDB, DOM, or network imports.
 */

import type { GameManifest, GuideLine, WordEntry } from '../contract';
import { validateDuplicateLineIds, validateLexicon, validateLines, validateSteps, validateTargetWords } from './contentRules';
import { validateReadingGate } from './readingGate';

/** The action vocabulary a guide step may use. */
export type StepAction = 'tap' | 'drag' | 'hold';

/** One authored step: which line to say, which target to act on, and how. */
export type StepContent = {
  id: string;
  lineId: string;
  targetId: string;
  action: StepAction;
  critical?: boolean;
};

/** Everything one game authors for content lint: lines, steps, and targets. */
export type GameContent = {
  gameId: string;
  lines: Record<string, GuideLine>;
  steps: StepContent[];
  targetIds: string[];
};

/** Stable rule identifiers; `message` is for humans, `code` is for checks. */
export type ContentIssueCode =
  | 'line-id-empty' | 'line-display-missing' | 'line-mother-missing' | 'line-helper-empty'
  | 'line-repeat-incomplete' | 'line-key-word-unknown' | 'line-id-duplicate'
  | 'step-id-duplicate' | 'step-line-unknown' | 'step-target-unknown' | 'step-action-invalid'
  | 'step-reading-gate'
  | 'target-word-count' | 'target-word-duplicate' | 'target-word-unknown'
  | 'lexicon-word-duplicate';

/** One rule violation, tied to a game and/or a field path when known. */
export type ContentIssue = {
  code: ContentIssueCode;
  message: string;
  gameId?: string;
  path?: string;
};

/** The complete content tree a content lint or dev boot validates. */
export type ContentValidationInput = {
  manifests: readonly GameManifest[];
  contents: readonly GameContent[];
  /** Authored entries, not the lookup: duplicated IDs are detectable here. */
  lexicon: readonly WordEntry[];
};

export { validateLines, validateSteps, validateTargetWords } from './contentRules';
export { validateReadingGate } from './readingGate';

/**
 * Aggregates every content rule across all games: lexicon duplicates first,
 * then lines and steps per game, then duplicate line keys, then per-manifest
 * target-word rules.
 */
export const validateAll = (input: ContentValidationInput): ContentIssue[] => [
  ...validateLexicon(input.lexicon),
  ...input.contents.flatMap((content) => [
    ...validateLines(content.gameId, content.lines, input.lexicon),
    ...validateSteps(content.gameId, content.steps, content.lines, content.targetIds),
    ...validateReadingGate(content.gameId, content.steps, content.lines),
  ]),
  ...validateDuplicateLineIds(input.contents),
  ...input.manifests.flatMap((manifest) => validateTargetWords(manifest, input.lexicon)),
];

/** Formats one issue for the dev boot log, always naming its game when known. */
export const formatContentIssue = (contentIssue: ContentIssue): string => {
  const scope = contentIssue.gameId === undefined ? 'platform' : `game "${contentIssue.gameId}"`;
  const path = contentIssue.path === undefined ? '' : ` at ${contentIssue.path}`;
  return `[content] ${scope}${path} (${contentIssue.code}): ${contentIssue.message}`;
};

/**
 * Validates content and fails the development boot on any issue.
 *
 * Production never throws here: it logs every issue because a content problem
 * must not blank the app for the child.
 */
export const assertValidContent = (input: ContentValidationInput): void => {
  const issues = validateAll(input);
  if (issues.length === 0) return;

  if (import.meta.env.DEV) {
    throw new Error(issues.map(formatContentIssue).join('\n'));
  }
  for (const contentIssue of issues) {
    console.error(formatContentIssue(contentIssue));
  }
};