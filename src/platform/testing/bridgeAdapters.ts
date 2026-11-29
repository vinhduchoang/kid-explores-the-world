/**
 * Per-game adapter records and step hooks for the E2E bridge (step 20; CK-4).
 *
 * The bridge owns one stable `GameTestAdapter` record per game. The host hands
 * that exact object to the game as `host.test`, the game installs its live
 * readers into it, and the bridge reads the same record, so Playwright and the
 * game observe one object rather than two copies.
 */

import type { GameTestAdapter, TargetRect } from '../contract';
import { shellStore } from '../../shell/store';

/** One stable adapter per game; the game and Playwright share the record. */
const gameAdapters = new Map<string, GameTestAdapter>();

/** Game IDs whose next mount request must reject exactly once. */
const armedMountFailures = new Set<string>();

/** Returns the game's stable adapter record, creating it on first ask. */
const currentGameTestAdapter = (gameId: string): GameTestAdapter => {
  const existing = gameAdapters.get(gameId);
  if (existing !== undefined) {
    return existing;
  }

  const adapter: GameTestAdapter = {
    state: () => null,
    targetRect: () => null,
    complete: () => undefined,
  };
  gameAdapters.set(gameId, adapter);
  return adapter;
};

/**
 * The host-test provider registered on the step-14 seam.
 *
 * An armed `forceMountFailureOnce` throws here: `createGameHost` runs inside the
 * host's mount attempt, which already catches any throw and routes it to the
 * napping screen. This keeps the one-shot mount failure inside the existing
 * seam instead of adding a field to `GameHost` (step 17's enforced contract has
 * no such field). The `_fixtures-broken` extension exercises the same failure
 * containment end to end without the bridge.
 */
export const provideHostTest = (gameId: string): GameTestAdapter => {
  if (armedMountFailures.delete(gameId)) {
    throw new Error(`Forced mount failure for "${gameId}" (one-shot E2E bridge).`);
  }
  return currentGameTestAdapter(gameId);
};

/** The game whose screen is open, or `null` on any non-game screen. */
const currentGameId = (): string | null => shellStore.getState().currentGameId;

/** Delegates to the open game's adapter; `null` when no game is mounted. */
export const getTargetRect = (id: string): TargetRect | null => {
  const gameId = currentGameId();
  if (gameId === null) {
    return null;
  }
  return gameAdapters.get(gameId)?.targetRect(id) ?? null;
};

/** Completes one pending game step; false when no game owns a step by that ID. */
export const completeGuideStep = (id: string): boolean => {
  const gameId = currentGameId();
  if (gameId === null) {
    return false;
  }

  const adapter = gameAdapters.get(gameId);
  if (adapter === undefined) {
    return false;
  }
  adapter.complete(id);
  return true;
};

/** Arms a one-shot mount rejection for the next request for this game ID. */
export const forceMountFailureOnce = (id: string): void => {
  armedMountFailures.add(id);
};

/**
 * Returns the state the game itself publishes through its adapter record.
 * A game that never mounted has no record yet and reports `null`; the copy
 * keeps a test script from mutating the game's live state.
 */
export const getGameState = (gameId: string): unknown => {
  const adapter = gameAdapters.get(gameId);
  return adapter === undefined ? null : structuredClone(adapter.state());
};