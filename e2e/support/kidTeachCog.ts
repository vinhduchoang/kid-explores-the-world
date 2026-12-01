import { expect, type Page } from '@playwright/test';

import type { TeachPhase } from '../../src/games/teach-cog/logic';
import type { TeachTestState } from '../../src/games/teach-cog/scenes/testAccess';
import { completeStep, getTargetRect, readGameState } from './bridge';
import { skipOpenWordCard, STEP_TIMEOUT_MS } from './kidFlow';
import { mouseTap, nextFrame } from './kidInput';
import { dragWithMouse } from './pointerDrag';
import { retryUntil, waitForPageCondition } from './pollUntil';

/**
 * Teach Cog flow readers and step drivers (step 24; CK-19, CK-23).
 *
 * The lesson is drag-only and phase-based: `activeTargetId` names the next toy
 * or the correction probe, while each accepted drop opens a word moment. A
 * real drag is retried only when the prompt was not open yet; a bridge
 * completion is retried the same way, so neither path hides a real failure.
 */

/** Attempts before a step is declared unreachable. */
const STEP_ATTEMPTS = 6;

/** How long one drop or completion gets to move the state. */
const RECORD_TIMEOUT_MS = 2_500;

/** Reads the live Teach Cog snapshot, failing loudly when it is not mounted. */
export const teachState = (page: Page): Promise<TeachTestState> =>
  readGameState<TeachTestState>(page, 'teach-cog', 'Teach Cog');

/** Waits until the lesson reaches one phase; false when it times out. */
const waitForPhase = async (
  page: Page,
  phase: TeachPhase,
  timeoutMs: number,
): Promise<boolean> =>
  waitForPageCondition(
    page,
    (expected: string) => {
      const state = window.__sciencePups?.getGameState('teach-cog') as {
        phase?: string;
      } | null;
      return state?.phase === expected;
    },
    phase,
    { timeoutMs },
  );

/** Waits until the lesson reaches one phase. */
export const waitForTeachPhase = async (page: Page, phase: TeachPhase): Promise<void> => {
  expect(
    await waitForPhase(page, phase, STEP_TIMEOUT_MS),
    `Teach Cog never reached the "${phase}" phase.`,
  ).toBe(true);
};

/** Waits for at least `minimum` recorded examples; false when it times out. */
const waitForExampleCount = async (
  page: Page,
  minimum: number,
  timeoutMs: number,
): Promise<boolean> =>
  waitForPageCondition(
    page,
    (count: number) => {
      const state = window.__sciencePups?.getGameState('teach-cog') as {
        exampleCount?: number;
      } | null;
      return (state?.exampleCount ?? 0) >= count;
    },
    minimum,
    { timeoutMs },
  );

/** Waits for the corrected lesson to complete; false when it times out. */
const waitForTeachCompletion = async (page: Page, timeoutMs: number): Promise<boolean> =>
  waitForPageCondition(
    page,
    () => {
      const state = window.__sciencePups?.getGameState('teach-cog') as {
        completed?: boolean;
      } | null;
      return state?.completed === true;
    },
    undefined,
    { timeoutMs },
  );

/** Drags one teach toy into its bin, retrying only while the prompt is closed. */
export const dragTeachToy = async (
  page: Page,
  toyId: string,
  binId: string,
  options: { startPoint?: { x: number; y: number } } = {},
): Promise<void> =>
  retryUntil(
    async () => {
      const before = (await teachState(page)).exampleCount;
      await skipOpenWordCard(page);
      await nextFrame(page);

      await dragWithMouse(page, await getTargetRect(page, toyId), await getTargetRect(page, binId), {
        startPoint: options.startPoint,
      });
      return waitForExampleCount(page, before + 1, RECORD_TIMEOUT_MS);
    },
    {
      attempts: STEP_ATTEMPTS,
      failureMessage: `Teach Cog did not record a drop for "${toyId}".`,
    },
  );

/** Completes one teach step through the bridge, retrying while it is not open. */
export const completeTeachToy = async (page: Page, toyId: string): Promise<void> =>
  retryUntil(
    async () => {
      await skipOpenWordCard(page);
      await nextFrame(page);

      const before = (await teachState(page)).exampleCount;
      await completeStep(page, toyId);
      return waitForExampleCount(page, before + 1, RECORD_TIMEOUT_MS);
    },
    {
      attempts: STEP_ATTEMPTS,
      failureMessage: `Teach Cog did not accept "${toyId}" through the bridge.`,
    },
  );

/** Drags the probe into the red bin, retrying only while the prompt is closed. */
export const dragTeachCorrection = async (page: Page): Promise<void> =>
  retryUntil(
    async () => {
      await skipOpenWordCard(page);
      await nextFrame(page);

      await dragWithMouse(
        page,
        await getTargetRect(page, 'guess-toy'),
        await getTargetRect(page, 'bin-red'),
      );
      return waitForTeachCompletion(page, RECORD_TIMEOUT_MS);
    },
    {
      attempts: STEP_ATTEMPTS,
      failureMessage: 'Teach Cog did not accept the correction drag.',
    },
  );

/** Completes the correction through the bridge, retrying while it is not open. */
export const completeTeachCorrection = async (page: Page): Promise<void> =>
  retryUntil(
    async () => {
      await skipOpenWordCard(page);
      await nextFrame(page);

      await completeStep(page, 'correct-toy');
      return waitForTeachCompletion(page, RECORD_TIMEOUT_MS);
    },
    {
      attempts: STEP_ATTEMPTS,
      failureMessage: 'Teach Cog did not complete the correction through the bridge.',
    },
  );

/**
 * Taps the replay star and waits for a fresh lesson.
 *
 * The star pops in with a short reveal tween, and a tap that lands before the
 * scene's input pass for that frame can be missed. Retrying the same real tap
 * keeps the interaction honest while tolerating the reveal timing.
 */
export const tapReplayStar = async (
  page: Page,
  point?: { x: number; y: number },
): Promise<void> =>
  retryUntil(
    async () => {
      const rect = await getTargetRect(page, 'replay');
      await mouseTap(page, rect, point);
      if (await waitForPhase(page, 'teach', RECORD_TIMEOUT_MS)) {
        return true;
      }
      await nextFrame(page);
      return false;
    },
    {
      attempts: STEP_ATTEMPTS,
      failureMessage: 'The replay star did not restart Teach Cog.',
    },
  );