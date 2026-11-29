/**
 * The pre-reader reading gate for interactive steps (CK-21, CK-41).
 *
 * A four-year-old cannot read, so every interactive step must be completable
 * from what the guide says and what the screen shows. In the content shape
 * that means each step names a narration line and a visual target. A blank
 * target handle means the interaction is offered only as a UI string, which is
 * reading-gated and fails.
 *
 * This rule checks presence only. `step-line-unknown` and
 * `step-target-unknown` already report broken references, so re-checking them
 * here would double-report one authoring mistake under two codes.
 */

import type { GuideLine } from '../contract';
import type { ContentIssue, StepContent } from './validateContent';

const isFilled = (text: string): boolean => text.trim() !== '';

/**
 * Reports every step that a pre-reader could not complete unaided.
 *
 * A blank line key still counts as narration when it resolves to authored
 * text: the empty key is `line-id-empty`'s problem, not a missing narration
 * cue. A line key with no authored content is reported by the line rules.
 */
export const validateReadingGate = (
  gameId: string,
  steps: readonly StepContent[],
  lines: Readonly<Record<string, GuideLine>>,
): ContentIssue[] =>
  steps.flatMap((step) => {
    const path = step.id === '' ? 'steps' : `steps.${step.id}`;
    const issues: ContentIssue[] = [];
    const hasNarrationLine = isFilled(step.lineId) || Object.hasOwn(lines, step.lineId);

    if (!hasNarrationLine) {
      issues.push({
        code: 'step-reading-gate',
        message: `Step "${step.id}" has no narration line; a pre-reader cannot be told what to do.`,
        gameId,
        path: `${path}.lineId`,
      });
    }
    if (!isFilled(step.targetId)) {
      issues.push({
        code: 'step-reading-gate',
        message: `Step "${step.id}" has no visual target; it is gated on reading a UI string.`,
        gameId,
        path: `${path}.targetId`,
      });
    }

    return issues;
  });