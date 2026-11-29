/**
 * Shared Phaser lifecycle helpers, framework-agnostic by design.
 *
 * Every game and the hub tear down their own Phaser instance the same way:
 * call `destroy(true)` (remove the canvas, never pass `noReturn`), then wait for
 * the game-level `destroy` event before mounting anything else. Phaser defers
 * `destroy()` to its next frame, so that event is the confirmation that the
 * engine actually released the canvas and its rendering context.
 *
 * The module deliberately does not import Phaser: callers pass a real
 * `Phaser.Game` (which satisfies `DestroyablePhaserGame` structurally) and unit
 * tests drive a plain fake. Living in the contract layer is what lets the shell
 * and every game share one implementation, because games may import only
 * `src/platform/contract/*`.
 */

/** The subset of `Phaser.Game` needed to await teardown. */
export interface DestroyablePhaserGame {
  /** Flags the game for teardown; `true` removes the canvas from the DOM. */
  destroy(removeCanvas: boolean): void;
  /** The game-level event emitter that broadcasts `destroy`. */
  events: {
    once(event: 'destroy', callback: () => void): unknown;
  };
}

/**
 * Upper bound for waiting on the `destroy` event.
 *
 * Phaser emits the event on the frame after `destroy()` is requested, normally
 * one animation frame. The bound only matters when that frame never runs — a
 * game that never booted, an already-destroyed instance, or a backgrounded tab
 * — where waiting for the event alone would hang the exit forever.
 */
export const DESTROY_FALLBACK_MS = 1_000;

/**
 * Destroys one Phaser game and resolves once the engine confirms teardown.
 *
 * Best effort by design: a missing game, a synchronous teardown throw, or an
 * engine that never emits `destroy` all resolve instead of rejecting, because
 * leaving a game must always complete. The fallback timer is cancelled when the
 * event or the throw settles the promise, so a normal teardown leaves nothing
 * pending. Failures are reported in development only.
 */
export const destroyPhaserGame = (
  game: DestroyablePhaserGame | null | undefined,
): Promise<void> => {
  if (game === null || game === undefined) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    let settled = false;
    let fallbackTimer: ReturnType<typeof setTimeout>;

    const settle = (): void => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(fallbackTimer);
      resolve();
    };

    fallbackTimer = setTimeout(() => {
      if (import.meta.env.DEV) {
        console.warn(
          '[contract] Phaser did not emit destroy; continuing after the fallback timeout.',
        );
      }
      settle();
    }, DESTROY_FALLBACK_MS);

    try {
      game.events.once('destroy', settle);
      game.destroy(true);
    } catch (error) {
      // A game that never booted has nothing left to release; the exit path
      // must still complete so the player can return to the hub.
      if (import.meta.env.DEV) {
        console.warn(
          '[contract] Phaser game teardown threw; treating the game as torn down.',
          error,
        );
      }
      settle();
    }
  });
};