import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './styles/global.css';
import { AppProviders } from './shell/AppProviders';
import { Shell } from './shell/Shell';

/**
 * Browser entry point.
 *
 * The shell owns the splash/hub/game/parent screen machine and starts its boot
 * pipeline inside `AppProviders`; StrictMode double effects are absorbed by
 * the memoized boot. In the E2E-mode build only, the Playwright bridge is
 * registered before React renders so the shell's boot install can publish it.
 */

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Science Pups could not start: index.html is missing #root.');
}

/**
 * Registers the E2E bridge, then renders the app.
 *
 * The guard is a compile-time flag: production builds replace it with `'0'`, so
 * the dynamic import is dead code and `bridge.ts` never enters the bundle. The
 * registration must finish before render because boot (inside `AppProviders`)
 * calls `installBridgeIfEnabled()` and expects both callbacks to be present.
 */
const renderApp = async (): Promise<void> => {
  if (import.meta.env.VITE_E2E === '1') {
    const { registerBridge } = await import('./platform/testing/bridge');
    registerBridge();
  }

  createRoot(rootElement).render(
    <StrictMode>
      <AppProviders>
        <Shell />
      </AppProviders>
    </StrictMode>,
  );
};

void renderApp();