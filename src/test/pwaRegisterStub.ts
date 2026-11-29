import { useSyncExternalStore } from 'react';
import type { RegisterSWOptions } from 'vite-plugin-pwa/types';

/**
 * Unit-test stand-in for vite-plugin-pwa's `virtual:pwa-register/react`.
 *
 * The virtual module exists only inside a VitePWA build, so `vitest.config.ts`
 * aliases it to this controllable fake. The fake keeps the real hook's return
 * shape and records every update request, which lets unit tests prove that an
 * update is applied only after the parent's confirmation.
 */

export type PwaRegisterSnapshot = {
  needRefresh: boolean;
  offlineReady: boolean;
};

let snapshot: PwaRegisterSnapshot = { needRefresh: false, offlineReady: false };
let activeOptions: RegisterSWOptions | undefined;
let updateFailure: Error | null = null;
const listeners = new Set<() => void>();

/** Every reload-request argument passed to the fake service-worker updater. */
export const updateServiceWorkerCalls: Array<boolean | undefined> = [];

const emit = (): void => {
  for (const listener of listeners) {
    listener();
  }
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = (): PwaRegisterSnapshot => snapshot;

/** Resets the fake registration between tests. */
export const resetPwaRegister = (): void => {
  snapshot = { needRefresh: false, offlineReady: false };
  activeOptions = undefined;
  updateFailure = null;
  updateServiceWorkerCalls.length = 0;
  listeners.clear();
};

/** Makes the next fake update request reject, exercising the failure path. */
export const failNextUpdateServiceWorker = (): void => {
  updateFailure = new Error('simulated update failure');
};

/** Simulates a completed registration (the generated `onRegisteredSW` hook). */
export const simulatePwaRegistered = (): void => {
  activeOptions?.onRegisteredSW?.('/sw.js', undefined);
};

/** Simulates a waiting service worker and its `onNeedRefresh` callback. */
export const simulatePwaNeedRefresh = (): void => {
  snapshot = { ...snapshot, needRefresh: true };
  activeOptions?.onNeedRefresh?.();
  emit();
};

/** Simulates the first-install `onOfflineReady` callback. */
export const simulatePwaOfflineReady = (): void => {
  snapshot = { ...snapshot, offlineReady: true };
  activeOptions?.onOfflineReady?.();
  emit();
};

/**
 * Drop-in replacement for `useRegisterSW`.
 *
 * The setters are inert because the production hook never writes its tuple
 * directly: the waiting flag flows out through the shell store instead.
 */
export const useRegisterSW = (options: RegisterSWOptions = {}) => {
  activeOptions = options;
  const state = useSyncExternalStore(subscribe, getSnapshot);

  return {
    needRefresh: [state.needRefresh, () => undefined] as const,
    offlineReady: [state.offlineReady, () => undefined] as const,
    updateServiceWorker: async (reloadPage?: boolean): Promise<void> => {
      updateServiceWorkerCalls.push(reloadPage);
      const failure = updateFailure;
      updateFailure = null;
      if (failure) {
        throw failure;
      }
    },
  };
};