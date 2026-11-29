/**
 * The runtime extension registry (BR-1, BR-3, BR-4, BR-5).
 *
 * It serves the catalogue in discovery order, exposes the quarantine report,
 * and loads a game module only when the game is known and enabled. No game is
 * imported or named here: a new folder reaches the catalogue through
 * `glob.ts` alone.
 */

import type { GameManifest, GameModule, MiniGame } from '../contract';
import type { DiscoveredGame, DiscoveryResult, Quarantine } from './discovery';

/** Every way a load request can be refused. */
export type RegistryErrorCode = 'unknown-game' | 'disabled-game' | 'invalid-module';

/** A typed load failure, so callers branch on `code` instead of messages. */
export class RegistryError extends Error {
  readonly code: RegistryErrorCode;
  readonly gameId: string;

  constructor(code: RegistryErrorCode, gameId: string, message: string) {
    super(message);
    this.name = 'RegistryError';
    this.code = code;
    this.gameId = gameId;
  }
}

/** The surface the shell, hub, and parent area consume. */
export type Registry = {
  /** Manifests in stable ID order, optionally limited to the enabled IDs. */
  catalogue(enabledIds?: readonly string[]): GameManifest[];
  /** Folders excluded at discovery time, for diagnostics. */
  readonly quarantined: readonly Quarantine[];
  /**
   * Lazily loads one known game. When `enabledIds` is supplied (as the shell
   * always does), a game outside it is refused before its loader runs; an
   * omitted list means the caller has already checked enablement.
   */
  loadGame(id: string, enabledIds?: readonly string[]): Promise<MiniGame>;
};

/** A game module is exactly the contract's `{ mount, unmount }` pair. */
const isGameModule = (value: unknown): value is GameModule => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return typeof candidate.mount === 'function' && typeof candidate.unmount === 'function';
};

const requireGameModule = (value: unknown, gameId: string): GameModule => {
  if (!isGameModule(value)) {
    throw new RegistryError(
      'invalid-module',
      gameId,
      `Game "${gameId}" must default-export an object with mount and unmount functions.`,
    );
  }
  return value;
};

/**
 * Builds the registry from one discovery result.
 *
 * Both refusal checks run before the loader is invoked, so a disabled game's
 * code is never even requested (BR-4).
 */
export const createRegistry = (discovered: DiscoveryResult): Registry => {
  const gamesById = new Map<string, DiscoveredGame>(
    discovered.games.map((game) => [game.manifest.id, game]),
  );

  const catalogue = (enabledIds?: readonly string[]): GameManifest[] => {
    const manifests = discovered.games.map((game) => game.manifest);
    if (enabledIds === undefined) {
      return manifests;
    }
    const enabled = new Set(enabledIds);
    return manifests.filter((manifest) => enabled.has(manifest.id));
  };

  const loadGame = async (id: string, enabledIds?: readonly string[]): Promise<MiniGame> => {
    const game = gamesById.get(id);
    if (game === undefined) {
      throw new RegistryError('unknown-game', id, `No game named "${id}" is installed.`);
    }
    if (enabledIds !== undefined && !enabledIds.includes(id)) {
      throw new RegistryError('disabled-game', id, `Game "${id}" is disabled.`);
    }

    const loaded = await game.loader();
    return { manifest: game.manifest, module: requireGameModule(loaded, id) };
  };

  return { catalogue, quarantined: discovered.quarantined, loadGame };
};