import { describe, expect, it } from 'vitest';

import {
  RANDOM,
  TEXT_CONSTRUCTOR,
  TEXT_FACTORY,
  TIMER,
} from './__fixtures__/auditPatterns';
import { listRepoFiles, readRepoFile, type RepoTextFile } from '../../test/repoFile';
import { findForbiddenImports } from '../../test/gameImportChecks';
import { methodBodies, stripSourceComments } from '../../test/typescriptSource';

/**
 * Static play-surface audit for Volcano Rescue (CK-15, CK-18, CK-28, CK-33).
 *
 * One source walk pins the surface rules: no canvas text anywhere (all copy
 * belongs to the guide), no random motion source, and no timer of any kind in
 * any game module (CK-15). The update discipline is the scene's: only
 * RescueScene declares an update loop, its body feeds the movement reducer
 * only, and its allocation patterns match the platform play-surface audit's
 * ban list. The offline, no-audio, catch, and save-owner scans live in
 * `scenePolicyAudit.test.ts`.
 */

const GAME_ROOT = 'src/games/volcano-rescue';
const SCENE_ROOT = `${GAME_ROOT}/scenes`;

/** Every non-test, non-fixture TypeScript source of the game, in path order. */
const gameSourcePaths = (): string[] =>
  listRepoFiles(GAME_ROOT).filter(
    (path) => path.endsWith('.ts') && !path.includes('.test.') && !path.includes('/__fixtures__/'),
  );

/** Every module directly inside `scenes/`, in path order. */
const scenePaths = (): string[] =>
  gameSourcePaths().filter(
    (path) => path.startsWith(`${SCENE_ROOT}/`) && path.split('/').length === 5,
  );

/** Comment-stripped source, so audit terms in documentation never match. */
const code = (path: string): string => stripSourceComments(readRepoFile(path));

/** A scene that installs the shared 2x camera on its main camera. */
const APPLIES_SURFACE_CAMERA = /\bapplySurfaceCamera\s*\(\s*this\.cameras\.main\b/;

/** The one scene that boots the game. */
const SCENE_FILE = `${SCENE_ROOT}/RescueScene.ts`;

/** The sources of one scene module, for the per-file scans. */
const sceneSources = (): RepoTextFile[] =>
  scenePaths().map((path) => ({ path, text: readRepoFile(path) }));

describe('rescue play-surface structure', () => {
  it('ships the boot scene and the integration layers', () => {
    expect(scenePaths()).toEqual(
      expect.arrayContaining([
        `${SCENE_ROOT}/RescueScene.ts`,
        `${SCENE_ROOT}/art.ts`,
        `${SCENE_ROOT}/drawnArt.ts`,
        `${SCENE_ROOT}/eruptionReveal.ts`,
        `${SCENE_ROOT}/hoseDrag.ts`,
        `${SCENE_ROOT}/rescueKitTypes.ts`,
        `${SCENE_ROOT}/storyActions.ts`,
        `${SCENE_ROOT}/storyDance.ts`,
        `${SCENE_ROOT}/storyEffectDispatch.ts`,
        `${SCENE_ROOT}/storyKit.ts`,
        `${SCENE_ROOT}/storyKitState.ts`,
        `${SCENE_ROOT}/storyLoop.ts`,
        `${SCENE_ROOT}/storyMovement.ts`,
        `${SCENE_ROOT}/storyPorts.ts`,
        `${SCENE_ROOT}/storyUi.ts`,
        `${SCENE_ROOT}/textures.ts`,
      ]),
    );
  });

  it('keeps every scene module inside the game import boundary', () => {
    for (const path of scenePaths()) {
      expect(findForbiddenImports(path, readRepoFile(path), 'volcano-rescue'), path).toEqual([]);
    }
  });

  it('declares an update loop only in the boot scene', () => {
    for (const file of sceneSources()) {
      const bodies = methodBodies(stripSourceComments(file.text), 'update');
      if (file.path === SCENE_FILE) {
        expect(bodies, file.path).toHaveLength(1);
        continue;
      }
      expect(bodies, file.path).toEqual([]);
    }
  });

  it('keeps the scene update mutation-only: the movement reducer and nothing else', () => {
    const update = methodBodies(code(SCENE_FILE), 'update')[0];
    const ALLOCATION_PATTERNS = [/\bthis\.add\.[A-Za-z]+\s*\(/, /\bnew\s+Phaser\.(?:GameObjects|Geom)\./];

    expect(update).toMatch(/\bthis\.kit\?\.stepMovement\b/);
    for (const pattern of ALLOCATION_PATTERNS) {
      expect(update).not.toMatch(pattern);
    }
  });

  it('applies the shared 2x surface camera on the main camera', () => {
    expect(code(SCENE_FILE)).toMatch(APPLIES_SURFACE_CAMERA);
  });

  it('routes a failed scene start through the mount guard (CK-19)', () => {
    expect(code(SCENE_FILE)).toMatch(/\bguardMount\s*\(\s*this\.options\.host\b/);
  });

  it('hides the dialogue card when its line settles', () => {
    expect(code(`${SCENE_ROOT}/storyUi.ts`)).toMatch(
      /onSayEnd:\s*\(\)\s*=>\s*dialogue\.hide\(\)/,
    );
    expect(code(`${SCENE_ROOT}/storyKitState.ts`)).toMatch(
      /onSayEnd:\s*core\.options\.onSayEnd/,
    );
  });
});

describe('rescue play-surface text audit (CK-18)', () => {
  it('draws no text on the canvas anywhere in the game', () => {
    for (const path of gameSourcePaths()) {
      const source = readRepoFile(path);
      expect(source, path).not.toMatch(TEXT_FACTORY);
      expect(source, path).not.toMatch(TEXT_CONSTRUCTOR);
    }
  });

  it('detects every text form the audit must reject', () => {
    expect(TEXT_FACTORY.test("scene.add.text(0, 0, 'hello')")).toBe(true);
    expect(TEXT_CONSTRUCTOR.test('new Phaser.GameObjects.Text(scene, 0, 0)')).toBe(true);
    expect(TEXT_FACTORY.test('scene.add.image(0, 0, "screen")')).toBe(false);
  });
});

describe('rescue determinism audit (CK-28)', () => {
  it('never uses a random source for motion', () => {
    for (const path of gameSourcePaths()) {
      expect(readRepoFile(path), path).not.toMatch(RANDOM);
    }
  });
});

describe('rescue no-timer audit (CK-15)', () => {
  it('schedules no timer anywhere in the game modules', () => {
    for (const path of gameSourcePaths()) {
      expect(readRepoFile(path), path).not.toMatch(TIMER);
    }
  });

  it('detects every timer form the audit must reject', () => {
    expect(TIMER.test('setTimeout(() => {}, 100);')).toBe(true);
    expect(TIMER.test('this.time.delayedCall(500, work);')).toBe(true);
    expect(TIMER.test('tweens.add({ targets: x, duration: 100 })')).toBe(false);
  });
});