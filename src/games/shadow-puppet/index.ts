/**
 * The Shadow Puppet Festival's extension entry point (HR-1, CK-19).
 *
 * The registry lazy-loads this module only when the child opens the game, so
 * Phaser and the scene never enter the hub's initial payload. `mount` creates
 * the game inside the host's own container and installs the window failure
 * guard for the lifetime of the mount; `unmount` releases the guard, stops the
 * story flow, cancels the guide and narration, then awaits the shared contract
 * teardown before the host mounts anything else.
 */

import Phaser from 'phaser';

import {
  destroyPhaserGame,
  guardMount,
  installMountFailureGuard,
  type GameHost,
  type GameModule,
} from '../../platform/contract';
import { createFestivalGameConfig } from './sceneConfig';
import { FestivalScene, type FestivalLiveScene } from './scenes/FestivalScene';
import { bindGameTestAdapter } from './testAdapter';

/** One live mount; there is never more than one per game screen. */
type ActiveFestivalGame = {
  game: Phaser.Game;
  host: GameHost;
  scene: FestivalScene;
  unbindTest: () => void;
  releaseFailureListeners: () => void;
};

let active: ActiveFestivalGame | null = null;

/** Creates the game on the host root and binds the E2E reader. */
const mount = async (host: GameHost): Promise<void> => {
  if (active !== null) {
    await unmount();
  }

  const live: FestivalLiveScene = { current: null };
  const scene = new FestivalScene({ host, live });
  // A construction throw routes to the host's napping screen; there is then
  // nothing mounted to register or tear down.
  const game = guardMount(host, 'shadow-puppet', () =>
    new Phaser.Game(createFestivalGameConfig(host.root, scene)),
  );
  if (game === null) {
    return;
  }

  const releaseFailureListeners = installMountFailureGuard('shadow-puppet', host);
  try {
    const unbindTest = bindGameTestAdapter(host.test, () => live.current);
    active = { game, host, scene, unbindTest, releaseFailureListeners };
  } catch (error) {
    releaseFailureListeners();
    await destroyPhaserGame(game);
    throw error;
  }
};

/** Tears down this mount exactly once; safe when nothing is mounted. */
const unmount = async (): Promise<void> => {
  const current = active;
  if (current === null) {
    return;
  }

  active = null;
  current.releaseFailureListeners();
  current.unbindTest();
  current.scene.cancelFlow();
  current.host.guide.cancelAll();
  current.host.narration.cancel();
  await destroyPhaserGame(current.game);
};

const shadowPuppetGame: GameModule = { mount, unmount };

export default shadowPuppetGame;