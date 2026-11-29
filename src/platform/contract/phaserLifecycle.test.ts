import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  DESTROY_FALLBACK_MS,
  destroyPhaserGame,
  type DestroyablePhaserGame,
} from './phaserLifecycle';

/** What a fake game's `destroy()` does: fire the event, stay silent, or throw. */
type DestroyBehavior = 'emit' | 'defer' | 'throw';

type FakeGame = DestroyablePhaserGame & {
  /** Every `removeCanvas` flag passed to `destroy`, in call order. */
  destroyCalls: boolean[];
  /** Fires the registered `destroy` listener, like Phaser's `runDestroy`. */
  emitDestroy: () => void;
};

/** Builds the smallest game that satisfies the helper's structural type. */
const createFakeGame = (behavior: DestroyBehavior = 'emit'): FakeGame => {
  let destroyListener: (() => void) | null = null;

  const game: FakeGame = {
    destroyCalls: [],

    emitDestroy: () => destroyListener?.(),

    destroy(removeCanvas: boolean): void {
      game.destroyCalls.push(removeCanvas);
      if (behavior === 'throw') {
        throw new Error('canvas is already gone');
      }
      if (behavior === 'emit') {
        game.emitDestroy();
      }
    },

    events: {
      once(event: 'destroy', callback: () => void): unknown {
        expect(event).toBe('destroy');
        destroyListener = callback;
        return game.events;
      },
    },
  };

  return game;
};

/** Observes whether a promise settled without awaiting it. */
const watchSettlement = (promise: Promise<void>): (() => boolean) => {
  let settled = false;
  void promise.then(() => {
    settled = true;
  });
  return () => settled;
};

/**
 * Compile-time pin: the installed Phaser.Game typings must satisfy the helper's
 * structural contract, so the consumers that pass a real game keep type-checking.
 */
type PhaserGameSurface = {
  destroy(removeCanvas: boolean, noReturn?: boolean): void;
  events: { once(event: string | symbol, callback: () => void): unknown };
};

/** Identity function whose parameter type is the compile-time assertion. */
const acceptsPhaserGame = (game: PhaserGameSurface): DestroyablePhaserGame => game;

describe('destroyPhaserGame', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('accepts the Phaser.Game surface through its structural type', () => {
    expect(acceptsPhaserGame).toBeTypeOf('function');
  });

  it('removes the canvas and resolves only once the destroy event fires', async () => {
    vi.useFakeTimers();
    const game = createFakeGame('defer');
    const promise = destroyPhaserGame(game);
    const hasSettled = watchSettlement(promise);

    await Promise.resolve();
    expect(hasSettled()).toBe(false);

    game.emitDestroy();
    await promise;

    expect(hasSettled()).toBe(true);
    expect(game.destroyCalls).toEqual([true]);
  });

  it.each([null, undefined])('resolves immediately when the game is %s', async (game) => {
    vi.useFakeTimers();

    await expect(destroyPhaserGame(game)).resolves.toBeUndefined();
  });

  it('resolves when destroy throws synchronously, reporting it in development', async () => {
    vi.useFakeTimers();
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const game = createFakeGame('throw');

    await expect(destroyPhaserGame(game)).resolves.toBeUndefined();

    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[contract] Phaser game teardown threw; treating the game as torn down.',
    );
    expect(warning.mock.calls[0][1]).toBeInstanceOf(Error);
  });

  it('stays silent in production when destroy throws', async () => {
    vi.useFakeTimers();
    vi.stubEnv('DEV', false);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await expect(destroyPhaserGame(createFakeGame('throw'))).resolves.toBeUndefined();

    expect(warning).not.toHaveBeenCalled();
  });

  it('resolves after a bounded fallback when the destroy event never fires', async () => {
    vi.useFakeTimers();
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const game = createFakeGame('defer');
    const promise = destroyPhaserGame(game);
    const hasSettled = watchSettlement(promise);

    await vi.advanceTimersByTimeAsync(DESTROY_FALLBACK_MS - 1);
    expect(hasSettled()).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    await expect(promise).resolves.toBeUndefined();

    expect(game.destroyCalls).toEqual([true]);
    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[contract] Phaser did not emit destroy; continuing after the fallback timeout.',
    );
  });

  it('stays silent in production on the fallback path', async () => {
    vi.useFakeTimers();
    vi.stubEnv('DEV', false);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const promise = destroyPhaserGame(createFakeGame('defer'));

    await vi.advanceTimersByTimeAsync(DESTROY_FALLBACK_MS);
    await expect(promise).resolves.toBeUndefined();

    expect(warning).not.toHaveBeenCalled();
  });

  it('settles once and cancels the fallback when destroy fires more than once', async () => {
    vi.useFakeTimers();
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const game = createFakeGame('defer');
    const promise = destroyPhaserGame(game);

    game.emitDestroy();
    game.emitDestroy();
    await promise;
    await vi.advanceTimersByTimeAsync(DESTROY_FALLBACK_MS);

    expect(game.destroyCalls).toEqual([true]);
    expect(warning).not.toHaveBeenCalled();
  });
});