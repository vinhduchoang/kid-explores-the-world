import { afterEach, describe, expect, it, vi } from 'vitest';

import type { GameTestAdapter } from '../contract';

/**
 * The bridge registry is the only E2E seam the shell and game host may import
 * (CK-4, CK-17). It must expose nothing in production, use a registered
 * provider/installer only in `VITE_E2E === '1'` builds, and let a later
 * registration replace an earlier one.
 */

type BridgeModule = typeof import('./bridgeRegistry');

const ADAPTER: GameTestAdapter = {
  state: () => ({ step: 'heat' }),
  targetRect: () => null,
  complete: () => undefined,
};

const OTHER_ADAPTER: GameTestAdapter = {
  state: () => ({ step: 'eruption' }),
  targetRect: () => null,
  complete: () => undefined,
};

/** Loads a fresh registry module so per-test callbacks and env flags cannot leak. */
const loadRegistry = async (): Promise<BridgeModule> => {
  vi.resetModules();
  return import('./bridgeRegistry');
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('outside the E2E build', () => {
  it('exposes no host test and never installs the bridge', async () => {
    vi.stubEnv('VITE_E2E', '0');
    const registry = await loadRegistry();
    const installer = vi.fn();
    registry.registerHostTestProvider(() => ADAPTER);
    registry.registerBridgeInstaller(installer);

    expect(registry.getHostTest('volcano')).toBeUndefined();
    registry.installBridgeIfEnabled();
    expect(installer).not.toHaveBeenCalled();
  });
});

describe('inside the E2E build', () => {
  it('returns the registered adapter and runs the installer once per call', async () => {
    vi.stubEnv('VITE_E2E', '1');
    const registry = await loadRegistry();
    const provider = vi.fn(() => ADAPTER);
    const installer = vi.fn();
    registry.registerHostTestProvider(provider);
    registry.registerBridgeInstaller(installer);

    expect(registry.getHostTest('volcano')).toBe(ADAPTER);
    expect(provider).toHaveBeenCalledWith('volcano');

    registry.installBridgeIfEnabled();
    expect(installer).toHaveBeenCalledTimes(1);
  });

  it('returns undefined when no provider is registered', async () => {
    vi.stubEnv('VITE_E2E', '1');
    const registry = await loadRegistry();

    expect(registry.getHostTest('volcano')).toBeUndefined();
    expect(() => registry.installBridgeIfEnabled()).not.toThrow();
  });

  it('re-registration replaces the previous provider and installer', async () => {
    vi.stubEnv('VITE_E2E', '1');
    const registry = await loadRegistry();
    const firstInstaller = vi.fn();
    const secondInstaller = vi.fn();

    registry.registerHostTestProvider(() => ADAPTER);
    registry.registerBridgeInstaller(firstInstaller);
    registry.registerHostTestProvider(() => OTHER_ADAPTER);
    registry.registerBridgeInstaller(secondInstaller);

    expect(registry.getHostTest('volcano')).toBe(OTHER_ADAPTER);
    registry.installBridgeIfEnabled();
    expect(firstInstaller).not.toHaveBeenCalled();
    expect(secondInstaller).toHaveBeenCalledTimes(1);
  });

  it('forwards the game ID so one provider can serve every game', async () => {
    vi.stubEnv('VITE_E2E', '1');
    const registry = await loadRegistry();
    registry.registerHostTestProvider((gameId) =>
      gameId === 'volcano' ? ADAPTER : undefined,
    );

    expect(registry.getHostTest('volcano')).toBe(ADAPTER);
    expect(registry.getHostTest('teach-cog')).toBeUndefined();
  });
});