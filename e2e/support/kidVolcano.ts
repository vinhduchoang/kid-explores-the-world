import { expect, type Page } from '@playwright/test';

import { HEAT_STEPS } from '../../src/games/volcano/content/steps';
import type { VolcanoTestSnapshot } from '../../src/games/volcano/testAdapter';
import { completeStep, getGameState } from './bridge';
import { openSeededGame, skipOpenWordCard, STEP_TIMEOUT_MS } from './kidFlow';
import { waitForPageValue } from './pollUntil';

/**
 * Volcano Lab flow readers and step drivers (step 24; CK-19, CK-22).
 *
 * The scene exposes its pure state through the bridge. A stage opens exactly
 * one guide prompt at a time and records it in `activeStepIds`, so waiting for
 * that ID is the deterministic moment to drag, tap, or complete a step.
 */

/** Word moments that may block a stage flow; more than one stage carries. */
const MAX_BLOCKING_WORD_CARDS = 8;

/** Reads the live Volcano snapshot, failing loudly when it is not mounted. */
export const volcanoState = async (page: Page): Promise<VolcanoTestSnapshot> => {
  const state = await getGameState(page, 'volcano');
  if (state === null) {
    throw new Error('Volcano Lab is not mounted.');
  }
  return state as VolcanoTestSnapshot;
};

/** Boots a fresh Volcano play on the clubhouse and waits for the scene to play. */
export const openVolcanoLab = async (page: Page): Promise<void> => {
  await openSeededGame(page, 'volcano');
  await expect
    .poll(async () => (await volcanoState(page)).status, { timeout: STEP_TIMEOUT_MS })
    .toBe('playing');
};

/** Waits until a word card or the requested Volcano prompt is on screen. */
const waitForVolcanoStepOrCard = async (
  page: Page,
  stepId: string,
): Promise<'step' | 'card' | null> =>
  waitForPageValue(
    page,
    (id: string) => {
      if (document.querySelector('[data-testid="word-card"]') !== null) {
        return 'card';
      }
      const state = window.__sciencePups?.getGameState('volcano') as {
        activeStepIds?: string[];
      } | null;
      return state?.activeStepIds?.includes(id) === true ? 'step' : false;
    },
    stepId,
    { timeoutMs: STEP_TIMEOUT_MS },
  );

/** Waits for one Volcano prompt, skipping any word moment that blocks it. */
export const waitForVolcanoStep = async (page: Page, stepId: string): Promise<void> => {
  for (let card = 0; card <= MAX_BLOCKING_WORD_CARDS; card += 1) {
    const outcome = await waitForVolcanoStepOrCard(page, stepId);
    if (outcome === null) {
      break;
    }
    if (outcome === 'step') {
      return;
    }
    await skipOpenWordCard(page);
  }
  throw new Error(`Volcano step "${stepId}" never opened.`);
};

/** Completes one pending Volcano step through the bridge and settles it. */
export const completeVolcanoStep = async (page: Page, stepId: string): Promise<void> => {
  await waitForVolcanoStep(page, stepId);

  const completed = await completeStep(page, stepId);
  expect(completed, `The bridge has no Volcano step "${stepId}".`).toBe(true);

  await expect
    .poll(async () => (await volcanoState(page)).activeStepIds.includes(stepId), {
      timeout: STEP_TIMEOUT_MS,
    })
    .toBe(false);
};

/** Completes every heat step through the bridge, in order. */
export const completeHeatStage = async (page: Page): Promise<void> => {
  for (const step of HEAT_STEPS) {
    await completeVolcanoStep(page, step.id);
  }
};