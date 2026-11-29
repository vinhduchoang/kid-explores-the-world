import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

import { shellStore, useShellStore } from '../../shell/store';
import { readBuildStamp } from '../build/buildStamp';
import { settingsStore } from '../storage/settingsStore';

/**
 * The PWA update state (CK-25, CK-54; BR-18, BR-22; design §14.8).
 *
 * The browser's own service-worker update check is the only network activity
 * here; this module never fetches. `needRefresh` lands in the shell store, the
 * same field the E2E bridge can set, so every update surface reads one source.
 * Applying is an explicit parent action: nothing in this module auto-applies,
 * and no screen transition can trigger it.
 */

/** Coarse service-worker lifecycle for the About diagnostics line. */
export type ServiceWorkerState = 'unsupported' | 'registering' | 'waiting' | 'active';

/** Inputs to the advisory staleness policy, all local to the device. */
export type UpdatePolicyInput = {
  needRefresh: boolean;
  /** Epoch milliseconds when the waiting update first appeared. */
  availableSince: number | null;
  /** Epoch milliseconds of "now"; injected so the policy is fully testable. */
  now: number;
};

/** The advisory label shown to the parent; it never applies anything itself. */
export type UpdatePolicy = {
  waiting: boolean;
  daysAvailable: number;
  severity: 'normal' | 'recommended';
};

/**
 * A waiting update is labelled `recommended` after this many whole days.
 * The label is advisory: a critical fix still waits for parent confirmation.
 */
export const UPDATE_STALENESS_THRESHOLD_DAYS = 7;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Computes how long an update has waited, from local timestamps only.
 *
 * The result is a label, not a command: there is deliberately no callback,
 * timer, or side effect, so severity can never force or schedule an apply.
 */
export const getUpdatePolicy = ({
  needRefresh,
  availableSince,
  now,
}: UpdatePolicyInput): UpdatePolicy => {
  if (!needRefresh) {
    return { waiting: false, daysAvailable: 0, severity: 'normal' };
  }
  if (availableSince === null) {
    return { waiting: true, daysAvailable: 0, severity: 'normal' };
  }

  // A future timestamp (clock change) counts as zero, never a negative wait.
  const elapsedDays = Math.floor(Math.max(0, now - availableSince) / MS_PER_DAY);
  return {
    waiting: true,
    daysAvailable: elapsedDays,
    severity: elapsedDays >= UPDATE_STALENESS_THRESHOLD_DAYS ? 'recommended' : 'normal',
  };
};

/** What the update provider publishes to the About status. */
export type PwaUpdateState = {
  needRefresh: boolean;
  offlineReady: boolean;
  swState: ServiceWorkerState;
  /** The running app version from the build stamp; never fetched. */
  runningVersion: string;
  /** Epoch milliseconds when the update first appeared, or null. */
  availableSince: number | null;
  /** Applies the waiting worker after an explicit parent confirmation. */
  applyUpdate: () => Promise<void>;
};

const serviceWorkerSupported = (): boolean =>
  typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

/**
 * Records the local check time for diagnostics. Boot binds settings storage
 * asynchronously, so a failed write must not break registration: the in-memory
 * store still holds the value for this session, and the failure is logged
 * during development only.
 */
const recordUpdateCheck = (): void => {
  void settingsStore
    .getState()
    .setLastUpdateCheckAt(new Date().toISOString())
    .catch((error: unknown) => {
      if (import.meta.env.DEV) {
        console.warn('[pwa] the update-check time could not be stored.', error);
      }
    });
};

/** Tracks the first local moment at which an update started waiting. */
const useAvailableSince = (needRefresh: boolean): number | null => {
  const [availableSince, setAvailableSince] = useState<number | null>(null);

  useEffect(() => {
    if (!needRefresh) {
      setAvailableSince(null);
      return;
    }
    // Keep the first observed time across re-renders and re-registrations.
    setAvailableSince((current) => current ?? Date.now());
  }, [needRefresh]);

  return availableSince;
};

/** Derives the coarse registration state the About diagnostics line reports. */
const useServiceWorkerState = (
  needRefresh: boolean,
  registered: boolean,
): ServiceWorkerState =>
  useMemo(() => {
    if (!serviceWorkerSupported()) {
      return 'unsupported';
    }
    if (needRefresh) {
      return 'waiting';
    }
    return registered ? 'active' : 'registering';
  }, [needRefresh, registered]);

/**
 * Mounts the generated service-worker registration once, at the app root.
 *
 * The hook mirrors the waiting flag into the shell store and tracks when the
 * update first appeared. `applyUpdate` is the only activation path and must be
 * called from the parent-confirmed control in About.
 */
export const usePwaUpdate = (): PwaUpdateState => {
  const [registered, setRegistered] = useState(false);

  const {
    needRefresh: [registrationNeedRefresh],
    offlineReady: [offlineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: () => {
      setRegistered(true);
      recordUpdateCheck();
    },
    onRegisterError: (error: unknown) => {
      if (import.meta.env.DEV) {
        console.warn('[pwa] service-worker registration failed.', error);
      }
    },
  });

  const needRefresh = useShellStore((state) => state.needRefresh);
  const availableSince = useAvailableSince(needRefresh);
  const swState = useServiceWorkerState(needRefresh, registered);
  const runningVersion = useMemo(() => readBuildStamp().appVersion, []);

  useEffect(() => {
    shellStore.getState().setNeedRefresh(registrationNeedRefresh);
  }, [registrationNeedRefresh]);

  const applyUpdate = useCallback(async (): Promise<void> => {
    await updateServiceWorker(true);
  }, [updateServiceWorker]);

  return {
    needRefresh,
    offlineReady,
    swState,
    runningVersion,
    availableSince,
    applyUpdate,
  };
};