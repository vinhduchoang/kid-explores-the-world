import { act, fireEvent, render, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SYNTHETIC_CATALOGUE } from '../../shell/parent/__fixtures__/syntheticCatalogue';
import { GamesTab } from '../../shell/parent/GamesTab';
import { shellStore } from '../../shell/store';
import {
  failNextUpdateServiceWorker,
  resetPwaRegister,
  simulatePwaNeedRefresh,
  simulatePwaOfflineReady,
  simulatePwaRegistered,
  updateServiceWorkerCalls,
} from '../../test/pwaRegisterStub';
import { readBuildStamp } from '../build/buildStamp';
import {
  pwaDeclined,
  pwaOfflineReady,
  pwaUpdateRecommended,
  pwaUpToDate,
  updateAvailableBanner,
} from '../content/ui-strings';
import { PwaUpdateProvider } from './PwaUpdateProvider';
import { PwaUpdateStatus } from './PwaUpdateStatus';

/**
 * The About update status and the Games banner (CK-25, CK-54; design §14.8).
 *
 * The parent sees the running build, whether a newer build is waiting, since
 * when, and an explicit apply action. Declining keeps the current version and
 * the waiting indicator. The Games banner is text only. Neither surface makes
 * a network request; the service worker owns the only update check.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

const renderStatus = (): ReturnType<typeof render> =>
  render(
    <PwaUpdateProvider>
      <PwaUpdateStatus />
    </PwaUpdateProvider>,
  );

const showWaitingUpdate = (): void => {
  act(() => {
    shellStore.getState().setNeedRefresh(true);
    simulatePwaNeedRefresh();
  });
};

beforeEach(() => {
  resetPwaRegister();
  shellStore.setState(shellStore.getInitialState(), true);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('running version', () => {
  it('shows the version from the build stamp and the current-version line', () => {
    const view = renderStatus();

    expect(view.getByTestId('pwa-running-version')).toHaveTextContent(
      readBuildStamp().appVersion,
    );
    expect(view.getByTestId('pwa-update-current')).toHaveTextContent(pwaUpToDate.display);
    expect(view.queryByTestId('pwa-apply-update')).toBeNull();
  });
});

describe('waiting update', () => {
  it('shows the indicator, the available-since line, and the apply control', () => {
    const view = renderStatus();
    showWaitingUpdate();

    expect(view.getByTestId('pwa-update-available')).toBeInTheDocument();
    const since = view.getByTestId('pwa-update-available-since');
    const timestamp = since.querySelector('time');
    expect(timestamp).not.toBeNull();
    expect(Number.isNaN(Date.parse(timestamp?.getAttribute('dateTime') ?? ''))).toBe(false);
    expect(view.getByTestId('pwa-apply-update')).toBeInTheDocument();
    expect(view.getByTestId('pwa-decline-update')).toBeInTheDocument();
  });

  it('applies exactly once on confirmation and keeps the running version', () => {
    const view = renderStatus();
    showWaitingUpdate();
    const runningVersion = view.getByTestId('pwa-running-version').textContent;

    fireEvent.click(view.getByTestId('pwa-apply-update'));
    fireEvent.click(view.getByTestId('pwa-apply-update'));

    expect(updateServiceWorkerCalls).toEqual([true]);
    expect(view.getByTestId('pwa-running-version').textContent).toBe(runningVersion);
  });

  it('declining keeps the indicator and shows the later-update hint', () => {
    const view = renderStatus();
    showWaitingUpdate();

    fireEvent.click(view.getByTestId('pwa-decline-update'));

    expect(updateServiceWorkerCalls).toEqual([]);
    expect(view.getByTestId('pwa-update-available')).toBeInTheDocument();
    expect(view.getByTestId('pwa-apply-update')).toBeInTheDocument();
    expect(view.getByText(pwaDeclined.display)).toBeInTheDocument();
  });

  it('keeps the update available and reports a failed apply', async () => {
    const view = renderStatus();
    showWaitingUpdate();
    failNextUpdateServiceWorker();

    fireEvent.click(view.getByTestId('pwa-apply-update'));

    await waitFor(() => expect(view.getByTestId('pwa-update-failed')).toBeInTheDocument());
    expect(view.getByTestId('pwa-apply-update')).not.toBeDisabled();
    expect(view.getByTestId('pwa-update-available')).toBeInTheDocument();
    expect(updateServiceWorkerCalls).toEqual([true]);
  });

  it('labels a long-waiting update as recommended without applying it', () => {
    const now = Date.parse('2026-03-01T12:00:00.000Z');
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
    const view = renderStatus();
    showWaitingUpdate();

    clock.mockReturnValue(now + 8 * DAY_MS);
    fireEvent.click(view.getByTestId('pwa-decline-update'));

    expect(view.getByText(pwaUpdateRecommended.display)).toBeInTheDocument();
    expect(updateServiceWorkerCalls).toEqual([]);
  });
});

describe('network silence', () => {
  it('makes no fetch or XHR request when showing or applying', () => {
    const fetchSpy = vi.fn();
    const openSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    vi.stubGlobal('XMLHttpRequest', class { open = openSpy; send = vi.fn(); });
    const view = renderStatus();

    showWaitingUpdate();
    fireEvent.click(view.getByTestId('pwa-apply-update'));

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
  });
});

describe('Games tab banner', () => {
  it('is non-interactive and contains no apply control', () => {
    act(() => shellStore.getState().setNeedRefresh(true));
    const view = render(<GamesTab catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={[]} />);

    const banner = view.getByTestId('update-available-banner');
    expect(within(banner).queryAllByRole('button')).toHaveLength(0);
    expect(within(banner).getByTestId('bilingual-display')).toHaveTextContent(
      updateAvailableBanner.display,
    );
    expect(view.queryByTestId('pwa-apply-update')).toBeNull();
  });

  it('is absent while no update waits', () => {
    const view = render(<GamesTab catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={[]} />);

    expect(view.queryByTestId('update-available-banner')).toBeNull();
  });
});

describe('offline-ready state', () => {
  it('keeps the running version visible and reports offline readiness', () => {
    const view = renderStatus();

    act(() => simulatePwaRegistered());
    act(() => simulatePwaOfflineReady());

    expect(view.getByTestId('pwa-running-version')).toHaveTextContent(
      readBuildStamp().appVersion,
    );
    expect(view.getByTestId('pwa-update-current')).toHaveTextContent(pwaOfflineReady.display);
  });
});