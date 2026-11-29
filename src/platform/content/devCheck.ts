/**
 * Development-only content check run at boot (BR-14, CK-10).
 *
 * The caller supplies the discovered content as a callback, so this module
 * never imports the registry and cannot create an import cycle. The check is
 * logging-only: a script problem is reported with its game ID while the app
 * keeps running, and production skips it entirely.
 */

import { formatContentIssue, validateAll, type ContentValidationInput } from './validateContent';

/** Supplies the discovered catalogue's content without importing the registry. */
export type ContentSupplier = () => ContentValidationInput;

/**
 * Runs the full content lint during development boot and logs every issue.
 *
 * In production this returns before calling the supplier. In development a
 * failing supplier is reported too: a content check must never take down the
 * app it is checking.
 */
export const runDevContentCheck = (supplyContent: ContentSupplier): void => {
  if (!import.meta.env.DEV) return;

  try {
    for (const issue of validateAll(supplyContent())) {
      console.error(formatContentIssue(issue));
    }
  } catch (error) {
    console.error('[content] dev content check failed:', error);
  }
};