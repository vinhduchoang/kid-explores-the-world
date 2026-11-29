import { fireEvent, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { resetErrorBuffer } from '../../platform/diagnostics/localDiagnostics';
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
  renderBackupSection,
} from './__fixtures__/backupSectionFixtures';

/**
 * The restore outcome of the Storage & backup section (CK-56; BR-24): a
 * confirmed older backup migrates forward and restores stars, words, enabled
 * games, and settings; the PIN is cleared and the new-PIN requirement renders
 * until a matching pair is confirmed. A mismatch restarts the setup without
 * saving anything.
 */

beforeEach(() => {
  resetWriteFailures();
  resetErrorBuffer();
  bindHermeticStores();
  shellStore.setState(shellStore.getInitialState(), true);
});

describe('restoring a valid older backup', () => {
  it('migrates, restores stars/words/enabled games/settings, clears the PIN, and requires a new one', async () => {
    const view = renderBackupSection();
    const older = currentBackup();
    older.schemaVersion = 0;

    chooseImportFile(view, backupFile(older));
    fireEvent.click(within(await awaitConfirmation(view)).getByTestId('backup-confirm-import'));

    await waitFor(() => expect(view.getByTestId('backup-import-success')).toBeInTheDocument());
    expect(settingsStore.getState().settings.displayLanguage).toBe('en');
    expect(settingsStore.getState().settings.musicVolume).toBe(0.4);
    expect(settingsStore.getState().settings.pin).toBeUndefined();
    expect(profileStore.getState().profile.seeded).toBe(true);
    expect(profileStore.getState().profile.enabledGameIds).toEqual(['volcano']);
    expect(profileStore.getState().profile.stars).toEqual({ volcano: 2 });
    expect(profileStore.getState().getGarden()).toEqual(['lava']);

    // The new-PIN requirement renders and completes with a new credential.
    expect(view.getByTestId('backup-pin-required')).toHaveTextContent('removed the PIN');
    fireEvent.change(view.getByTestId('backup-pin-input'), { target: { value: '2468' } });
    fireEvent.click(view.getByTestId('backup-pin-submit'));
    fireEvent.change(view.getByTestId('backup-pin-input'), { target: { value: '2468' } });
    fireEvent.click(view.getByTestId('backup-pin-submit'));

    await waitFor(() => expect(settingsStore.getState().settings.pin).toBeDefined());
    expect(view.getByTestId('backup-pin-saved')).toBeInTheDocument();
    expect(view.queryByTestId('backup-pin-required')).toBeNull();
  });

  it('a mismatching confirmation restarts the PIN setup without saving', async () => {
    const view = renderBackupSection();

    chooseImportFile(view, backupFile(currentBackup()));
    fireEvent.click(within(await awaitConfirmation(view)).getByTestId('backup-confirm-import'));
    await waitFor(() => expect(view.getByTestId('backup-pin-required')).toBeInTheDocument());

    fireEvent.change(view.getByTestId('backup-pin-input'), { target: { value: '1357' } });
    fireEvent.click(view.getByTestId('backup-pin-submit'));
    fireEvent.change(view.getByTestId('backup-pin-input'), { target: { value: '2468' } });
    fireEvent.click(view.getByTestId('backup-pin-submit'));

    expect(view.getByTestId('backup-pin-error')).toHaveTextContent('do not match');
    expect(settingsStore.getState().settings.pin).toBeUndefined();
    expect(view.getByTestId('backup-pin-required')).toBeInTheDocument();
  });
});