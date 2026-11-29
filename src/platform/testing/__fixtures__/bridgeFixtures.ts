import { expect, vi } from 'vitest';

import type { SciencePupsBridge } from '../bridge';

/**
 * Shared harness for the bridge unit tests.
 *
 * The bridge installs through module-level registry callbacks, so each test
 * loads a fresh module graph through `loadE2eGraph`; keeping that setup here
 * stops the bridge tests from repeating it and drifting apart.
 */

/** The fresh module graph one bridge test drives. */
export type E2eGraph = {
  registry: typeof import('../bridgeRegistry');
  bridge: typeof import('../bridge');
  store: typeof import('../../../shell/store');
  settings: typeof import('../../storage/settingsStore');
  profile: typeof import('../../storage/profileStore');
};

/** Every hook the installed surface must expose. */
export const BRIDGE_HOOKS: ReadonlyArray<keyof SciencePupsBridge> = [
  'getScreen',
  'getCatalogue',
  'getSettings',
  'getProfile',
  'getBuildStamp',
  'getStorageStatus',
  'getGuideState',
  'getTargetRect',
  'completeGuideStep',
  'forceMountFailureOnce',
  'setNeedRefresh',
  'getGameState',
];

/** Loads one fresh module graph so env flags and bridge state cannot leak. */
export const loadE2eGraph = async (): Promise<E2eGraph> => {
  vi.resetModules();
  const [registry, bridge, store, settings, profile] = await Promise.all([
    import('../bridgeRegistry'),
    import('../bridge'),
    import('../../../shell/store'),
    import('../../storage/settingsStore'),
    import('../../storage/profileStore'),
  ]);
  return { registry, bridge, store, settings, profile };
};

/** Loads the graph with the flag on, registers, and installs the bridge. */
export const installBridge = async (): Promise<{
  graph: E2eGraph;
  api: SciencePupsBridge;
}> => {
  vi.stubEnv('VITE_E2E', '1');
  const graph = await loadE2eGraph();
  graph.bridge.registerBridge();
  graph.registry.installBridgeIfEnabled();

  const api = window.__sciencePups;
  expect(api).toBeDefined();
  return { graph, api: api as SciencePupsBridge };
};

/** Clears the published surface, the DOM, and the console before one test. */
export const resetBridgeSurface = (): void => {
  delete window.__sciencePups;
  document.body.innerHTML = '';
  vi.spyOn(console, 'error').mockImplementation(() => {});
};

/** Restores mocks, env flags, and modules so bridge state cannot leak after a test. */
export const restoreBridgeSurface = (): void => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.resetModules();
  delete window.__sciencePups;
  document.body.innerHTML = '';
};