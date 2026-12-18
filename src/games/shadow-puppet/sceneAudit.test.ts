import { describe, expect, it } from 'vitest';

import { listRepoFiles, readRepoFile, type RepoTextFile } from '../../test/repoFile';
import { methodBodies, stripSourceComments } from '../../test/typescriptSource';

/**
 * Static play-surface audit for the Shadow Puppet Festival (BR-25, HR-2,
 * HR-12, CK-33).
 *
 * The scene draws no text (all copy belongs to the bilingual guide) and no
 * audio exists in the slice. The story loop is commit-driven, not frame-driven:
 * every object is created in the scene's `create` phase and only mutated
 * afterwards, so no scene module may declare an `update()` loop that could
 * allocate. The scene applies the shared 2x surface camera and routes a failed
 * start through the mount guard.
 */

const GAME_ROOT = 'src/games/shadow-puppet';
const SCENE_ROOT = `${GAME_ROOT}/scenes`;
const ASSET_ROOT = 'public/assets/games/shadow-puppet';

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

/** Reads every scene module as text for the static scans. */
const sceneSources = (): RepoTextFile[] =>
  scenePaths().map((path) => ({ path, text: readRepoFile(path) }));

/** Comment-stripped source, so audit terms in documentation never match. */
const code = (path: string): string => stripSourceComments(readRepoFile(path));

/** A rendered canvas text factory or constructor (HR-2). */
const TEXT_FACTORY = /\.add\s*\.text\s*\(/;
const TEXT_CONSTRUCTOR = /new\s+Phaser\s*\.\s*GameObjects\s*\.\s*Text/;

/** A non-deterministic motion source, which would make a replay differ. */
const RANDOM = /Math\s*\.\s*random|Phaser\s*\.\s*Math\s*\.\s*(RND|Between|FloatBetween)/;

/**
 * Every audio entry point a game could reach (HR-12): a Web Audio API name or
 * one of Phaser's loader audio methods (`load.audio`, `load.audioSprite`),
 * which ship audio without naming a Web Audio API.
 */
const AUDIO_ENTRY_POINT =
  /\b(?:AudioContext|webkitAudioContext|createOscillator|createGain|createBufferSource|createMediaElementSource|AudioBuffer|OscillatorNode|GainNode|load\s*\.\s*audio\w*)\b/;

/** A shipped audio file extension; the slice ships voice only, no audio. */
const AUDIO_FILE = /\.(?:mp3|ogg|wav|m4a|aac|flac|opus|weba)$/i;

/** A scene that installs the shared 2x camera on its main camera. */
const APPLIES_SURFACE_CAMERA = /\bapplySurfaceCamera\s*\(\s*this\.cameras\.main\b/;

/** The scene module that boots the festival. */
const SCENE_FILE = `${SCENE_ROOT}/FestivalScene.ts`;

describe('festival play-surface structure', () => {
  it('ships the boot scene and the story layers the boot step wires', () => {
    expect(scenePaths()).toEqual(
      expect.arrayContaining([
        `${SCENE_ROOT}/FestivalScene.ts`,
        `${SCENE_ROOT}/art.ts`,
        `${SCENE_ROOT}/celebration.ts`,
        `${SCENE_ROOT}/dialogueCards.ts`,
        `${SCENE_ROOT}/questStrip.ts`,
        `${SCENE_ROOT}/resumeRecap.ts`,
        `${SCENE_ROOT}/storyKit.ts`,
        `${SCENE_ROOT}/storyLoop.ts`,
        `${SCENE_ROOT}/storyUi.ts`,
      ]),
    );
  });

  it('keeps a per-frame update loop out of every scene module', () => {
    for (const file of sceneSources()) {
      expect(methodBodies(stripSourceComments(file.text), 'update'), file.path).toEqual([]);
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

  it('flags a scene that declares an allocating update loop', () => {
    const allocating = 'class Demo {\n  update() {\n    this.add.image(0, 0, "lamp");\n  }\n}';

    expect(methodBodies(allocating, 'update')).toHaveLength(1);
  });
});

describe('festival play-surface text audit (HR-2)', () => {
  it('draws no text on the canvas', () => {
    for (const file of sceneSources()) {
      expect(file.text, file.path).not.toMatch(TEXT_FACTORY);
      expect(file.text, file.path).not.toMatch(TEXT_CONSTRUCTOR);
    }
  });

  it('detects every text form the audit must reject', () => {
    expect(TEXT_FACTORY.test("scene.add.text(0, 0, 'hello')")).toBe(true);
    expect(TEXT_CONSTRUCTOR.test('new Phaser.GameObjects.Text(scene, 0, 0)')).toBe(true);
    expect(TEXT_FACTORY.test('scene.add.image(0, 0, "screen")')).toBe(false);
  });
});

describe('festival determinism audit', () => {
  it('never uses a random source for motion', () => {
    for (const file of sceneSources()) {
      expect(file.text, file.path).not.toMatch(RANDOM);
    }
  });
});

describe('festival audio audit (HR-12)', () => {
  it('reaches no audio entry point anywhere in the game sources', () => {
    for (const path of gameSourcePaths()) {
      expect(code(path), path).not.toMatch(AUDIO_ENTRY_POINT);
    }
  });

  it('ships no audio file under the public game folder', () => {
    const audioFiles = listRepoFiles(ASSET_ROOT).filter((path) => AUDIO_FILE.test(path));

    expect(audioFiles).toEqual([]);
  });

  it('detects every audio entry point the audit must reject', () => {
    expect(AUDIO_ENTRY_POINT.test('const context = new AudioContext();')).toBe(true);
    expect(AUDIO_ENTRY_POINT.test('const gain = context.createGain();')).toBe(true);
    expect(AUDIO_ENTRY_POINT.test("scene.load.audio('chime', 'chime.mp3')")).toBe(true);
    expect(AUDIO_ENTRY_POINT.test("scene.load.audioSprite('pack', 'pack.json')")).toBe(true);
    expect(AUDIO_ENTRY_POINT.test("scene.load.image('lamp', 'lamp.svg')")).toBe(false);
    expect(AUDIO_FILE.test('public/assets/games/shadow-puppet/theme.ogg')).toBe(true);
    expect(AUDIO_FILE.test('public/assets/games/shadow-puppet/bell.svg')).toBe(false);
  });
});