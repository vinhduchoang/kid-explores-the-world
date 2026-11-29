import { useLayoutEffect, useRef, type RefObject } from 'react';

import { destroyPhaserGame, type GameManifest } from '../platform/contract';
import { recordDiagnosticError } from '../platform/diagnostics/localDiagnostics';

/**
 * The one Phaser game's lifecycle (CK-2, CK-24, CK-33).
 *
 * Phaser is imported lazily, so the shell's initial payload and unit tests
 * never evaluate a canvas library. StrictMode runs setup -> cleanup -> setup,
 * and the enabled set can change while a lazy import is still loading, so every
 * run of this effect appends its work to one queue: a creation waits for the
 * previous game's teardown — including a creation cancelled mid-load — before
 * the host is cleared and the next canvas is built. The hub therefore never
 * holds two canvases or two live WebGL contexts.
 */

/** The hub game type without putting Phaser in the shell's module graph. */
type ClubhouseGame = Awaited<ReturnType<typeof import('./ClubhouseGame').createClubhouseGame>>;

type ClubhouseGameModule = typeof import('./ClubhouseGame');

/** One effect run's mutable state, shared by its async body and its cleanup. */
type GameLifecycle = {
  game: ClubhouseGame | null;
  cancelled: boolean;
};

/**
 * Removes whatever canvas an earlier game left in the dedicated host.
 *
 * Phaser emits its `destroy` event *before* it removes the canvas, and a game
 * that never finished booting may only release the canvas after the teardown
 * fallback. Clearing the host before each creation is what guarantees the
 * clubhouse shows at most one canvas even when the previous teardown lands late.
 */
const clearHostCanvas = (host: HTMLElement): void => {
  host.replaceChildren();
};

/**
 * Reports a clubhouse start or lifecycle failure without dropping the hub.
 *
 * A blocked canvas leaves the DOM overlays, narration, and navigation working,
 * so the failure is swallowed (CK-44); the development console line and the
 * parent About last-error buffer are what keep it observable (CK-57).
 */
const logClubhouseFailure = (error: unknown): void => {
  if (import.meta.env.DEV) {
    console.warn('[clubhouse] the game failed; the hub continues without its canvas.', error);
  }
  recordDiagnosticError(error, 'game');
};

/** Loads Phaser and builds the game, or `null` when canvas is unavailable. */
const startClubhouseGame = async (
  host: HTMLElement,
  enabledGames: readonly GameManifest[],
  onStationTap: (gameId: string) => void,
): Promise<ClubhouseGame | null> => {
  let gameModule: ClubhouseGameModule;
  try {
    gameModule = await import('./ClubhouseGame');
  } catch (error: unknown) {
    // The clubhouse degrades instead of crashing; the hub screen keeps
    // rendering its overlays over an empty host (CK-44).
    logClubhouseFailure(error);
    return null;
  }
  return gameModule.createClubhouseGame({ host, enabledGames, onStationTap });
};

/**
 * Creates and destroys the clubhouse game for as long as the hub is mounted.
 * Re-running (a changed catalogue) recreates the scene with the new stations.
 */
export const useClubhouseGame = (
  hostRef: RefObject<HTMLDivElement | null>,
  enabledGames: readonly GameManifest[],
  onStationTap: (gameId: string) => void,
): void => {
  // The tap handler is read at click time, so a parent callback whose identity
  // changes on re-render never rebuilds the scene and its canvas.
  const onStationTapRef = useRef(onStationTap);
  onStationTapRef.current = onStationTap;

  const queueRef = useRef<Promise<void>>(Promise.resolve());

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (host === null) {
      return undefined;
    }

    const lifecycle: GameLifecycle = { game: null, cancelled: false };

    const transition = queueRef.current.then(async () => {
      if (lifecycle.cancelled) {
        return;
      }
      clearHostCanvas(host);
      const game = await startClubhouseGame(host, enabledGames, (gameId) =>
        onStationTapRef.current(gameId),
      );
      if (lifecycle.cancelled) {
        // A cancelled creation still owns its canvas until this await settles;
        // keeping the destroy inside this queue slot is what makes the next
        // creation wait for it.
        await destroyPhaserGame(game);
        return;
      }
      lifecycle.game = game;
    });
    // A failed transition must not freeze the queue: the next effect run still
    // has to start or tear down its game. Report the failure and continue with
    // the hub's canvas-free fallback.
    queueRef.current = transition.catch(logClubhouseFailure);

    return () => {
      lifecycle.cancelled = true;
      const current = lifecycle.game;
      lifecycle.game = null;
      if (current === null) {
        return;
      }
      const destroyed = destroyPhaserGame(current);
      queueRef.current = queueRef.current.then(() => destroyed);
    };
  }, [hostRef, enabledGames]);
};