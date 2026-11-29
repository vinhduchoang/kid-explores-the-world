import type { Page } from '@playwright/test';

import { openParentArea } from './gate';

/**
 * The stored-credential parent-area opener shared by every bridge lane (CK-17).
 *
 * Unlike `openParentArea`'s default navigation, this never re-navigates: it is
 * the only safe way to open the gated area after a spec has set in-memory state
 * that a page load would reset (the waiting-update flag), or while a request
 * recorder runs.
 */

/**
 * Opens the parent area on the already-open clubhouse with a stored PIN.
 *
 * The pad must verify the stored credential; a `set` pad would mean the seeded
 * PIN did not hydrate and fails here.
 */
export const unlockParentArea = async (page: Page, pin: string): Promise<void> => {
  await openParentArea(page, pin, {
    location: 'already-on-hub',
    expectedPadMode: 'verify',
  });
};