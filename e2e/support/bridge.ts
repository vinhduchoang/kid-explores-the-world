import { expect, type Page } from '@playwright/test';

import type { TargetRect } from '../../src/platform/contract/types';

/**
 * Playwright wrappers over the E2E test bridge (step 20).
 *
 * Every spec reaches canvas state through these helpers instead of hardcoding
 * canvas coordinates or guessing at animation timing. They work only against
 * the `VITE_E2E === '1'` build; `waitForBridge` makes that dependency explicit.
 */

/** Waits until boot has registered and installed `window.__sciencePups`. */
export const waitForBridge = async (page: Page): Promise<void> => {
  await page.waitForFunction(() => typeof window.__sciencePups !== 'undefined');
};

/** Reads one target's viewport rect from the open game; fails when it is absent. */
export const getTargetRect = async (page: Page, id: string): Promise<TargetRect> => {
  const rect = await page.evaluate(
    (targetId) => window.__sciencePups?.getTargetRect(targetId) ?? null,
    id,
  );

  expect(rect, `No target rect was exposed for "${id}".`).not.toBeNull();
  return rect as TargetRect;
};

/** Completes one pending game step by ID, as the guide would. */
export const completeStep = async (page: Page, id: string): Promise<boolean> =>
  page.evaluate((stepId) => window.__sciencePups?.completeGuideStep(stepId) ?? false, id);

/** Reads the JSON snapshot a game publishes through its stable adapter record. */
export const getGameState = async (page: Page, gameId: string): Promise<unknown> =>
  page.evaluate((id) => window.__sciencePups?.getGameState(id) ?? null, gameId);