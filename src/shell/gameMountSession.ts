import type { GameModule } from '../platform/contract';
import { recordDiagnosticError } from '../platform/diagnostics/localDiagnostics';
import type { GameHostServices } from './gameHost';

/**
 * The failure and cleanup state of one game mount attempt (CK-2, CK-4, CK-44).
 *
 * It owns the window failure listeners, the napping transition, and the
 * exactly-once unmount. `gameMountLifecycle.ts` drives the load and mount; this
 * module keeps every exit path - success, rejection, runtime error, cancel -
 * converging on one cleanup.
 */

/** The three states the hosting screen renders. */
export type GameMountStatus = 'loading' | 'mounted' | 'napping';

/** The mutable session every lifecycle helper updates. */
export type MountSession = {
  gameId: string;
  enabledGameIds: readonly string[];
  stage: HTMLElement;
  services: GameHostServices;
  onStatus: (status: GameMountStatus) => void;
  /** Stable handler references so listener removal always matches addition. */
  onError: (event: ErrorEvent) => void;
  onRejection: (event: PromiseRejectionEvent) => void;
  cancelled: boolean;
  failed: boolean;
  mountFinished: boolean;
  unmountCalled: boolean;
  listening: boolean;
  module: GameModule | null;
  container: HTMLDivElement | null;
};

/** What a new session starts from; the flags begin at their pre-mount values. */
export type MountSessionOptions = {
  gameId: string;
  enabledGameIds: readonly string[];
  stage: HTMLElement;
  services: GameHostServices;
  onStatus: (status: GameMountStatus) => void;
};

/**
 * Reports a napping-screen failure. The console line is development-only, but
 * the diagnostics buffer records every failure: `host.fail` is one of the two
 * feeders of the About last-error buffer (design §14.9), and the buffer keeps
 * only the clipped message, never the error payload.
 */
const logGameFailure = (error: unknown): void => {
  if (import.meta.env.DEV) {
    console.error('[game] a game failed; showing the napping screen.', error);
  }
  recordDiagnosticError(error, 'game');
};

/** Watches for uncaught runtime errors from the moment a game starts mounting. */
export const listenForGameFailures = (session: MountSession): void => {
  if (session.listening) {
    return;
  }
  session.listening = true;
  window.addEventListener('error', session.onError);
  window.addEventListener('unhandledrejection', session.onRejection);
};

/** Stops watching window failures; safe to call when nothing was attached. */
export const stopListeningForGameFailures = (session: MountSession): void => {
  if (!session.listening) {
    return;
  }
  session.listening = false;
  window.removeEventListener('error', session.onError);
  window.removeEventListener('unhandledrejection', session.onRejection);
};

/** Retires the module once; a throwing unmount never blocks container removal. */
const unmountOnce = async (session: MountSession): Promise<void> => {
  if (session.unmountCalled || session.module === null) {
    return;
  }
  session.unmountCalled = true;
  try {
    await session.module.unmount();
  } catch (error) {
    logGameFailure(error);
  }
};

/** Stops listening, unmounts at most once, and always removes the container. */
export const releaseGameMount = async (session: MountSession): Promise<void> => {
  stopListeningForGameFailures(session);
  await unmountOnce(session);
  session.container?.remove();
};

/**
 * Routes one mount or runtime failure to the napping state, once.
 *
 * A failure that lands while the mount is still running cannot unmount safely,
 * so it removes the container and lets the lifecycle release the module right
 * after the mount promise settles.
 */
export const failGameMount = (session: MountSession, error: unknown): void => {
  if (session.cancelled || session.failed) {
    return;
  }
  session.failed = true;
  logGameFailure(error);
  stopListeningForGameFailures(session);
  session.onStatus('napping');
  if (session.mountFinished) {
    void releaseGameMount(session);
    return;
  }
  session.container?.remove();
};

/**
 * Creates the session and wires its two window handlers to the failure path.
 *
 * The handlers are stored on the session rather than recreated so `release`
 * removes the exact listeners that were added.
 */
export const createMountSession = (options: MountSessionOptions): MountSession => {
  const session: MountSession = {
    ...options,
    onError: () => undefined,
    onRejection: () => undefined,
    cancelled: false,
    failed: false,
    mountFinished: false,
    unmountCalled: false,
    listening: false,
    module: null,
    container: null,
  };
  session.onError = (event) => failGameMount(session, event.error ?? new Error(event.message));
  session.onRejection = (event) => failGameMount(session, event.reason);
  return session;
};