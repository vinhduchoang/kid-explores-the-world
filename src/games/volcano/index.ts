/**
 * Volcano Lab's extension entry point (CK-2, CK-22).
 *
 * The registry lazy-loads this module only when the child opens the game, so
 * Phaser and the scene never enter the hub's initial payload. `mount` creates
 * the game inside the host's own container; `unmount` stops the flow, cancels
 * the guide and narration, then awaits the shared contract teardown before the
 * host mounts anything else.
 */

import Phaser from 'phaser';

import { destroyPhaserGame, type GameHost, type GameModule } from '../../platform/contract';
import { createVolcanoGameConfig } from './sceneConfig';
import { VolcanoScene, type VolcanoLiveScene } from './scenes/VolcanoScene';
import { bindGameTestAdapter } from './testAdapter';

/** One live mount; there is never more than one per game screen. */
type ActiveVolcanoGame = {
  game: Phaser.Game;
  host: GameHost;
  scene: VolcanoScene;
  unbindTest: () => void;
};

let active: ActiveVolcanoGame | null = null;

/** Creates the game on the host root and binds the E2E reader. */
const mount = async (host: GameHost): Promise<void> => {
  if (active !== null) {
    await unmount();
  }

  const live: VolcanoLiveScene = { current: null };
  const scene = new VolcanoScene({ host, live });
  const game = new Phaser.Game(createVolcanoGameConfig(host.root, scene));

  try {
    const unbindTest = bindGameTestAdapter(host.test, () => live.current);
    active = { game, host, scene, unbindTest };
  } catch (error) {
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
  current.unbindTest();
  current.scene.cancelFlow();
  current.host.guide.cancelAll();
  current.host.narration.cancel();
  await destroyPhaserGame(current.game);
};

const volcanoGame: GameModule = { mount, unmount };

export default volcanoGame;