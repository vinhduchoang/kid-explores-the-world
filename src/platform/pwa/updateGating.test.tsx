import { act, fireEvent, render, renderHook, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createModuleHarness } from '../../shell/__fixtures__/gameHostFixtures';
import { renderGameScreenWithModule } from '../../shell/__fixtures__/gameScreenFixtures';
import { AboutTab } from '../../shell/parent/AboutTab';
import { shellStore } from '../../shell/store';
import {
  resetPwaRegister,
  simulatePwaNeedRefresh,
  simulatePwaRegistered,
  updateServiceWorkerCalls,
} from '../../test/pwaRegisterStub';
import { readSource } from '../../test/repoFile';
import { createMemoryBackend } from '../storage/backend';
import { createDefaultSettings } from '../storage/defaults';
import { createSettingsStorage } from '../storage/namespace';
import { bindSettingsStorage, settingsStore } from '../storage/settingsStore';
import { PwaUpdateProvider } from './PwaUpdateProvider';
import { PwaUpdateStatus } from './PwaUpdateStatus';
import { usePwaUpdate } from './usePwaUpdate';

/**
 * Where an update may be offered and how it is applied (CK-25, CK-54; BR-18,
 * BR-22; design §14.8).
 *
 * The actionable control exists only in the About version section. A mounted
 * game, the hub, and the splash carry no update surface at all, so an update
 * can never be applied or reload the app during play. Applying is the parent's
 * explicit action, exactly once; declining leaves the update waiting.
 */

const renderStatus = (): ReturnType<typeof render> =>
  render(
    <PwaUpdateProvider>
      <PwaUpdateStatus />
    </PwaUpdateProvider>,
  );

/** Makes both the real hook and the shell store report a waiting update. */
const showWaitingUpdate = (): void => {
  act(() => {
    shellStore.getState().setNeedRefresh(true);
    simulatePwaNeedRefresh();
  });
};

beforeEach(() => {
  resetPwaRegister();
  shellStore.setState(shellStore.getInitialState(), true);
  bindSettingsStorage(createSettingsStorage(createMemoryBackend()));
  settingsStore.getState().hydrate(createDefaultSettings());
});

afterEach(() => {
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

describe('rendering locations', () => {
  it('mounts the actionable status inside the About version section', () => {
    const view = render(
      <PwaUpdateProvider>
        <AboutTab />
      </PwaUpdateProvider>,
    );

    const versionBody = view.getByTestId('about-section-version-body');
    expect(within(versionBody).getByTestId('pwa-update-status')).toBeInTheDocument();
  });

  it('renders no update surface while a game is mounted', () => {
    const { view } = renderGameScreenWithModule(createModuleHarness());

    act(() => shellStore.getState().setNeedRefresh(true));

    expect(view.queryByTestId('pwa-update-status')).toBeNull();
    expect(view.queryByTestId('update-available-banner')).toBeNull();
    expect(view.queryByTestId('pwa-apply-update')).toBeNull();
  });

  it('keeps play screens free of every update import', () => {
    for (const file of [
      'src/shell/GameScreen.tsx',
      'src/hub/HubScreen.tsx',
      'src/shell/SplashScreen.tsx',
    ]) {
      expect(readSource(file), file).not.toMatch(
        /AboutTab|PwaUpdateStatus|UpdateAvailableBanner|usePwaUpdate/,
      );
    }
    expect(readSource('src/shell/parent/AboutTab.tsx')).toContain('PwaUpdateStatus');
    expect(readSource('src/shell/parent/GamesTab.tsx')).toContain('UpdateAvailableBanner');
  });
});

describe('parent-controlled apply', () => {
  it('never applies on mount, game entry, or hub navigation', () => {
    render(
      <PwaUpdateProvider>
        <PwaUpdateStatus />
      </PwaUpdateProvider>,
    );
    expect(updateServiceWorkerCalls).toEqual([]);

    act(() => shellStore.getState().goHub());
    act(() => shellStore.setState({ screen: 'game', currentGameId: 'volcano' }));
    act(() => shellStore.getState().goHub());

    expect(updateServiceWorkerCalls).toEqual([]);
  });

  it('applies exactly once when the parent confirms', () => {
    const view = renderStatus();
    showWaitingUpdate();

    fireEvent.click(view.getByTestId('pwa-apply-update'));
    fireEvent.click(view.getByTestId('pwa-apply-update'));

    expect(updateServiceWorkerCalls).toEqual([true]);
  });

  it('leaves the update waiting and the version unchanged when declined', () => {
    const view = renderStatus();
    showWaitingUpdate();
    const runningVersion = view.getByTestId('pwa-running-version').textContent;

    fireEvent.click(view.getByTestId('pwa-decline-update'));

    expect(updateServiceWorkerCalls).toEqual([]);
    expect(shellStore.getState().needRefresh).toBe(true);
    expect(view.getByTestId('pwa-update-available')).toBeInTheDocument();
    expect(view.getByTestId('pwa-running-version').textContent).toBe(runningVersion);
  });
});

describe('local update check metadata', () => {
  it('records the check time in settings when registration completes', async () => {
    const backend = createMemoryBackend();
    bindSettingsStorage(createSettingsStorage(backend));
    settingsStore.getState().hydrate(createDefaultSettings());
    render(
      <PwaUpdateProvider>
        <PwaUpdateStatus />
      </PwaUpdateProvider>,
    );

    act(() => simulatePwaRegistered());

    await waitFor(() =>
      expect(settingsStore.getState().lastUpdateCheckAt).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
      ),
    );
    const recorded = settingsStore.getState().lastUpdateCheckAt;
    await waitFor(async () => {
      await expect(backend.get('settings:lastUpdateCheckAt')).resolves.toBe(recorded);
    });
  });
});

describe('service-worker state', () => {
  it('moves from registering to active to waiting', () => {
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {},
    });
    const { result } = renderHook(() => usePwaUpdate());
    expect(result.current.swState).toBe('registering');

    act(() => simulatePwaRegistered());
    expect(result.current.swState).toBe('active');

    act(() => shellStore.getState().setNeedRefresh(true));
    expect(result.current.swState).toBe('waiting');
  });
});