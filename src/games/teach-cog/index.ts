/**
 * Teach Cog's lazy extension entry (BR-1, BR-2, CK-2, CK-23).
 *
 * Mounting creates this game's own Phaser instance on the container the shell
 * provides; unmounting awaits the shared contract teardown before another game
 * may mount. The module imports only the contract and its own folder, so Teach
 * Cog keeps working when Volcano Lab is disabled or absent.
 */

import Phaser from 'phaser';

import { destroyPhaserGame, type GameHost, type GameModule } from '../../platform/contract';
import { createTeachCogGameConfig } from './sceneConfig';
import { viewportRectOf } from './scenes/phaseContextAdapter';
import { createSceneTestProbe } from './scenes/sceneTestProbe';
import { TeachScene } from './scenes/TeachScene';

/** One mounted game, kept only so `unmount` can destroy exactly its own instance. */
type ActiveTeachGame = {
  game: Phaser.Game;
  scene: TeachScene;
  host: GameHost;
};

let activeGame: ActiveTeachGame | null = null;

/** Registers the scene-backed E2E hooks on the host's stable adapter record. */
const registerTestAdapter = (host: GameHost, scene: TeachScene): void => {
  const adapter = host.test;
  if (adapter === undefined) {
    return;
  }

  const probe = createSceneTestProbe(() => ({
    state: scene.getState(),
    board: scene.getBoard(),
    wordsShown: scene.getWordsShown(),
    viewportRectOf: (target) => viewportRectOf(scene, target),
    completeStep: (id) => scene.completeStep(id),
    restart: () => scene.restartGame(),
  }));
  adapter.state = probe.state;
  adapter.targetRect = probe.targetRect;
  adapter.complete = probe.complete;
};

/** Leaves the game: cancel its speech and guide, then await engine teardown. */
const unmount = async (): Promise<void> => {
  const active = activeGame;
  activeGame = null;
  if (active === null) {
    return;
  }

  active.host.guide.cancelAll();
  active.host.narration.cancel();
  await destroyPhaserGame(active.game);
};

/** Mounts Teach Cog on the shell's container with its own Phaser instance. */
const mount = async (host: GameHost): Promise<void> => {
  // A previous instance must be fully gone before Phaser creates a canvas for
  // this one, so a StrictMode remount never ends up with two live games.
  await unmount();

  const scene = new TeachScene(host);
  const game = new Phaser.Game(createTeachCogGameConfig(host.root, scene));
  activeGame = { game, scene, host };
  registerTestAdapter(host, scene);
};

/** The extension module the registry loads lazily. */
const teachCogGame: GameModule = { mount, unmount };

export default teachCogGame;