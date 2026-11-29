import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { GameTestAdapter } from '../contract';
import {
  BRIDGE_HOOKS,
  installBridge,
  loadE2eGraph,
  resetBridgeSurface,
  restoreBridgeSurface,
} from './__fixtures__/bridgeFixtures';

/**
 * The E2E automation surface (step 20; CK-4, CK-8, CK-17): flag-gated, one
 * stable adapter record per game, diagnostics answered without touching storage.
 */

beforeEach(resetBridgeSurface);

afterEach(restoreBridgeSurface);

describe('outside the E2E build', () => {
  it('registers nothing and never publishes the bridge', async () => {
    vi.stubEnv('VITE_E2E', '0');
    const graph = await loadE2eGraph();

    graph.bridge.registerBridge();
    graph.registry.installBridgeIfEnabled();

    expect(window.__sciencePups).toBeUndefined();
    expect(graph.registry.getHostTest('volcano')).toBeUndefined();
  });
});

describe('inside the E2E build', () => {
  it('installs every documented hook after registration', async () => {
    const { api } = await installBridge();

    for (const hook of BRIDGE_HOOKS) {
      expect(api[hook], hook).toBeTypeOf('function');
    }
  });

  it('returns the five read-only build-stamp fields', async () => {
    const { api } = await installBridge();
    const stamp = api.getBuildStamp();

    expect(Object.keys(stamp).toSorted()).toEqual([
      'appVersion',
      'buildTime',
      'environment',
      'gitSha',
      'schemaVersion',
    ]);
    expect(stamp).toEqual({
      appVersion: __APP_VERSION__,
      gitSha: __GIT_SHA__,
      buildTime: __BUILD_TIME__,
      schemaVersion: __SCHEMA_VERSION__,
      environment: __BUILD_ENV__,
    });
  });

  it('reports storage kind and persistence from boot state without touching storage', async () => {
    const { graph, api } = await installBridge();
    graph.settings.settingsStore.getState().setStorageWarning(true);
    graph.store.shellStore.setState({ storagePersistence: 'denied' });
    const open = vi.spyOn(globalThis.indexedDB, 'open');

    expect(api.getStorageStatus()).toEqual({ kind: 'memory', persistence: 'denied' });
    expect(open).not.toHaveBeenCalled();

    graph.settings.settingsStore.getState().setStorageWarning(false);
    expect(api.getStorageStatus()).toEqual({ kind: 'indexeddb', persistence: 'denied' });
  });

  it('writes needRefresh on the shell store', async () => {
    const { graph, api } = await installBridge();

    expect(graph.store.shellStore.getState().needRefresh).toBe(false);
    api.setNeedRefresh(true);
    expect(graph.store.shellStore.getState().needRefresh).toBe(true);
    api.setNeedRefresh(false);
    expect(graph.store.shellStore.getState().needRefresh).toBe(false);
  });

  it('fails exactly the next mount request and then clears', async () => {
    const { graph, api } = await installBridge();
    const stable = graph.registry.getHostTest('volcano');
    expect(stable).toBeDefined();

    api.forceMountFailureOnce('volcano');
    expect(() => graph.registry.getHostTest('volcano')).toThrow('Forced mount failure');

    expect(graph.registry.getHostTest('volcano')).toBe(stable);
    expect(graph.registry.getHostTest('teach-cog')).toBeDefined();
  });

  it('shares one stable adapter record between the host and getGameState', async () => {
    const { graph, api } = await installBridge();
    const adapter = graph.registry.getHostTest('volcano') as GameTestAdapter;
    expect(graph.registry.getHostTest('volcano')).toBe(adapter);
    expect(api.getGameState('volcano')).toBeNull();

    adapter.state = () => ({ step: 'heat' });
    adapter.targetRect = (id) => (id === 'stone' ? { x: 1, y: 2, width: 3, height: 4 } : null);
    const completed: string[] = [];
    adapter.complete = (id) => {
      completed.push(id);
    };

    graph.store.shellStore.setState({ currentGameId: 'volcano' });
    expect(api.getGameState('volcano')).toEqual({ step: 'heat' });
    expect(api.getTargetRect('stone')).toEqual({ x: 1, y: 2, width: 3, height: 4 });
    expect(api.completeGuideStep('stone')).toBe(true);
    expect(completed).toEqual(['stone']);

    graph.store.shellStore.setState({ currentGameId: null });
    expect(api.getTargetRect('stone')).toBeNull();
    expect(api.completeGuideStep('stone')).toBe(false);
  });

  it('reads the rendered guide cues and returns detached store snapshots', async () => {
    const { graph, api } = await installBridge();

    document.body.innerHTML = [
      '<div data-testid="guide-bubble">',
      '<span data-testid="bilingual-display">Tap the stone</span>',
      '<span data-testid="bilingual-mother">Chạm vào đá</span>',
      '</div>',
      '<div data-testid="guide-pulse"></div>',
    ].join('');
    expect(api.getGuideState()).toEqual({
      line: { display: 'Tap the stone', mother: 'Chạm vào đá' },
      pulsing: true,
      ghostHand: false,
      cheered: false,
    });

    api.getSettings().displayLanguage = 'vi';
    expect(graph.settings.settingsStore.getState().settings.displayLanguage).toBe('en');
    api.getProfile().enabledGameIds.push('mutated');
    expect(graph.profile.profileStore.getState().profile.enabledGameIds).toEqual([]);
    api.getCatalogue()[0].title.display = 'mutated';
    expect(api.getCatalogue()[0].title.display).not.toBe('mutated');
  });
});
