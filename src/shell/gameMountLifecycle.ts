import type { GameModule, StorageApi } from '../platform/contract';
import { RegistryError } from '../platform/registry/registry';
import { createGameHost } from './gameHost';
import {
  createMountSession,
  failGameMount,
  listenForGameFailures,
  releaseGameMount,
  stopListeningForGameFailures,
  type MountSession,
  type MountSessionOptions,
} from './gameMountSession';

/**
 * One game's load-and-mount attempt, free of React (CK-2, CK-4).
 *
 * It lazily loads the module, creates the game's own container, composes the
 * host, and hands the resulting session to `gameMountSession.ts`. The hook
 * wraps this in an effect; the session's cancellation token absorbs StrictMode
 * and route changes.
 */

export type { GameMountStatus } from './gameMountSession';

export type GameMountLifecycleOptions = MountSessionOptions;

export type GameMountLifecycle = {
  /** Runs the load/mount attempt; resolves when it settles. */
  start: () => Promise<void>;
  /** Cancels the attempt and releases whatever was mounted. */
  stop: () => void;
};

/** A registry refusal for an unknown or disabled ID returns home, not napping. */
const isRetiredGame = (error: unknown): boolean =>
  error instanceof RegistryError &&
  (error.code === 'unknown-game' || error.code === 'disabled-game');

/**
 * Mounts the loaded module and settles the session: success shows the game, a
 * rejection shows napping, and a cancel releases without reporting a failure.
 */
const mountGame = async (
  session: MountSession,
  module: GameModule,
  root: HTMLDivElement,
  storage: StorageApi,
): Promise<void> => {
  session.module = module;
  const host = createGameHost({
    gameId: session.gameId,
    root,
    storage,
    services: session.services,
    fail: (error) => failGameMount(session, error),
  });
  listenForGameFailures(session);

  try {
    await module.mount(host);
    session.mountFinished = true;
  } catch (error) {
    session.mountFinished = true;
    if (session.cancelled || session.failed) {
      await releaseGameMount(session);
      return;
    }
    failGameMount(session, error);
    return;
  }

  if (session.cancelled || session.failed) {
    await releaseGameMount(session);
    return;
  }
  session.onStatus('mounted');
};

/** The single load → container → storage → mount sequence. */
const loadAndMount = async (session: MountSession): Promise<void> => {
  try {
    const game = await session.services.registry.loadGame(
      session.gameId,
      session.enabledGameIds,
    );
    if (session.cancelled) {
      return;
    }

    const root = document.createElement('div');
    root.className = 'game-stage__root';
    root.dataset.gameContainer = session.gameId;
    session.container = root;

    const storage = await session.services.createStorage(session.gameId);
    if (session.cancelled) {
      return;
    }

    session.stage.appendChild(root);
    await mountGame(session, game.module, root, storage);
  } catch (error) {
    if (session.cancelled) {
      return;
    }
    if (isRetiredGame(error)) {
      session.services.exit();
      return;
    }
    failGameMount(session, error);
  }
};

/** Cancels the attempt; a mount still in flight retires itself when it settles. */
const stopSession = (session: MountSession): void => {
  session.cancelled = true;
  stopListeningForGameFailures(session);
  if (session.mountFinished) {
    void releaseGameMount(session);
    return;
  }
  session.container?.remove();
};

/** Starts and releases the game mount; the hook owns the React lifecycle. */
export const createGameMountLifecycle = (
  options: GameMountLifecycleOptions,
): GameMountLifecycle => {
  const session = createMountSession(options);
  return {
    start: () => loadAndMount(session),
    stop: () => stopSession(session),
  };
};