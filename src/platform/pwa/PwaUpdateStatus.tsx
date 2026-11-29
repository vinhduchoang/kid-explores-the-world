import { useRef, useState, type JSX } from 'react';

import { BilingualText } from '../content/BilingualText';
import {
  pwaApplyUpdate,
  pwaAvailableSince,
  pwaDeclined,
  pwaNotNow,
  pwaOfflineReady,
  pwaRunningVersion,
  pwaUpdateFailed,
  pwaUpdateReady,
  pwaUpdateRecommended,
  pwaUpToDate,
} from '../content/ui-strings';
import { usePwaUpdateStatus } from './PwaUpdateProvider';
import { getUpdatePolicy } from './usePwaUpdate';

import './pwa.css';

/**
 * The actionable update status for the About tab (CK-25, CK-54; design §14.8).
 *
 * It shows what is running and what is waiting, and it is the only place an
 * update can be applied. The parent confirms explicitly; declining changes
 * nothing, so the indicator stays until a later visit. The slot structure keeps
 * this component out of every play screen, and the Games-tab
 * `UpdateAvailableBanner` remains non-interactive.
 */

const RunningVersionLine = ({ version }: { version: string }): JSX.Element => (
  <div className="pwa-status__version">
    <BilingualText text={pwaRunningVersion} size="caption" as="span" />
    <span className="pwa-status__version-value" data-testid="pwa-running-version">
      {version}
    </span>
  </div>
);

const AvailableSinceLine = ({ availableSince }: { availableSince: number }): JSX.Element => {
  const since = new Date(availableSince);

  return (
    <div className="pwa-status__since" data-testid="pwa-update-available-since">
      <BilingualText text={pwaAvailableSince} size="caption" as="span" />
      <time dateTime={since.toISOString()}>{since.toLocaleString()}</time>
    </div>
  );
};

type UpdateActionsProps = {
  applying: boolean;
  onApply: () => void;
  onDecline: () => void;
};

const UpdateActions = ({ applying, onApply, onDecline }: UpdateActionsProps): JSX.Element => (
  <div className="pwa-status__actions">
    <button
      type="button"
      className="pwa-status__apply touch-target"
      data-testid="pwa-apply-update"
      disabled={applying}
      onClick={onApply}
    >
      <BilingualText text={pwaApplyUpdate} size="body" as="span" />
    </button>
    <button
      type="button"
      className="pwa-status__decline touch-target"
      data-testid="pwa-decline-update"
      onClick={onDecline}
    >
      <BilingualText text={pwaNotNow} size="caption" as="span" />
    </button>
  </div>
);

type UpdateFeedbackProps = {
  declined: boolean;
  failed: boolean;
};

/** The optional decline acknowledgement and apply-failure line. */
const UpdateFeedback = ({ declined, failed }: UpdateFeedbackProps): JSX.Element => (
  <>
    {declined ? (
      <div data-testid="pwa-update-declined">
        <BilingualText text={pwaDeclined} size="caption" />
      </div>
    ) : null}
    {failed ? (
      <div data-testid="pwa-update-failed" role="alert">
        <BilingualText text={pwaUpdateFailed} size="caption" />
      </div>
    ) : null}
  </>
);

type PendingUpdateProps = {
  availableSince: number | null;
  applyUpdate: () => Promise<void>;
};

/** The waiting-update block; it owns only presentation and the tap guard. */
const PendingUpdate = ({ availableSince, applyUpdate }: PendingUpdateProps): JSX.Element => {
  const [applying, setApplying] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [failed, setFailed] = useState(false);
  const applyingRef = useRef(false);
  const policy = getUpdatePolicy({ needRefresh: true, availableSince, now: Date.now() });

  const handleApply = (): void => {
    // The ref guard confirms once, even for a double tap before React re-renders.
    if (applyingRef.current) {
      return;
    }
    applyingRef.current = true;
    setApplying(true);
    setFailed(false);
    applyUpdate().catch(() => {
      applyingRef.current = false;
      setApplying(false);
      setFailed(true);
    });
  };

  return (
    <div className="pwa-status__update" data-testid="pwa-update-available">
      <BilingualText text={pwaUpdateReady} size="body" />
      {availableSince !== null ? <AvailableSinceLine availableSince={availableSince} /> : null}
      {policy.severity === 'recommended' ? (
        <BilingualText text={pwaUpdateRecommended} size="caption" />
      ) : null}
      <UpdateActions
        applying={applying}
        onApply={handleApply}
        onDecline={() => setDeclined(true)}
      />
      <UpdateFeedback declined={declined} failed={failed} />
    </div>
  );
};

/** The current-version line shown when no update is waiting. */
const CurrentVersionLine = ({ offlineReady }: { offlineReady: boolean }): JSX.Element => (
  <div className="pwa-status__current" data-testid="pwa-update-current">
    <BilingualText text={offlineReady ? pwaOfflineReady : pwaUpToDate} size="caption" />
  </div>
);

export const PwaUpdateStatus = (): JSX.Element => {
  const { needRefresh, offlineReady, runningVersion, availableSince, applyUpdate } =
    usePwaUpdateStatus();

  return (
    <div className="pwa-status" data-testid="pwa-update-status">
      <RunningVersionLine version={runningVersion} />
      {needRefresh ? (
        <PendingUpdate availableSince={availableSince} applyUpdate={applyUpdate} />
      ) : (
        <CurrentVersionLine offlineReady={offlineReady} />
      )}
    </div>
  );
};