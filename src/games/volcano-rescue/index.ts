/**
 * The Volcano Rescue extension entry point (BR-RESCUE-01, CK-19).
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
import { createRescueGameConfig } from './sceneConfig';
import { RescueScene, type RescueLiveScene } from './scenes/RescueScene';
import { bindGameTestAdapter } from './testAdapter';

/** One live mount; there is never more than one per game screen. */
type ActiveRescueGame = {
  game: Phaser.Game;
  host: GameHost;
  scene: RescueScene;
  unbindTest: () => void;
  releaseFailureListeners: () => void;
};

let active: ActiveRescueGame | null = null;

/** Creates the game on the host root and binds the E2E reader. */
const mount = async (host: GameHost): Promise<void> => {
  if (active !== null) {
    await unmount();
  }

  const live: RescueLiveScene = { current: null };
  const scene = new RescueScene({ host, live });
  // A construction throw routes to the host's napping screen; there is then
  // nothing mounted to register or tear down.
  const game = guardMount(host, 'volcano-rescue', () =>
    new Phaser.Game(createRescueGameConfig(host.root, scene)),
  );
  if (game === null) {
    return;
  }

  const releaseFailureListeners = installMountFailureGuard('volcano-rescue', host);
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

const volcanoRescueGame: GameModule = { mount, unmount };

export default volcanoRescueGame;