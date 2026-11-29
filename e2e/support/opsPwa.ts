import type { Page } from '@playwright/test';

/**
 * Service-worker helpers for the operational suite (CK-25, CK-52).
 *
 * The app ships in prompt mode with `clientsClaim: false`, so the first load is
 * never controlled: the worker installs and precaches, and only a second load
 * is served by it. Every offline/network spec needs that exact sequence, so it
 * lives here once instead of being retyped per spec.
 */

/** One manifest as the page observes it, including the served MIME type. */
export type FetchedManifest = {
  status: number;
  contentType: string | null;
  manifest: {
    start_url?: string;
    scope?: string;
    display?: string;
    icons?: Array<{ sizes?: string; src?: string }>;
  };
};

/** Returns the absolute scope of the registered service worker. */
export const registeredServiceWorkerScope = async (page: Page): Promise<string> =>
  page.evaluate(async () => (await navigator.serviceWorker.ready).scope);

/**
 * Loads the app once, waits for the worker to activate, reloads, and waits
 * until that worker controls the page. After this the page is truly offline
 * capable: every shell, hub, and game asset is in the precache.
 */
export const loadServiceWorkerControlled = async (page: Page): Promise<void> => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
};

/**
 * Fetches the web app manifest from inside the page.
 *
 * Running the fetch in the page (not through Playwright's request context)
 * means the service worker answers it, so the same assertion works offline and
 * reports the MIME type the worker cached for installability.
 */
export const fetchManifestThroughPage = async (page: Page): Promise<FetchedManifest> =>
  page.evaluate(async () => {
    const response = await fetch('/manifest.webmanifest');
    return {
      status: response.status,
      contentType: response.headers.get('content-type'),
      manifest: await response.json(),
    };
  });