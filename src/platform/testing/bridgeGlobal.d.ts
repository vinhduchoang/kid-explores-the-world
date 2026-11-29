/**
 * Global typing for the E2E automation surface (step 20).
 *
 * `main.tsx` imports `bridge.ts` only in the `VITE_E2E === '1'` build, and boot
 * installs the object through the step-14 registry. Declaring the property as
 * optional keeps non-E2E builds honest: production code must never read it
 * without proving the E2E build first.
 */

import type { SciencePupsBridge } from './bridgeTypes';

declare global {
  interface Window {
    /** Present only in `VITE_E2E === '1'` builds, after boot installs it. */
    __sciencePups?: SciencePupsBridge;
  }
}