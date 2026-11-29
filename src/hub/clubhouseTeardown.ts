import type Phaser from 'phaser';

/**
 * Explicit release of the objects the clubhouse scene owns (CK-24 teardown).
 *
 * Phaser's display list registers its SHUTDOWN/DESTROY listeners before the
 * scene's `create`, so it destroys every station (nulling `station.scene` and
 * its input plugin) before the scene's own teardown listener runs. Input is
 * therefore disabled only while the station's scene still exposes its input
 * plugin; before this guard, `disableInteractive()` read `scene.sys` on
 * `undefined` and threw on every game launch.
 */

/** A scene as it really is during teardown: it may have lost its input plugin. */
type SceneWithOptionalInput = { input?: Phaser.Input.InputPlugin };

/**
 * Kills tweens and timers, then detaches every station's listeners and input.
 * Safe on an ordinary shutdown, after Phaser has already destroyed the scene,
 * and when called again; the caller drops its own station and pup references.
 */
export const releaseClubhouseResources = (
  tweens: { killAll: () => void },
  time: { removeAllEvents: () => void },
  stations: readonly Phaser.GameObjects.Container[],
): void => {
  tweens.killAll();
  time.removeAllEvents();
  for (const station of stations) {
    station.removeAllListeners();
    if (hasLiveInput(station)) {
      station.disableInteractive();
    }
  }
};

/** True while Phaser still gives the station a scene with an input plugin. */
const hasLiveInput = (station: Phaser.GameObjects.Container): boolean => {
  const scene = station.scene as SceneWithOptionalInput | undefined;
  const input = scene?.input;
  return input !== undefined && input !== null;
};