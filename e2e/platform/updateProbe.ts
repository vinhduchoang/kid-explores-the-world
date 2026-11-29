import type { Page } from '@playwright/test';

/**
 * Observability for the parent-confirmed update path (step 23; CK-25, CK-54).
 *
 * A real browser only has a `registration.waiting` worker when a newer build
 * was deployed, which a local test cannot produce. This probe shadows the
 * `waiting` getter with an opt-in fake whose `postMessage` counts SKIP_WAITING
 * messages, so the spec can prove the shipped `updateServiceWorker` path ran
 * exactly once on confirmation instead of asserting an invisible no-op.
 *
 * The probe also exposes a page marker: a reload clears it, which proves no
 * auto-reload happened while an update was waiting.
 */

declare global {
  interface Window {
    /** Installed before app scripts by `installUpdateProbe`. */
    sciencePupsUpdateProbe?: {
      /** Enables the counting fake; call it after the app has registered. */
      installWaitingWorker: () => void;
      /** How many times the app posted SKIP_WAITING to the fake worker. */
      skipWaitingMessages: () => number;
    };
    /** Cleared by any page reload; specs use it to detect an auto-reload. */
    sciencePupsPageMarker?: string;
  }
}

/** Installs the probe; must run before the first navigation. */
export const installUpdateProbe = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    let waitingWorker: { postMessage: () => void } | null = null;
    let skipWaitingMessages = 0;

    const prototype = ServiceWorkerRegistration.prototype;
    const realWaiting = Object.getOwnPropertyDescriptor(prototype, 'waiting')?.get;

    // The fake stays inert until a spec enables it, so registration-time
    // workbox checks still see the real (absent) waiting worker.
    Object.defineProperty(prototype, 'waiting', {
      configurable: true,
      get(this: ServiceWorkerRegistration) {
        return waitingWorker ?? realWaiting?.call(this) ?? null;
      },
    });

    window.sciencePupsUpdateProbe = {
      installWaitingWorker: () => {
        waitingWorker = {
          postMessage: () => {
            skipWaitingMessages += 1;
          },
        };
      },
      skipWaitingMessages: () => skipWaitingMessages,
    };
  });
};

/** Enables the counting fake waiting worker for the next confirmation. */
export const installFakeWaitingWorker = (page: Page): Promise<void> =>
  page.evaluate(() => window.sciencePupsUpdateProbe?.installWaitingWorker());

/** How many SKIP_WAITING messages the app posted to the fake worker. */
export const skipWaitingMessageCount = (page: Page): Promise<number> =>
  page.evaluate(() => window.sciencePupsUpdateProbe?.skipWaitingMessages() ?? 0);

/** Marks this page load; a reload loses the marker. */
export const markPageLoad = (page: Page): Promise<void> =>
  page.evaluate(() => {
    window.sciencePupsPageMarker = 'alive';
  });

/** Reads the marker; `undefined` means the page reloaded since the mark. */
export const pageMarker = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => window.sciencePupsPageMarker);