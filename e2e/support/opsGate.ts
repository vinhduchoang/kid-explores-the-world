import type { Page } from '@playwright/test';

import { DEFAULT_PIN, openParentArea } from './gate';

/**
 * Parent-gate entry for the production preview lanes (CK-17, CK-53).
 *
 * The production bundle has no `window.__sciencePups`, so the bridge helpers
 * cannot be used. The open sequence itself is owned by `gate.ts`; this wrapper
 * only states the lane-specific starting point: the real bundle is already on
 * its clubhouse, so it must not navigate.
 */

/** Opens the parent area from the clubhouse already on screen, without the bridge. */
export const openParentAreaWithoutBridge = (
  page: Page,
  pin: string = DEFAULT_PIN,
): Promise<void> => openParentArea(page, pin, { location: 'already-on-hub' });