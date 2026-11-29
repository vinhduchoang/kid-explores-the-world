import { useEffect, useState } from 'react';

import type { GameHostServices } from './gameHost';
import { createGameMountLifecycle, type GameMountStatus } from './gameMountLifecycle';

/**
 * Mounts one game for as long as `gameId` is playable (CK-2, CK-4).
 *
 * The effect is keyed by `gameId`. Each run gets its own cancellation token
 * and lifecycle controller, so StrictMode's setup/cleanup/setup cycle and a
 * route change during a slow dynamic import both settle without a ghost game
 * or a double unmount.
 */

export type { GameMountStatus } from './gameMountLifecycle';

export type UseGameMountOptions = {
  /** The playable game, or `null` when the shell has none to host. */
  gameId: string | null;
  /** The parent's enabled IDs, passed to the registry's refusal gate. */
  enabledGameIds: readonly string[];
  /** The shell-owned stage the game's container is appended to. */
  stage: HTMLElement | null;
  services: GameHostServices;
};

/**
 * Starts and releases the game mount; returns the state the screen renders.
 *
 * `enabledGameIds` is folded into a string key: the effect must restart when
 * the list changes, but an equivalent array recreated by a selector must not
 * remount a healthy game.
 */
export const useGameMount = ({
  gameId,
  enabledGameIds,
  stage,
  services,
}: UseGameMountOptions): GameMountStatus => {
  const [status, setStatus] = useState<GameMountStatus>('loading');
  const enabledKey = enabledGameIds.join('\u0000');

  useEffect(() => {
    if (gameId === null || stage === null) {
      return undefined;
    }

    setStatus('loading');
    const lifecycle = createGameMountLifecycle({
      gameId,
      enabledGameIds,
      stage,
      services,
      onStatus: setStatus,
    });
    void lifecycle.start();

    return () => lifecycle.stop();
    // `enabledKey` represents the array's contents for effect equality.
  }, [gameId, stage, enabledKey, services]);

  return status;
};