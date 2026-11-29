/**
 * Per-rule content checks behind the public validator (BR-13, BR-14, CK-10).
 *
 * This module owns the line, step, and target-word rules;
 * `validateContent.ts` owns the exported shapes and the aggregate entry point.
 * Both stay pure: no React, Phaser, Zustand, IndexedDB, DOM, or network.
 */

import type { GameManifest, GuideLine, WordEntry } from '../contract';
import { findDuplicateWordIds, WORD_ENTRIES } from './lexicon/index';
import type {
  ContentIssue,
  ContentIssueCode,
  GameContent,
  StepAction,
  StepContent,
} from './validateContent';
import { findDuplicateValues, TARGET_WORD_MAX, TARGET_WORD_MIN } from './wordRules';

/** The action vocabulary a step may use; anything else is a script bug. */
const STEP_ACTIONS: readonly StepAction[] = ['tap', 'drag', 'hold'];

const issue = (
  code: ContentIssueCode,
  message: string,
  gameId?: string,
  path?: string,
): ContentIssue => ({ code, message, gameId, path });

const isFilled = (text: string): boolean => text.trim() !== '';

/**
 * Checks one game's keyed lines: non-empty keys, bilingual completeness,
 * complete optional helper/repeat text, and key-word resolution.
 *
 * `lexicon` defaults to the shared bank so a game's content test can call
 * `validateLines(gameId, lines)`; the aggregate validator injects the bank it
 * validates target words against, keeping both checks on one source.
 */
export const validateLines = (
  gameId: string,
  lines: Readonly<Record<string, GuideLine>>,
  lexicon: readonly WordEntry[] = WORD_ENTRIES,
): ContentIssue[] => {
  const issues: ContentIssue[] = [];
  const wordIds = new Set(lexicon.map((entry) => entry.id));

  for (const [lineId, line] of Object.entries(lines)) {
    const path = `lines.${lineId}`;

    if (!isFilled(lineId)) {
      issues.push(issue('line-id-empty', 'Every line needs a non-empty key.', gameId, 'lines'));
    }
    if (!isFilled(line.display)) {
      issues.push(issue('line-display-missing', `Line "${lineId}" needs display text.`, gameId, `${path}.display`));
    }
    if (!isFilled(line.mother)) {
      issues.push(issue('line-mother-missing', `Line "${lineId}" needs mother text.`, gameId, `${path}.mother`));
    }
    if (line.helper !== undefined && !isFilled(line.helper)) {
      issues.push(issue('line-helper-empty', `Line "${lineId}" has an empty helper; omit it.`, gameId, `${path}.helper`));
    }

    if (line.repeat !== undefined) {
      const missing = [
        ...(isFilled(line.repeat.display) ? [] : ['display']),
        ...(isFilled(line.repeat.mother) ? [] : ['mother']),
      ];
      if (missing.length > 0) {
        issues.push(issue('line-repeat-incomplete', `Line "${lineId}" repeat needs ${missing.join(' and ')}.`, gameId, `${path}.repeat`));
      }
    }

    for (const wordId of line.keyWords ?? []) {
      if (!wordIds.has(wordId)) {
        issues.push(issue('line-key-word-unknown', `Line "${lineId}" has unknown key word "${wordId}".`, gameId, `${path}.keyWords`));
      }
    }
  }

  return issues;
};

/**
 * Checks one game's guide steps: unique IDs, resolvable line and target
 * references, and an allowed action.
 */
export const validateSteps = (
  gameId: string,
  steps: readonly StepContent[],
  lines: Readonly<Record<string, GuideLine>>,
  targetIds: readonly string[],
): ContentIssue[] => {
  const issues: ContentIssue[] = [];
  const seenStepIds = new Set<string>();
  const declaredTargetIds = new Set(targetIds);

  steps.forEach((step, index) => {
    const path = step.id === '' ? `steps[${index}]` : `steps.${step.id}`;

    if (seenStepIds.has(step.id)) {
      issues.push(issue('step-id-duplicate', `Step ID "${step.id}" is duplicated.`, gameId, path));
    }
    seenStepIds.add(step.id);

    if (!Object.hasOwn(lines, step.lineId)) {
      issues.push(issue('step-line-unknown', `Step "${step.id}" uses unknown line "${step.lineId}".`, gameId, `${path}.lineId`));
    }
    if (!declaredTargetIds.has(step.targetId)) {
      issues.push(issue('step-target-unknown', `Step "${step.id}" uses undeclared target "${step.targetId}".`, gameId, `${path}.targetId`));
    }
    if (!STEP_ACTIONS.includes(step.action)) {
      issues.push(issue('step-action-invalid', `Step "${step.id}" has invalid action "${step.action}".`, gameId, `${path}.action`));
    }
  });

  return issues;
};

/**
 * Enforces BR-13 for one game: six to eight declared target words, no
 * duplicates within the game, and every ID present in the lexicon.
 */
export const validateTargetWords = (
  manifest: GameManifest,
  lexicon: readonly WordEntry[],
): ContentIssue[] => {
  const issues: ContentIssue[] = [];
  const { id: gameId, targetWordIds } = manifest;
  const wordIds = new Set(lexicon.map((entry) => entry.id));
  const countPath = 'manifest.targetWordIds';

  if (targetWordIds.length < TARGET_WORD_MIN || targetWordIds.length > TARGET_WORD_MAX) {
    issues.push(issue('target-word-count', `Game "${gameId}" declares ${targetWordIds.length} target words; expected 6-8.`, gameId, countPath));
  }
  for (const wordId of findDuplicateValues(targetWordIds)) {
    issues.push(issue('target-word-duplicate', `Game "${gameId}" repeats target word "${wordId}".`, gameId, countPath));
  }
  for (const wordId of targetWordIds) {
    if (!wordIds.has(wordId)) {
      issues.push(issue('target-word-unknown', `Game "${gameId}" has unknown target word "${wordId}".`, gameId, countPath));
    }
  }

  return issues;
};

/** Re-checks the lexicon defensively; the bank itself rejects duplicates in dev. */
export const validateLexicon = (lexicon: readonly WordEntry[]): ContentIssue[] =>
  findDuplicateWordIds(lexicon).map((wordId) =>
    issue('lexicon-word-duplicate', `Lexicon word ID "${wordId}" is duplicated.`, undefined, `lexicon.${wordId}`),
  );

/**
 * Detects a line key declared twice for one game. A single keyed record cannot
 * repeat a key, so this covers a game that splits its content across modules
 * and would otherwise silently overwrite lines when merged. Line IDs are
 * per-game keys, so the same key in two different games is valid.
 */
export const validateDuplicateLineIds = (contents: readonly GameContent[]): ContentIssue[] => {
  const issues: ContentIssue[] = [];
  const seenByGame = new Map<string, Set<string>>();
  const reported = new Set<string>();

  for (const content of contents) {
    const seen = seenByGame.get(content.gameId) ?? new Set<string>();
    seenByGame.set(content.gameId, seen);

    for (const lineId of Object.keys(content.lines)) {
      const key = `${content.gameId}:${lineId}`;
      if (seen.has(lineId) && !reported.has(key)) {
        reported.add(key);
        issues.push(issue('line-id-duplicate', `Line "${lineId}" is duplicated in "${content.gameId}".`, content.gameId, `lines.${lineId}`));
      }
      seen.add(lineId);
    }
  }

  return issues;
};