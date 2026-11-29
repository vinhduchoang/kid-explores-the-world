import { fireEvent, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { resetErrorBuffer } from '../../platform/diagnostics/localDiagnostics';
import { MAX_BACKUP_BYTES } from '../../platform/storage/backup';
import { SCHEMA_VERSION } from '../../platform/storage/defaults';
import { profileStore } from '../../platform/storage/profileStore';
import { settingsStore } from '../../platform/storage/settingsStore';
import { resetWriteFailures } from '../../platform/storage/writeFailures';
import { shellStore } from '../store';
import {
  awaitConfirmation,
  backupFile,
  bindHermeticStores,
  chooseImportFile,
  currentBackup,
  pinCredential,
  renderBackupSection,
} from './__fixtures__/backupSectionFixtures';

/**
 * The import validation path of the Storage & backup section (CK-56; BR-24):
 * every file is size-checked and validated before anything can be written, the
 * overwrite must be confirmed explicitly, and a newer schema is rejected
 * without writes. Each rejection shows one bilingual line and leaves the
 * existing data untouched.
 */

beforeEach(() => {
  resetWriteFailures();
  resetErrorBuffer();
  bindHermeticStores();
  shellStore.setState(shellStore.getInitialState(), true);
});

describe('import validation before any write', () => {
  it('rejects an oversized file with one error line and inactive data', async () => {
    const starsBefore = profileStore.getState().getStars('teach-cog');
    const view = renderBackupSection();

    chooseImportFile(view, new File([new ArrayBuffer(MAX_BACKUP_BYTES + 1)], 'big.json'));

    const errorLine = await view.findByTestId('backup-import-error');
    expect(errorLine).toHaveTextContent('too large');
    expect(view.queryByTestId('backup-overwrite-confirm')).toBeNull();
    expect(settingsStore.getState().settings.displayLanguage).toBe('vi');
    expect(profileStore.getState().getStars('teach-cog')).toBe(starsBefore);
  });

  it('rejects text that is not JSON with one error line', async () => {
    const view = renderBackupSection();

    chooseImportFile(view, new File(['not json at all'], 'backup.json'));

    await waitFor(() =>
      expect(view.getByTestId('backup-import-error')).toHaveTextContent('not valid JSON'),
    );
    expect(view.queryByTestId('backup-overwrite-confirm')).toBeNull();
  });

  it('rejects a structurally invalid document with one error line and changes nothing', async () => {
    const view = renderBackupSection();

    chooseImportFile(view, backupFile({ format: 'wrong-format' }));

    await waitFor(() =>
      expect(view.getByTestId('backup-import-error')).toHaveTextContent('could not be imported'),
    );
    expect(settingsStore.getState().settings.displayLanguage).toBe('vi');
    expect(view.queryByTestId('backup-overwrite-confirm')).toBeNull();
  });

  it('a valid file waits for the explicit overwrite confirmation', async () => {
    const view = renderBackupSection();

    chooseImportFile(view, backupFile(currentBackup()));
    await awaitConfirmation(view);

    expect(view.getByTestId('backup-overwrite-confirm')).toBeInTheDocument();
    // Nothing was written while the confirmation was pending.
    expect(settingsStore.getState().settings.displayLanguage).toBe('vi');
  });

  it('cancelling a pending import keeps the current data', async () => {
    const view = renderBackupSection();

    chooseImportFile(view, backupFile(currentBackup()));
    const confirm = await awaitConfirmation(view);
    fireEvent.click(within(confirm).getByTestId('backup-cancel-import'));

    expect(view.queryByTestId('backup-overwrite-confirm')).toBeNull();
    expect(settingsStore.getState().settings.displayLanguage).toBe('vi');
  });
});

describe('newer-schema rejection', () => {
  it('shows one error and leaves the stores exactly as they were', async () => {
    const view = renderBackupSection();
    const newer = currentBackup();
    newer.schemaVersion = SCHEMA_VERSION + 1;

    chooseImportFile(view, backupFile(newer));
    fireEvent.click(within(await awaitConfirmation(view)).getByTestId('backup-confirm-import'));

    await waitFor(() =>
      expect(view.getByTestId('backup-import-error')).toHaveTextContent('newer version'),
    );
    expect(settingsStore.getState().settings.displayLanguage).toBe('vi');
    expect(settingsStore.getState().settings.pin).toEqual(pinCredential);
    expect(profileStore.getState().profile.enabledGameIds).toEqual(['teach-cog']);
    expect(profileStore.getState().profile.stars).toEqual({ 'teach-cog': 3 });
  });
});