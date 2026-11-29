import { expect, test, type Page } from '@playwright/test';

import { launchGame, stubSpeech } from '../fixtures';
import { returnHome, tapSplashToHub } from '../support/navigation';
import { auditRequests } from '../support/opsNetwork';
import { loadServiceWorkerControlled } from '../support/opsPwa';

/**
 * Zero runtime network on the production build (CK-9, CK-40).
 *
 * The recorder starts after the hub has settled and the page is controlled by
 * the service worker. From that moment every game chunk and art file must be
 * answered from the worker's precache. Playwright still reports a page request
 * for a worker-served resource, so the assertion is that no HTTP(S) response
 * came from anywhere but the worker (`response.fromServiceWorker()`); blob: and
 * data: URLs are in-page object URLs with no origin. Analytics hosts and
 * beacon requests are rejected outright, whatever serves them.
 */

test.describe.configure({ timeout: 90_000 });

/**
 * Waits until the hub scene has drawn after loading its own assets.
 *
 * Phaser runs a scene's `create` only once every preloaded texture resolved,
 * and the station tweens start inside `create`. Two canvas frames that differ
 * therefore prove the hub's lazy chunk and scene art finished loading, which is
 * the state the zero-network window must start from. Comparing frames is a
 * state wait, unlike the fixed settle it replaces.
 */
const waitForHubScenePaint = async (page: Page): Promise<void> => {
  const canvas = page.locator('[data-testid="hub-canvas"] canvas');
  await expect(canvas).toBeVisible();
  const firstFrame = await canvas.screenshot();

  await expect
    .poll(async () => !(await canvas.screenshot()).equals(firstFrame), {
      message: 'The hub scene never finished loading its own art.',
      timeout: 15_000,
    })
    .toBe(true);
};

test('makes no off-device request from the hub or either game', async ({ page }) => {
  await stubSpeech(page);
  await loadServiceWorkerControlled(page);

  await tapSplashToHub(page);
  // Recording starts only after the hub's lazy chunk and scene art settled, so
  // their own loads are not counted against the zero-network window.
  await waitForHubScenePaint(page);

  const audit = auditRequests(page);
  try {
    await launchGame(page, 'volcano');
    await returnHome(page);
    await launchGame(page, 'teach-cog');
    await returnHome(page);

    // Pending responses become worker-served as they land; poll so a still
    // settling request retries instead of failing on a race.
    await expect
      .poll(() => audit.networkRequests().length, {
        message: 'Every post-load request must be served from the worker cache.',
      })
      .toBe(0);

    const telemetry = audit.telemetryRequests();
    expect(
      telemetry.map((request) => request.url),
      'No analytics or beacon request may be attempted.',
    ).toEqual([]);

    // Guard against a vacuous pass: the games did issue requests, and the
    // worker answered every one of them.
    expect(audit.httpRequests().length).toBeGreaterThan(0);
  } finally {
    audit.stop();
  }
});