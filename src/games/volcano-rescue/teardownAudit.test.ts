import { describe, expect, it } from 'vitest';

import { readRepoFile } from '../../test/repoFile';
import { stripSourceComments } from '../../test/typescriptSource';

/**
 * Static teardown audit for Volcano Rescue (CK-19, CK-33).
 *
 * Phaser teardown belongs to the contract helper, so the entry module must not
 * restate the destroy-await sequence; it must also release the window failure
 * listeners it installed for the mount. The scene's shutdown handler releases
 * the story kit, the companion, the zone layers, the map song, every tween,
 * every timer, and every scene input listener so a later mount starts from a
 * clean engine.
 */

const ENTRY_SOURCE_PATH = 'src/games/volcano-rescue/index.ts';
const SCENE_SOURCE_PATH = 'src/games/volcano-rescue/scenes/RescueScene.ts';

/** Comment-stripped entry source: documentation never satisfies a check. */
const entrySource = (): string => stripSourceComments(readRepoFile(ENTRY_SOURCE_PATH));

/** Comment-stripped scene source. */
const sceneSource = (): string => stripSourceComments(readRepoFile(SCENE_SOURCE_PATH));

describe('rescue entry teardown', () => {
  it('uses the shared contract helper for Phaser teardown', () => {
    expect(entrySource()).toMatch(
      /import\s*\{[^}]*\bdestroyPhaserGame\b[^}]*\}\s*from\s*'\.\.\/\.\.\/platform\/contract'/,
    );
  });

  it('does not restate the destroy-await sequence locally', () => {
    expect(entrySource()).not.toMatch(/\bgame\.destroy\s*\(/);
    expect(entrySource()).not.toMatch(/\.events\.once\s*\(/);
    expect(entrySource()).not.toMatch(/Phaser\.Core\.Events\.DESTROY/);
  });

  it('installs the mount-failure guard and releases it on unmount', () => {
    expect(entrySource()).toMatch(/\binstallMountFailureGuard\s*\(/);
    expect(entrySource()).toMatch(/releaseFailureListeners\(\)\s*;/);
  });

  it('cancels the flow, the guide, and narration before the destroy await', () => {
    expect(entrySource()).toMatch(/\bscene\.cancelFlow\(\)/);
    expect(entrySource()).toMatch(/\bguide\.cancelAll\(\)/);
    expect(entrySource()).toMatch(/\bnarration\.cancel\(\)/);
  });
});

describe('rescue scene shutdown', () => {
  it('resets the kit, zones, companion, tweens, timers, and input listeners', () => {
    const source = sceneSource();

    expect(source).toMatch(/this\.kit\?\.reset\(\)/);
    expect(source).toMatch(/this\.companion\?\.dispose\(\)/);
    expect(source).toMatch(/this\.zones\?\.dispose\(\)/);
    expect(source).toMatch(/stopZoneMotif\(\)/);
    expect(source).toMatch(/this\.tweens\.killAll\(\)/);
    expect(source).toMatch(/this\.time\.removeAllEvents\(\)/);
    expect(source).toMatch(/this\.input\.removeAllListeners\(\)/);
  });

  it('clears the live-scene reference the bridge reads', () => {
    expect(sceneSource()).toMatch(/this\.options\.live\.current = null/);
  });
});