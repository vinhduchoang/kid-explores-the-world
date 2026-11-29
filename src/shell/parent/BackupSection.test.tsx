import { fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { readBuildStamp } from '../../platform/build/buildStamp';
import { resetErrorBuffer } from '../../platform/diagnostics/localDiagnostics';
import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION } from '../../platform/storage/backup';
import { createMemoryBackend } from '../../platform/storage/backend';
import { SCHEMA_VERSION } from '../../platform/storage/defaults';
import { profileStore } from '../../platform/storage/profileStore';
import { settingsStore } from '../../platform/storage/settingsStore';
import { recordWriteFailure, resetWriteFailures } from '../../platform/storage/writeFailures';
import { bindStorage } from '../hydration';
import { shellStore } from '../store';
import { pinCredential } from './__fixtures__/backupSectionFixtures';
import { BackupSection } from './BackupSection';

/**
 * The Storage & backup section's export and durability surfaces (CK-56).
 *
 * Export downloads exactly one versioned JSON document with the required
 * envelope, the settings, and the profile, and never a PIN; the last-export
 * date renders and persists afterwards. A denied persistence request, quota
 * pressure, and a recorded write failure each render exactly one bilingual
 * warning line naming the backup path.
 */

/** The app version the running build stamps into exports and file names. */
const APP_VERSION = readBuildStamp().appVersion;

const bindHermeticStores = (): void => {
  const backend = createMemoryBackend();
  bindStorage({ backend, kind: 'indexeddb' });
  settingsStore.getState().hydrate({
    schemaVersion: SCHEMA_VERSION,
    displayLanguage: 'en',
    motherLanguage: 'vi',
    musicVolume: 0.4,
    effectsVolume: 0.6,
    pin: { ...pinCredential },
  });
  profileStore.getState().hydrate(
    {
      schemaVersion: SCHEMA_VERSION,
      seeded: true,
      enabledGameIds: ['volcano', 'teach-cog'],
      stars: { volcano: 2, 'teach-cog': 1 },
      wordExposures: [{ wordId: 'lava', type: 'found', at: 1 }],
    },
    null,
  );
};

type DownloadCapture = {
  blob: Blob;
  filename: string;
};

const stubObjectUrls = (): { created: DownloadCapture[] } => {
  const created: DownloadCapture[] = [];
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    writable: true,
    value: vi.fn((blob: Blob) => {
      created.push({ blob, filename: '' });
      return `blob:test-${created.length}`;
    }),
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    writable: true,
    value: vi.fn(),
  });
  return { created };
};

beforeEach(() => {
  resetWriteFailures();
  resetErrorBuffer();
  bindHermeticStores();
  shellStore.setState(shellStore.getInitialState(), true);
});

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(URL, 'createObjectURL');
  Reflect.deleteProperty(URL, 'revokeObjectURL');
  Reflect.deleteProperty(navigator, 'storage');
});

describe('export', () => {
  it('downloads one versioned JSON document with the required fields and no PIN', async () => {
    const { created } = stubObjectUrls();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const view = render(<BackupSection />);

    fireEvent.click(view.getByTestId('backup-export'));

    await waitFor(() => expect(view.getByTestId('backup-last-export')).not.toHaveTextContent('Never exported'));

    const clicks = (HTMLAnchorElement.prototype.click as ReturnType<typeof vi.fn>).mock;
    expect(clicks.calls).toHaveLength(1);
    expect(created).toHaveLength(1);

    const { blob } = created[0];
    const exported = JSON.parse(await blob.text()) as Record<string, unknown>;
    expect(exported.format).toBe(BACKUP_FORMAT);
    expect(exported.formatVersion).toBe(BACKUP_FORMAT_VERSION);
    expect(exported.appVersion).toBe(APP_VERSION);
    expect(exported.schemaVersion).toBe(SCHEMA_VERSION);
    expect(exported.settings).toEqual({
      displayLanguage: 'en',
      motherLanguage: 'vi',
      musicVolume: 0.4,
      effectsVolume: 0.6,
    });
    expect(exported.profile).toMatchObject({
      seeded: true,
      enabledGameIds: ['volcano', 'teach-cog'],
      stars: { volcano: 2, 'teach-cog': 1 },
    });

    // The PIN hash and salt never appear; the JSON contains no PIN field.
    const text = await blob.text();
    expect(text).not.toContain('pin');
    expect(text).not.toContain(pinCredential.salt);
    expect(text).not.toContain(pinCredential.hash);
  });

  it('names the file with the app version and the export date', async () => {
    const { created } = stubObjectUrls();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const view = render(<BackupSection />);

    fireEvent.click(view.getByTestId('backup-export'));
    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));

    const anchor = clickSpy.mock.instances[0] as HTMLAnchorElement;
    const versionPattern = APP_VERSION.replaceAll('.', '\\.');
    expect(anchor.download).toMatch(
      new RegExp(`^science-pups-backup-${versionPattern}-\\d{4}-\\d{2}-\\d{2}\\.json$`),
    );
    expect(created).toHaveLength(1);
  });

  it('renders the last-export date after the export and persists it', async () => {
    stubObjectUrls();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const view = render(<BackupSection />);

    const lastExport = view.getByTestId('backup-last-export');
    expect(lastExport).toHaveTextContent('Never exported');

    fireEvent.click(view.getByTestId('backup-export'));
    await waitFor(() => expect(lastExport).not.toHaveTextContent('Never exported'));

    const rendered = lastExport.querySelector('time');
    expect(rendered?.getAttribute('dateTime')).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/);
    expect(profileStore.getState().lastExportAt).toBe(rendered?.getAttribute('dateTime'));
  });
});

describe('durability warnings', () => {
  it('a denied persistence request renders exactly one line with the backup path', () => {
    shellStore.getState().setStoragePersistence('denied');
    const view = render(<BackupSection />);

    const lines = view.container.querySelectorAll('[data-warning-code]');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toHaveAttribute('data-warning-code', 'not-persistent');
    expect(lines[0]).toHaveTextContent('Export a backup');
  });

  it('quota pressure renders exactly one line while persistence is granted', async () => {
    shellStore.getState().setStoragePersistence('granted');
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: { estimate: async () => ({ usage: 850, quota: 1000 }) },
    });
    const view = render(<BackupSection />);

    await waitFor(() =>
      expect(view.container.querySelectorAll('[data-warning-code]')).toHaveLength(1),
    );
    const lines = view.container.querySelectorAll('[data-warning-code]');
    expect(lines[0]).toHaveAttribute('data-warning-code', 'quota-pressure');
  });

  it('a recorded write failure renders exactly one line', () => {
    recordWriteFailure();
    shellStore.getState().setStoragePersistence('granted');
    const view = render(<BackupSection />);

    const lines = view.container.querySelectorAll('[data-warning-code]');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toHaveAttribute('data-warning-code', 'write-failure');
    expect(lines[0]).toHaveTextContent('Export a backup');
  });
});