import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  guardMount,
  installMountFailureGuard,
  routeToHost,
  type FailureEventSource,
  type FailureEventType,
} from './gameMountGuard';

/**
 * The mount-failure guard's unit contract (CK-24).
 *
 * A mount throw, an uncaught window error, and an unhandled rejection all
 * converge on `host.fail`, the window listeners exist only while the game is
 * mounted, and every development trace carries the caller's game tag. The
 * suite uses a fake host and a fake window, so it never boots Phaser.
 */

/** The caller tag every mount passes; the contract itself never names a game. */
const GAME_TAG = 'test-game';

/** A window stand-in that records its listeners so their lifecycle is observable. */
const createFailureSource = (): FailureEventSource & {
  emit(type: FailureEventType, event: unknown): void;
  listenerCount(type: FailureEventType): number;
} => {
  const listeners = new Map<FailureEventType, Set<(event: unknown) => void>>([
    ['error', new Set()],
    ['unhandledrejection', new Set()],
  ]);

  return {
    addEventListener: (type, listener) => {
      listeners.get(type)?.add(listener);
    },
    removeEventListener: (type, listener) => {
      listeners.get(type)?.delete(listener);
    },
    emit: (type, event) => {
      for (const listener of listeners.get(type) ?? []) {
        listener(event);
      }
    },
    listenerCount: (type) => listeners.get(type)?.size ?? 0,
  };
};

/** The one host capability the guard needs. */
const createHost = (): { fail: (error: unknown) => void } => ({ fail: vi.fn() });

/** Keeps an expected DEV failure log out of the test output. */
const silenceWarnings = (): ReturnType<typeof vi.spyOn> =>
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('guardMount', () => {
  it('returns what the mount step produced', () => {
    const host = createHost();

    expect(guardMount(host, GAME_TAG, () => 42)).toBe(42);
    expect(host.fail).not.toHaveBeenCalled();
  });

  it('routes a synchronous mount throw to host.fail and reports no mount', () => {
    silenceWarnings();
    const host = createHost();
    const error = new Error('Phaser could not start');

    const mounted = guardMount(host, GAME_TAG, () => {
      throw error;
    });

    expect(mounted).toBeNull();
    expect(host.fail).toHaveBeenCalledWith(error);
  });
});

describe('routeToHost', () => {
  it('fails the host with the same error and logs in DEV', () => {
    const warn = silenceWarnings();
    const host = createHost();
    const error = new Error('a story transition broke');

    routeToHost(host, GAME_TAG, error);

    expect(host.fail).toHaveBeenCalledWith(error);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`[${GAME_TAG}]`), error);
  });
});

describe('installMountFailureGuard', () => {
  it('watches both window failure events while mounted', () => {
    const source = createFailureSource();

    installMountFailureGuard(GAME_TAG, createHost(), source);

    expect(source.listenerCount('error')).toBe(1);
    expect(source.listenerCount('unhandledrejection')).toBe(1);
  });

  it('routes an uncaught window error to the host', () => {
    silenceWarnings();
    const source = createFailureSource();
    const host = createHost();
    const error = new Error('uncaught');
    installMountFailureGuard(GAME_TAG, host, source);

    source.emit('error', { error, message: 'uncaught' });

    expect(host.fail).toHaveBeenCalledWith(error);
  });

  it('routes an unhandled rejection reason to the host', () => {
    silenceWarnings();
    const source = createFailureSource();
    const host = createHost();
    const reason = new Error('rejected');
    installMountFailureGuard(GAME_TAG, host, source);

    source.emit('unhandledrejection', { reason });

    expect(host.fail).toHaveBeenCalledWith(reason);
  });

  it('builds an Error from the message when the browser hides the error', () => {
    silenceWarnings();
    const source = createFailureSource();
    const host = createHost();
    installMountFailureGuard(GAME_TAG, host, source);

    source.emit('error', { error: null, message: 'cross-origin failure' });

    expect(host.fail).toHaveBeenCalledWith(new Error('cross-origin failure'));
  });

  it('stops watching both events when the returned remover runs', () => {
    const source = createFailureSource();
    const host = createHost();
    const removeListeners = installMountFailureGuard(GAME_TAG, host, source);

    removeListeners();

    expect(source.listenerCount('error')).toBe(0);
    expect(source.listenerCount('unhandledrejection')).toBe(0);
    source.emit('error', { error: new Error('late') });
    expect(host.fail).not.toHaveBeenCalled();
  });

  it('is inert when the page has no window failure source', () => {
    const host = createHost();
    const removeListeners = installMountFailureGuard(GAME_TAG, host, undefined);

    expect(() => removeListeners()).not.toThrow();
    expect(host.fail).not.toHaveBeenCalled();
  });
});