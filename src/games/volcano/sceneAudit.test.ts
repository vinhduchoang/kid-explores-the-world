import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Static play-surface audit for Volcano Lab (CK-33, Key Decision #5).
 *
 * The scene has no per-frame update loop at all: objects are created once in
 * the create-time art factory and every effect mutates them. No canvas text is
 * drawn, because all copy belongs to the bilingual guide overlay. Motion stays
 * deterministic: no random API may choose a path, offset, or timing.
 */

const SCENE_DIR = join(process.cwd(), 'src', 'games', 'volcano', 'scenes');

const sceneSources = (): string[] =>
  readdirSync(SCENE_DIR)
    .filter((file) => file.endsWith('.ts') && !file.includes('.test'))
    .toSorted();

const readScene = (file: string): string => readFileSync(join(SCENE_DIR, file), 'utf8');

/** Matches a Phaser GameObjectFactory allocation, including a chained newline. */
const ALLOCATION = /\.add\s*\.(image|sprite|rectangle|ellipse|text|follower|particles|graphics)\s*\(/;

/** Matches a direct Phaser GameObject or curve construction. */
const CONSTRUCTOR = /new\s+Phaser\s*\.\s*(GameObjects|Curves)\s*\./;

/** Matches a random source, which would make a replay differ from the first play. */
const RANDOM = /Math\s*\.\s*random|Phaser\s*\.\s*Math\s*\.\s*(RND|Between|FloatBetween)/;

/** True when a scene source allocates a display object or curve anywhere. */
const allocates = (source: string): boolean => ALLOCATION.test(source) || CONSTRUCTOR.test(source);

describe('volcano play-surface efficiency', () => {
  it('has no update loop that could allocate scene objects per frame', () => {
    for (const file of sceneSources()) {
      expect(readScene(file), file).not.toMatch(/\bupdate\s*\(/);
    }
  });

  it('creates every scene object in the create-time art factory only', () => {
    const allocatingFiles = sceneSources().filter((file) => allocates(readScene(file)));

    expect(allocatingFiles).toEqual(['art.ts']);
  });

  it('draws no text on the canvas', () => {
    for (const file of sceneSources()) {
      const source = readScene(file);
      expect(source, file).not.toMatch(/\.add\s*\.text\s*\(/);
      expect(source, file).not.toMatch(/new\s+Phaser\.GameObjects\.Text/);
    }
  });
});

describe('volcano play-surface determinism', () => {
  it('never uses a random source for motion', () => {
    for (const file of sceneSources()) {
      expect(readScene(file), file).not.toMatch(RANDOM);
    }
  });
});

describe('volcano play-surface audit detectors', () => {
  it('detects every allocation form the audit must reject', () => {
    expect(ALLOCATION.test("scene.add.follower(path, 0, 0, 'fountain')")).toBe(true);
    expect(ALLOCATION.test('scene.add.graphics()')).toBe(true);
    expect(CONSTRUCTOR.test('new Phaser.Curves.Path(0, 0)')).toBe(true);
    expect(CONSTRUCTOR.test('new Phaser.GameObjects.Ellipse(scene, 0, 0)')).toBe(true);
  });

  it('detects every random form the audit must reject', () => {
    expect(RANDOM.test('const jitter = Math.random();')).toBe(true);
    expect(RANDOM.test('const phase = Phaser.Math.RND.frac();')).toBe(true);
    expect(RANDOM.test('const lane = Phaser.Math.Between(0, 7);')).toBe(true);
  });

  it('leaves ordinary deterministic sources alone', () => {
    expect(ALLOCATION.test('const art = createVolcanoArt(scene);')).toBe(false);
    expect(CONSTRUCTOR.test('const value = new Phaser.Math.Vector2(1, 2);')).toBe(false);
    expect(RANDOM.test('const lane = lanes[index % lanes.length];')).toBe(false);
  });
});