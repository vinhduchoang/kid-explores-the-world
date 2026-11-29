import type { Page, Request, Response } from '@playwright/test';

/**
 * Post-load request recorder for the zero-network and no-network About
 * assertions (CK-9, CK-40, CK-57).
 *
 * Playwright reports a page request even when the service worker answers it
 * from the precache, so "no request events" is not the right assertion. The
 * worker marks its responses: `response.fromServiceWorker()` is true when the
 * bytes never left the device. A request counts as a network request only when
 * it is an HTTP(S) URL whose response was not served by the worker; blob: and
 * data: URLs are in-page object URLs and cannot be network traffic. Analytics
 * hosts and `beacon` requests are reported separately so a spec fails with the
 * reason, not just a count.
 */

/** One request observed after the recorder started. */
export type RecordedRequest = {
  url: string;
  resourceType: string;
};

/** What a spec can ask the recorder; call `stop()` when the window ends. */
export type RequestAudit = {
  /** Every HTTP(S) page request in the window. */
  httpRequests: () => RecordedRequest[];
  /** HTTP(S) requests the service worker did not answer from its cache. */
  networkRequests: () => RecordedRequest[];
  /** Analytics-style URLs or beacon requests, whatever served them. */
  telemetryRequests: () => RecordedRequest[];
  stop: () => void;
};

const HTTP_URL = /^https?:/i;

/** Hosts and paths that would indicate telemetry if they ever appeared. */
const TELEMETRY_PATTERN =
  /(google-analytics|googletagmanager|doubleclick|segment\.io|sentry|mixpanel|amplitude|beacon)/i;

/** Starts recording page requests and the worker flag of their responses. */
export const auditRequests = (page: Page): RequestAudit => {
  const requests: RecordedRequest[] = [];
  const servedByServiceWorker = new Map<string, boolean>();

  const onRequest = (request: Request): void => {
    requests.push({ url: request.url(), resourceType: request.resourceType() });
  };
  const onResponse = (response: Response): void => {
    servedByServiceWorker.set(response.url(), response.fromServiceWorker());
  };

  page.on('request', onRequest);
  page.on('response', onResponse);

  const httpRequests = (): RecordedRequest[] =>
    requests.filter((request) => HTTP_URL.test(request.url));

  return {
    httpRequests,
    networkRequests: () =>
      httpRequests().filter(
        (request) => servedByServiceWorker.get(request.url) !== true,
      ),
    telemetryRequests: () =>
      requests.filter(
        (request) =>
          TELEMETRY_PATTERN.test(request.url) || request.resourceType === 'beacon',
      ),
    stop: () => {
      page.off('request', onRequest);
      page.off('response', onResponse);
    },
  };
};