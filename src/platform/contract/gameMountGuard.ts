/**
 * The one mount-failure routing seam every game shares (CK-24, BR-3).
 *
 * A game can fail in four places: while its Phaser instance is constructed,
 * while its scene builds its objects, in an uncaught window error, or in an
 * unhandled rejection. Every one of them converges on `host.fail`, which the
 * shell turns into the friendly "game is napping" screen, and every one leaves
 * a development trace that carries the caller's game tag (the project's
 * log-before-swallowing discipline for a failure the game intentionally does
 * not rethrow).
 *
 * The module imports only contract types, so the routing and the listener
 * lifecycle are unit-tested with a fake host and a fake window.
 */

import { createDevLogger } from './devLogger';
import type { GameHost } from './types';

/** The one host capability a failure is routed to. */
export type FailureHost = Pick<GameHost, 'fail'>;

/** The two window events that report an uncaught failure. */
export type FailureEventType = 'error' | 'unhandledrejection';

/**
 * The listener surface the guard needs.
 *
 * `window` satisfies it structurally; tests pass a recording stand-in. The
 * event stays `unknown` because the guard must read both an `ErrorEvent`
 * (`error`/`message`) and a `PromiseRejectionEvent` (`reason`).
 */
export type FailureEventSource = {
  addEventListener(type: FailureEventType, listener: (event: unknown) => void): void;
  removeEventListener(type: FailureEventType, listener: (event: unknown) => void): void;
};

/** Reads the failure an uncaught event carries. */
const failureOf = (event: unknown): unknown => {
  if (typeof event !== 'object' || event === null) {
    return event;
  }
  if ('reason' in event) {
    // PromiseRejectionEvent: the rejected value itself.
    return (event as { reason?: unknown }).reason;
  }
  const { error, message } = event as { error?: unknown; message?: unknown };
  if (error !== undefined && error !== null) {
    // ErrorEvent: the thrown value; `null` for a cross-origin script error.
    return error;
  }
  return typeof message === 'string' ? new Error(message) : event;
};

/**
 * Routes one failure to the host's napping screen and logs it in development.
 *
 * `tag` names the caller so a development trace still identifies which game
 * failed, without the contract knowing any game's name.
 */
export const routeToHost = (host: FailureHost, tag: string, error: unknown): void => {
  createDevLogger(tag)('a failure reached the game; showing the napping screen.', error);
  host.fail(error);
};

/**
 * Runs one mount step and reports what it produced.
 *
 * A synchronous throw is routed to the host and reported as `null`, so the
 * caller stops mounting instead of propagating to the shell twice. An async
 * failure is never caught here; the window guard and the story loop's own
 * failure path own those.
 */
export const guardMount = <T>(host: FailureHost, tag: string, start: () => T): T | null => {
  try {
    return start();
  } catch (error) {
    routeToHost(host, tag, error);
    return null;
  }
};

/**
 * Installs the window failure listeners for the lifetime of one mount.
 *
 * Returns the remover that unregisters both listeners; the entry module calls
 * it before its destroy await, so a later mount never sees a stale host.
 */
export const installMountFailureGuard = (
  tag: string,
  host: FailureHost,
  source: FailureEventSource | undefined = typeof window === 'undefined' ? undefined : window,
): (() => void) => {
  if (source === undefined) {
    return () => undefined;
  }

  const onFailure = (event: unknown): void => {
    routeToHost(host, tag, failureOf(event));
  };
  source.addEventListener('error', onFailure);
  source.addEventListener('unhandledrejection', onFailure);

  return () => {
    source.removeEventListener('error', onFailure);
    source.removeEventListener('unhandledrejection', onFailure);
  };
};