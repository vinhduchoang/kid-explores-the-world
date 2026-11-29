import { fireEvent, render, type RenderResult } from '@testing-library/react';

import { createMemoryBackend } from '../../../platform/storage/backend';
import { SCHEMA_VERSION } from '../../../platform/storage/defaults';
import { profileStore } from '../../../platform/storage/profileStore';
import { pinCredential } from '../../../platform/storage/profileStoreFixtures';
import { settingsStore } from '../../../platform/storage/settingsStore';
import { bindStorage } from '../../hydration';
import { BackupSection } from '../BackupSection';

/**
 * Shared fakes for the two backup-section test files: the stored fixture state
 * with a pinned game namespace, the validated export documents, and the
 * helpers that bind the app-wide stores and drive the real file input.
 */

/**
 * The shared well-formed credential; the import flow itself never reads this
 * value. Re-exported from its single owner so the backup suites keep importing
 * it from this module.
 */
export { pinCredential };

/** Binds the app-wide stores over hermetic scopes with pre-set state. */
export const bindHermeticStores = (): void => {
  const backend = createMemoryBackend({
    'game:volcano:progress': { stage: 2 },
  });
  bindStorage({ backend, kind: 'indexeddb' });
  settingsStore.getState().hydrate({
    schemaVersion: SCHEMA_VERSION,
    displayLanguage: 'vi',
    motherLanguage: 'en',
    musicVolume: 0.9,
    effectsVolume: 0.9,
    pin: { ...pinCredential },
  });
  profileStore.getState().hydrate(
    {
      schemaVersion: SCHEMA_VERSION,
      seeded: true,
      enabledGameIds: ['teach-cog'],
      stars: { 'teach-cog': 3 },
      wordExposures: [],
    },
    null,
  );
};

/** A fixture file built from an export document. */
export const backupFile = (document: Record<string, unknown>): File =>
  new File([JSON.stringify(document)], 'backup.json', { type: 'application/json' });

/** The validated export the app itself produces, at the current schema. */
export const currentBackup = (): Record<string, unknown> => ({
  format: 'science-pups-backup',
  formatVersion: 1,
  appVersion: '0.1.0',
  schemaVersion: SCHEMA_VERSION,
  exportedAt: '2026-01-02T03:04:05.678Z',
  settings: {
    displayLanguage: 'en',
    motherLanguage: 'vi',
    musicVolume: 0.4,
    effectsVolume: 0.6,
  },
  profile: {
    seeded: true,
    enabledGameIds: ['volcano'],
    stars: { volcano: 2 },
    wordExposures: [
      { wordId: 'lava', type: 'found', at: 1 },
      { wordId: 'robot', type: 'heard', at: 2 },
    ],
  },
});

/** Awaits the overwrite confirmation after a validated file was read. */
export const awaitConfirmation = async (view: RenderResult): Promise<HTMLElement> =>
  view.findByTestId('backup-overwrite-confirm');

/** Feeds one file to the real import input; each test awaits its own outcome. */
export const chooseImportFile = (view: RenderResult, file: File): void => {
  fireEvent.change(view.getByTestId('backup-import-input'), { target: { files: [file] } });
};

/** Renders the BackupSection in isolation for an import scenario. */
export const renderBackupSection = (): RenderResult => render(<BackupSection />);