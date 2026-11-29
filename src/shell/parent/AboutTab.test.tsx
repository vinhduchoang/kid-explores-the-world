import { act, render, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { resetErrorBuffer } from '../../platform/diagnostics/localDiagnostics';
import { PwaUpdateProvider } from '../../platform/pwa/PwaUpdateProvider';
import {
  recordWriteFailure,
  resetWriteFailures,
} from '../../platform/storage/writeFailures';
import { resetPwaRegister } from '../../test/pwaRegisterStub';
import { shellStore } from '../store';
import { AboutTab } from './AboutTab';

/**
 * The composed About tab (CK-18, CK-53, CK-57). The five frozen section
 * headings render in order; the Version body keeps step 21's update status
 * beside step 29's build stamp; the step-30 bodies fill the other four
 * sections; a denied or unsupported persistence request and a quota or write
 * warning render exactly one line each; and opening the tab performs no
 * network request of any kind.
 */

const SECTION_ORDER = ['version', 'diagnostics', 'storage', 'privacy', 'notices'];

const EXPECTED_HEADINGS: Array<[string, string, string]> = [
  ['version', 'Version', 'Phiên bản'],
  ['diagnostics', 'Diagnostics', 'Chẩn đoán'],
  ['storage', 'Storage & backup', 'Lưu trữ & sao lưu'],
  ['privacy', 'Privacy', 'Quyền riêng tư'],
  ['notices', 'Notices & FAQ', 'Thông báo & Hỏi đáp'],
];

const renderAbout = (): ReturnType<typeof render> =>
  render(
    <PwaUpdateProvider>
      <AboutTab />
    </PwaUpdateProvider>,
  );

beforeEach(() => {
  resetPwaRegister();
  resetErrorBuffer();
  resetWriteFailures();
  shellStore.setState(shellStore.getInitialState(), true);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('section frame', () => {
  it('renders the five section headings in the fixed order with bilingual pairs', () => {
    const view = renderAbout();

    const sections = view.container.querySelectorAll('.about-tab__section');
    expect(Array.from(sections).map((node) => node.getAttribute('data-testid'))).toEqual(
      SECTION_ORDER.map((id) => `about-section-${id}`),
    );

    for (const [id, display, mother] of EXPECTED_HEADINGS) {
      const section = view.getByTestId(`about-section-${id}`);
      expect(section.querySelector('[data-testid="bilingual-display"]')).toHaveTextContent(
        display,
      );
      expect(section.querySelector('[data-testid="bilingual-mother"]')).toHaveTextContent(
        mother,
      );
    }
  });

  it('fills the Version body with the running version and update status', () => {
    const view = renderAbout();

    const versionBody = view.getByTestId('about-section-version-body');
    expect(within(versionBody).getByTestId('pwa-update-status')).toBeInTheDocument();
    expect(within(versionBody).getByTestId('pwa-running-version')).not.toBeEmptyDOMElement();
  });

  it('places the step-29 build stamp beside the update status', () => {
    const view = renderAbout();

    const versionBody = view.getByTestId('about-section-version-body');
    expect(within(versionBody).getByTestId('about-version-section')).toBeInTheDocument();
    expect(within(versionBody).getByTestId('pwa-update-status')).toBeInTheDocument();
  });
});

describe('the step-30 section bodies', () => {
  it('fills each remaining body with its own section module', () => {
    const view = renderAbout();

    expect(within(view.getByTestId('about-section-diagnostics-body')).getByTestId(
      'diagnostics-section',
    )).toBeInTheDocument();
    expect(within(view.getByTestId('about-section-storage-body')).getByTestId(
      'backup-section',
    )).toBeInTheDocument();
    expect(within(view.getByTestId('about-section-privacy-body')).getByTestId(
      'privacy-section',
    )).toBeInTheDocument();
    expect(within(view.getByTestId('about-section-notices-body')).getByTestId(
      'help-section',
    )).toBeInTheDocument();
  });

  it('shows the version, diagnostics, storage, privacy, notices, FAQ, and recovery surfaces', () => {
    const view = renderAbout();

    expect(within(view.getByTestId('about-section-version-body')).getByTestId(
      'about-version-appVersion-value',
    )).not.toBeEmptyDOMElement();
    expect(view.getByTestId('about-diagnostics-last-error')).toHaveTextContent('No errors');
    expect(view.getByTestId('about-diagnostics-storage-kind')).toHaveTextContent('IndexedDB');
    expect(view.getByTestId('backup-section')).toBeInTheDocument();
    expect(view.getByTestId('backup-last-export')).toHaveTextContent('Never exported');
    expect(view.getByTestId('privacy-section')).toBeInTheDocument();

    const helpSection = within(view.getByTestId('help-section'));
    expect(helpSection.getByTestId('faq-install')).toBeInTheDocument();
    expect(helpSection.getByTestId('faq-offline')).toBeInTheDocument();
    expect(helpSection.getByTestId('pin-recovery')).toBeInTheDocument();
    expect(helpSection.getByTestId('pin-recovery-warning')).toHaveTextContent('ALL progress');
  });

  it('the privacy statement names the host request logs and the network-TTS caveat', () => {
    const view = renderAbout();

    const privacySection = view.getByTestId('privacy-section');
    expect(privacySection.textContent).toContain('Cloudflare');
    expect(privacySection.textContent).toContain('request logs');
    expect(privacySection.textContent).toContain('network');
    // The statement denies accounts and analytics; it names no external
    // analytics or error-reporting service (the design §14.9 wording).
    expect(privacySection.textContent).toContain('No accounts and no analytics');
    expect(privacySection.textContent).toContain('never sent anywhere');
  });

  it('profile and settings values render through the bilingual pair component', () => {
    const view = renderAbout();

    expect(view.getByTestId('about-diagnostics-storage-kind')).toHaveTextContent('Loại lưu trữ');
    expect(view.getByTestId('backup-export')).toHaveTextContent('Xuất bản sao lưu');
  });
});

describe('durability warnings', () => {
  it('a denied persistence request renders exactly one parent-visible line', () => {
    act(() => shellStore.getState().setStoragePersistence('denied'));
    const view = renderAbout();

    const lines = view.container.querySelectorAll('[data-warning-code]');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toHaveAttribute('data-warning-code', 'not-persistent');
    expect(lines[0]).toHaveTextContent('Export a backup');
  });

  it('a recorded write failure renders exactly one line naming the backup path', () => {
    recordWriteFailure();
    act(() => shellStore.getState().setStoragePersistence('granted'));
    const view = renderAbout();

    const lines = view.container.querySelectorAll('[data-warning-code]');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toHaveAttribute('data-warning-code', 'write-failure');
    expect(lines[0]).toHaveTextContent('Export a backup');
  });

  it('renders no warning line while the probes are unresolved or clean', () => {
    const view = renderAbout();

    expect(view.container.querySelectorAll('[data-warning-code]')).toHaveLength(0);
  });
});

describe('network silence', () => {
  it('renders without making any fetch or XHR request', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const openSpy = vi.fn();
    vi.stubGlobal('XMLHttpRequest', class { open = openSpy; send = vi.fn(); });

    renderAbout();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
  });
});