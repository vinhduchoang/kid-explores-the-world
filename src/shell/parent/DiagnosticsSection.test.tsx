import { act, render, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  recordDiagnosticError,
  resetErrorBuffer,
} from '../../platform/diagnostics/localDiagnostics';
import { PwaUpdateProvider } from '../../platform/pwa/PwaUpdateProvider';
import { createDefaultSettings } from '../../platform/storage/defaults';
import { settingsStore } from '../../platform/storage/settingsStore';
import { resetPwaRegister } from '../../test/pwaRegisterStub';
import { shellStore } from '../store';
import { DiagnosticsSection } from './DiagnosticsSection';

/**
 * The About diagnostics body (CK-57; design §14.9): storage kind, the
 * persistence probe, the usage/quota estimate, per-language voice status, the
 * newest local error, and the service-worker/update state — every value from
 * on-device sources, with zero network activity.
 */

const renderDiagnostics = (): ReturnType<typeof render> =>
  render(
    <PwaUpdateProvider>
      <DiagnosticsSection />
    </PwaUpdateProvider>,
  );

beforeEach(() => {
  resetPwaRegister();
  resetErrorBuffer();
  settingsStore.getState().hydrate(createDefaultSettings());
  settingsStore.getState().setStorageWarning(false);
  shellStore.setState(shellStore.getInitialState(), true);
});

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window, 'speechSynthesis');
  Reflect.deleteProperty(navigator, 'storage');
});

describe('the diagnostic rows', () => {
  it('renders every row with its bilingual label', () => {
    const view = renderDiagnostics();

    const labels = [
      'about-diagnostics-storage-kind',
      'about-diagnostics-persistence',
      'about-diagnostics-estimate',
      'about-diagnostics-voice-en',
      'about-diagnostics-voice-vi',
      'about-diagnostics-last-error',
      'about-diagnostics-service-worker',
      'about-diagnostics-update-waiting',
    ];
    for (const testId of labels) {
      const row = view.getByTestId(testId);
      // A row carries one display/mother pair for its label; a value may add
      // a second bilingual pair of its own, so assert the first (the label).
      const displays = within(row).getAllByTestId('bilingual-display');
      expect(displays[0]).not.toBeEmptyDOMElement();
      expect(within(row).getAllByTestId('bilingual-mother')[0]).not.toBeEmptyDOMElement();
    }
  });

  it('reports IndexedDB, an unresolved probe, and no local error by default', () => {
    const view = renderDiagnostics();

    expect(view.getByTestId('about-diagnostics-storage-kind')).toHaveTextContent('IndexedDB');
    expect(view.getByTestId('about-diagnostics-persistence')).toHaveTextContent('Checking');
    expect(view.getByTestId('about-diagnostics-estimate')).toHaveTextContent('Unavailable');
    expect(view.getByTestId('about-diagnostics-last-error')).toHaveTextContent('No errors');
    // jsdom has no synthesis or service worker: both degrade to defined values.
    expect(view.getByTestId('about-diagnostics-voice-en')).toHaveTextContent('Missing');
    expect(view.getByTestId('about-diagnostics-service-worker')).toHaveTextContent(
      'Not supported',
    );
  });

  it('mirrors the memory fallback and a denied persistence result', () => {
    settingsStore.getState().setStorageWarning(true);
    shellStore.getState().setStoragePersistence('denied');
    const view = renderDiagnostics();

    expect(view.getByTestId('about-diagnostics-storage-kind')).toHaveTextContent('In-memory');
    expect(view.getByTestId('about-diagnostics-persistence')).toHaveTextContent('Denied');
  });

  it('outranks a granted request with the browser truth when storage is not persistent', async () => {
    shellStore.getState().setStoragePersistence('granted');
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: { persisted: async () => false },
    });
    const view = renderDiagnostics();

    await waitFor(() =>
      expect(view.getByTestId('about-diagnostics-persistence')).toHaveTextContent('Denied'),
    );
  });

  it('renders the newest local error message with its timestamp', () => {
    recordDiagnosticError(new Error('save rejected'), 'game', Date.now());
    const view = renderDiagnostics();

    const errorRow = view.getByTestId('about-diagnostics-last-error');
    expect(errorRow).toHaveTextContent('save rejected');
    expect(errorRow.textContent).toMatch(/T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    // A re-render is the display refresh: the buffer is read at render time.
    act(() => {
      recordDiagnosticError(new Error('newer failure'), 'window-error');
    });
    view.rerender(
      <PwaUpdateProvider>
        <DiagnosticsSection />
      </PwaUpdateProvider>,
    );
    expect(view.getByTestId('about-diagnostics-last-error')).toHaveTextContent(
      'newer failure',
    );
  });

  it('shows the last update check time when one was recorded', () => {
    const iso = '2026-03-04T05:06:07.000Z';
    settingsStore.getState().hydrate(createDefaultSettings(), iso);
    const view = renderDiagnostics();

    const row = view.getByTestId('about-diagnostics-last-update-check');
    expect(row).toHaveTextContent('Last update check');
    expect(row).toHaveTextContent('Lần kiểm tra cập nhật gần nhất');
    expect(within(row).getByText(iso)).toHaveAttribute('datetime', iso);
  });

  it('omits the last update check row when no check was recorded', () => {
    const view = renderDiagnostics();

    expect(view.queryByTestId('about-diagnostics-last-update-check')).toBeNull();
  });

  it('can resolve voices when the platform exposes them', () => {
    const voices = [
      { name: 'Alva', lang: 'vi-VN', voiceURI: 'vi-1', localService: true, default: false },
    ];
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => voices },
    });
    const view = renderDiagnostics();

    expect(view.getByTestId('about-diagnostics-voice-vi')).toHaveTextContent('Available');
    expect(view.getByTestId('about-diagnostics-voice-en')).toHaveTextContent('Missing');
  });
});

describe('network silence', () => {
  it('renders without any fetch or XHR request', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const openSpy = vi.fn();
    vi.stubGlobal('XMLHttpRequest', class { open = openSpy; send = vi.fn(); });

    renderDiagnostics();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
  });
});