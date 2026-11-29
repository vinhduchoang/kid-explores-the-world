import { useState, type JSX } from 'react';

import { readBuildStamp } from '../../platform/build/buildStamp';
import type { BilingualText } from '../../platform/contract';
import { BilingualText as BilingualPair } from '../../platform/content/BilingualText';
import {
  backupExportButton,
  backupExportFailed,
  backupExportHint,
  backupLastExport,
  backupNeverExported,
  backupPinSaved,
  durabilityNotPersistent,
  durabilityQuotaPressure,
  durabilityWriteFailure,
} from '../../platform/content/ui-strings';
import {
  buildBackupFileName,
  createBackup,
  type BackupFile,
} from '../../platform/storage/backup';
import {
  evaluateDurability,
  type DurabilityWarningCode,
} from '../../platform/storage/durability';
import { profileStore, useProfileStore } from '../../platform/storage/profileStore';
import { settingsStore, useSettingsStore } from '../../platform/storage/settingsStore';
import { readWriteFailures } from '../../platform/storage/writeFailures';
import { BackupImportControl } from './BackupImportControl';
import { PinSetupForm } from './PinSetupForm';
import { useStorageEstimate } from './useStorageEstimate';
import { useStoragePersistence } from './useStoragePersistence';

import './backupSection.css';

/**
 * The About Storage & backup body (CK-56; design §14.9): the durability
 * warnings with the backup path, the versioned JSON export with the visible
 * last-export date, the validated import (its own control module), and the
 * new-PIN requirement an import leaves behind. The import writes only
 * `settings:*` and `profile:*` and clears the PIN; this section then renders
 * the inline new-PIN flow until one is set.
 */

/** One parent-visible warning line per durability condition (CK-56). */
const WARNING_LINES: Partial<Record<DurabilityWarningCode, BilingualText>> = {
  'not-persistent': durabilityNotPersistent,
  'quota-pressure': durabilityQuotaPressure,
  'write-failure': durabilityWriteFailure,
  // The memory fallback already owns its own global line in the parent area.
};

/** Downloads one versioned JSON backup with the current state, no PIN. */
const downloadBackup = (backup: BackupFile, fileName: string): void => {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
  } finally {
    URL.revokeObjectURL(url);
  }
};

export const BackupSection = (): JSX.Element => {
  const persistence = useStoragePersistence();
  const estimate = useStorageEstimate();
  const lastExportAt = useProfileStore((state) => state.lastExportAt);
  const pinMissing = useSettingsStore((state) => state.settings.pin === undefined);

  const [exportError, setExportError] = useState<BilingualText | null>(null);
  const [pinSaved, setPinSaved] = useState(false);

  const warnings = evaluateDurability({
    persistence: persistence ?? undefined,
    estimate,
    writeFailures: readWriteFailures(),
  });

  const handleExport = async (): Promise<void> => {
    try {
      const { settings } = settingsStore.getState();
      const profile = profileStore.getState().profile;
      const appVersion = readBuildStamp().appVersion;
      const exportedAt = new Date();
      const backup = createBackup(settings, profile, { appVersion, exportedAt });

      downloadBackup(backup, buildBackupFileName(appVersion, exportedAt));
      await profileStore.getState().setLastExportAt(backup.exportedAt);
      setExportError(null);
    } catch {
      setExportError(backupExportFailed);
    }
  };

  return (
    <div className="backup-section" data-testid="backup-section">
      {warnings.length > 0 ? (
        <div
          className="backup-section__warnings"
          data-testid="backup-durability-warnings"
          role="status"
        >
          {warnings.map((warning) => {
            const line = WARNING_LINES[warning.code];
            return line ? (
              <div
                key={warning.code}
                className="backup-section__warning"
                data-warning-code={warning.code}
              >
                <BilingualPair text={line} size="caption" />
              </div>
            ) : null;
          })}
        </div>
      ) : null}

      <div className="backup-section__last-export" data-testid="backup-last-export">
        <BilingualPair text={backupLastExport} size="caption" as="span" />
        {lastExportAt ? (
          <time className="backup-section__last-export-value" dateTime={lastExportAt}>
            {lastExportAt}
          </time>
        ) : (
          <BilingualPair text={backupNeverExported} size="caption" as="span" />
        )}
      </div>

      <div className="backup-section__export">
        <BilingualPair text={backupExportHint} size="caption" />
        <button
          type="button"
          className="backup-section__export-button touch-target"
          data-testid="backup-export"
          onClick={() => void handleExport()}
        >
          <BilingualPair text={backupExportButton} size="caption" as="span" />
        </button>
      </div>

      {exportError ? (
        <div className="backup-section__error" data-testid="backup-export-error" role="alert">
          <BilingualPair text={exportError} size="caption" />
        </div>
      ) : null}

      <BackupImportControl onImported={() => setPinSaved(false)} />

      {pinMissing ? <PinSetupForm onSaved={() => setPinSaved(true)} /> : null}
      {!pinMissing && pinSaved ? (
        <div className="backup-section__success" data-testid="backup-pin-saved" role="status">
          <BilingualPair text={backupPinSaved} size="caption" />
        </div>
      ) : null}
    </div>
  );
};