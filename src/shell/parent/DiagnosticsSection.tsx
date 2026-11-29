import type { JSX, ReactNode } from 'react';

import { readBuildStamp } from '../../platform/build/buildStamp';
import {
  collectDiagnostics,
  formatBytes,
  formatErrorEntry,
  readErrorBuffer,
  readInstalledVoices,
} from '../../platform/diagnostics/localDiagnostics';
import type { BilingualText } from '../../platform/contract';
import { BilingualText as BilingualPair } from '../../platform/content/BilingualText';
import {
  aboutLastError,
  aboutLastUpdateCheck,
  aboutPersistence,
  aboutServiceWorker,
  aboutStorageEstimate,
  aboutStorageKind,
  aboutUpdateWaiting,
  aboutVoiceStatus,
  diagnosticsNoErrors,
  estimateUnavailable,
  persistenceChecking,
  persistenceDenied,
  persistenceGranted,
  persistenceUnsupported,
  serviceWorkerActive,
  serviceWorkerRegistering,
  serviceWorkerUnsupported,
  serviceWorkerWaiting,
  storageKindIndexedDb,
  storageKindMemory,
  updateNo,
  updateYes,
  voiceAvailable,
  voiceEnglish,
  voiceMissing,
  voiceVietnamese,
} from '../../platform/content/ui-strings';
import { usePwaUpdateStatus } from '../../platform/pwa/PwaUpdateProvider';
import { useSettingsStore } from '../../platform/storage/settingsStore';
import { useStorageEstimate } from './useStorageEstimate';
import { useStoragePersistence } from './useStoragePersistence';

/**
 * The About diagnostics body (CK-57; design §14.9): storage kind, persistence,
 * the usage/quota estimate, per-language voice availability, the newest local
 * error, and the service-worker/update state. Every value comes from on-device
 * sources read at render time; nothing here touches the network, and the
 * aggregation itself lives in `localDiagnostics.ts`.
 */

/** One label/value row; the value is raw data or a short bilingual pair. */
const DiagnosticRow = ({
  label,
  testId,
  children,
}: {
  label: BilingualText;
  testId: string;
  children: ReactNode;
}): JSX.Element => (
  <div className="diagnostics-section__row" data-testid={testId}>
    <span className="diagnostics-section__label">
      <BilingualPair text={label} size="caption" as="span" />
    </span>
    <span className="diagnostics-section__value">{children}</span>
  </div>
);

const PERSISTENCE_VALUES = {
  granted: persistenceGranted,
  denied: persistenceDenied,
  unsupported: persistenceUnsupported,
  unknown: persistenceChecking,
} as const;

const SERVICE_WORKER_VALUES = {
  active: serviceWorkerActive,
  registering: serviceWorkerRegistering,
  waiting: serviceWorkerWaiting,
  unsupported: serviceWorkerUnsupported,
} as const;

/** The available/missing status pair for one language's voice row. */
const voiceValue = (available: boolean): BilingualText =>
  available ? voiceAvailable : voiceMissing;

export const DiagnosticsSection = (): JSX.Element => {
  const storageWarning = useSettingsStore((state) => state.storageWarning);
  const lastUpdateCheckAt = useSettingsStore((state) => state.lastUpdateCheckAt);
  const persistence = useStoragePersistence();
  const estimate = useStorageEstimate();
  const { swState, needRefresh } = usePwaUpdateStatus();

  const report = collectDiagnostics({
    stamp: readBuildStamp(),
    storageKind: storageWarning ? 'memory' : 'indexeddb',
    persistence,
    estimate,
    voices: readInstalledVoices(),
    errors: readErrorBuffer(),
    serviceWorkerState: swState,
    updateWaiting: needRefresh,
  });

  return (
    <div className="diagnostics-section" data-testid="diagnostics-section">
      <DiagnosticRow label={aboutStorageKind} testId="about-diagnostics-storage-kind">
        {report.storageKind === 'memory' ? (
          <BilingualPair text={storageKindMemory} size="caption" as="span" />
        ) : (
          <BilingualPair text={storageKindIndexedDb} size="caption" as="span" />
        )}
      </DiagnosticRow>

      <DiagnosticRow label={aboutPersistence} testId="about-diagnostics-persistence">
        <BilingualPair
          text={PERSISTENCE_VALUES[report.persistence]}
          size="caption"
          as="span"
        />
      </DiagnosticRow>

      <DiagnosticRow label={aboutStorageEstimate} testId="about-diagnostics-estimate">
        {report.usageBytes !== null && report.quotaBytes !== null ? (
          <span>
            {formatBytes(report.usageBytes)} / {formatBytes(report.quotaBytes)}
          </span>
        ) : (
          <BilingualPair text={estimateUnavailable} size="caption" as="span" />
        )}
      </DiagnosticRow>

      <div className="diagnostics-section__voices" data-testid="about-diagnostics-voices">
        <span className="diagnostics-section__label">
          <BilingualPair text={aboutVoiceStatus} size="caption" as="span" />
        </span>
        <DiagnosticRow label={voiceEnglish} testId="about-diagnostics-voice-en">
          <BilingualPair text={voiceValue(report.voices.en)} size="caption" as="span" />
        </DiagnosticRow>
        <DiagnosticRow label={voiceVietnamese} testId="about-diagnostics-voice-vi">
          <BilingualPair text={voiceValue(report.voices.vi)} size="caption" as="span" />
        </DiagnosticRow>
      </div>

      <DiagnosticRow label={aboutLastError} testId="about-diagnostics-last-error">
        {report.lastError ? (
          <span className="diagnostics-section__error-text">
            {formatErrorEntry(report.lastError)}
          </span>
        ) : (
          <BilingualPair text={diagnosticsNoErrors} size="caption" as="span" />
        )}
      </DiagnosticRow>

      <DiagnosticRow label={aboutServiceWorker} testId="about-diagnostics-service-worker">
        <BilingualPair
          text={SERVICE_WORKER_VALUES[report.serviceWorkerState]}
          size="caption"
          as="span"
        />
      </DiagnosticRow>

      <DiagnosticRow label={aboutUpdateWaiting} testId="about-diagnostics-update-waiting">
        <BilingualPair text={report.updateWaiting ? updateYes : updateNo} size="caption" as="span" />
      </DiagnosticRow>

      {lastUpdateCheckAt ? (
        <DiagnosticRow
          label={aboutLastUpdateCheck}
          testId="about-diagnostics-last-update-check"
        >
          <time dateTime={lastUpdateCheckAt}>{lastUpdateCheckAt}</time>
        </DiagnosticRow>
      ) : null}
    </div>
  );
};