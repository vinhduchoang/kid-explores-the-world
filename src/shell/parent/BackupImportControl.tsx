import { useState, type JSX } from 'react';

import type { BilingualText } from '../../platform/contract';
import { BilingualText as BilingualPair } from '../../platform/content/BilingualText';
import {
  backupImportCancel,
  backupImportConfirm,
  backupImportFailed,
  backupImportInvalid,
  backupImportInvalidJson,
  backupImportLabel,
  backupImportNewer,
  backupImportOverwrite,
  backupImportSuccess,
  backupImportTooLarge,
} from '../../platform/content/ui-strings';
import { MAX_BACKUP_BYTES, planRestore, type BackupFile } from '../../platform/storage/backup';
import { validateBackup } from '../../platform/storage/backupValidation';
import { profileStore } from '../../platform/storage/profileStore';

/**
 * The validated JSON import flow inside the About Storage & backup section
 * (CK-56; BR-24). A chosen file is size-checked, read, parsed, and validated
 * as a whole before anything can be written; only then does the explicit
 * overwrite confirmation appear. A newer schema is rejected without writes,
 * and `applyRestore` writes only `settings:*` and `profile:*` — never
 * `game:<id>:*` — clears the PIN, and hands back a profile with
 * `seeded: true`. Every rejection shows one bilingual line and leaves the
 * existing data untouched.
 */

/** Reads a file's text with FileReader, the way a real import must. */
const readFileText = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result ?? '')));
    reader.addEventListener('error', () =>
      reject(reader.error ?? new Error('The file could not be read.')),
    );
    reader.readAsText(file);
  });

export type BackupImportControlProps = {
  /** Called after a valid backup was restored, so the section reacts to it. */
  onImported: () => void;
};

export const BackupImportControl = ({ onImported }: BackupImportControlProps): JSX.Element => {
  const [actionError, setActionError] = useState<BilingualText | null>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupFile | null>(null);
  const [imported, setImported] = useState(false);

  /** Validates a chosen file completely before anything can be written. */
  const acceptImportFile = async (file: File | undefined): Promise<void> => {
    setPendingBackup(null);
    setImported(false);
    if (!file) {
      return;
    }
    if (file.size > MAX_BACKUP_BYTES) {
      setActionError(backupImportTooLarge);
      return;
    }
    let text: string;
    try {
      text = await readFileText(file);
    } catch {
      setActionError(backupImportFailed);
      return;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      setActionError(backupImportInvalidJson);
      return;
    }
    const validated = validateBackup(parsed);
    if (!validated.ok) {
      setActionError(backupImportInvalid);
      return;
    }
    setActionError(null);
    setPendingBackup(validated.backup);
  };

  /** Applies the confirmed import; a newer schema is rejected without writes. */
  const applyPendingImport = async (): Promise<void> => {
    const backup = pendingBackup;
    setPendingBackup(null);
    if (!backup) {
      return;
    }
    const plan = planRestore(backup);
    if (plan.kind === 'reject-newer') {
      setActionError(backupImportNewer);
      return;
    }
    try {
      await profileStore.getState().applyRestore(plan);
      setImported(true);
      setActionError(null);
      onImported();
    } catch {
      setActionError(backupImportFailed);
    }
  };

  return (
    <div className="backup-import" data-testid="backup-import">
      <label className="backup-import__field" htmlFor="backup-import-input">
        <BilingualPair text={backupImportLabel} size="body" as="span" />
        <input
          id="backup-import-input"
          className="backup-import__input touch-target"
          data-testid="backup-import-input"
          type="file"
          accept=".json,application/json"
          onChange={(event) => {
            void acceptImportFile(event.target.files?.[0]);
          }}
        />
      </label>

      {imported ? (
        <div className="backup-import__success" data-testid="backup-import-success" role="status">
          <BilingualPair text={backupImportSuccess} size="caption" />
        </div>
      ) : null}

      {actionError ? (
        <div className="backup-import__error" data-testid="backup-import-error" role="alert">
          <BilingualPair text={actionError} size="caption" />
        </div>
      ) : null}

      {pendingBackup ? (
        <div
          className="backup-import__confirm"
          data-testid="backup-overwrite-confirm"
          role="alertdialog"
        >
          <BilingualPair text={backupImportOverwrite} size="body" />
          <button
            type="button"
            className="backup-import__confirm-button touch-target"
            data-testid="backup-confirm-import"
            onClick={() => void applyPendingImport()}
          >
            <BilingualPair text={backupImportConfirm} size="caption" as="span" />
          </button>
          <button
            type="button"
            className="backup-import__cancel-button touch-target"
            data-testid="backup-cancel-import"
            onClick={() => setPendingBackup(null)}
          >
            <BilingualPair text={backupImportCancel} size="caption" as="span" />
          </button>
        </div>
      ) : null}
    </div>
  );
};