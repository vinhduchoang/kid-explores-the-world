import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Static play-surface audit for Volcano Lab (CK-33, Key Decision #5).
 *
 * The scene has no per-frame update loop at all: objects are created once in
 * the create-time art factory and every effect mutates them. No canvas text is
 * drawn, because all copy belongs to the bilingual guide overlay.
 */

const SCENE_DIR = join(process.cwd(), 'src', 'games', 'volcano', 'scenes');

const sceneSources = (): string[] =>
  readdirSync(SCENE_DIR)
    .filter((file) => file.endsWith('.ts') && !file.includes('.test'))
    .toSorted();

const readScene = (file: string): string => readFileSync(join(SCENE_DIR, file), 'utf8');

/** Matches a Phaser GameObjectFactory allocation, including a chained newline. */
const ALLOCATION = /\.add\s*\.(image|sprite|rectangle|ellipse|text)\s*\(/;

describe('volcano play-surface efficiency', () => {
  it('has no update loop that could allocate scene objects per frame', () => {
    for (const file of sceneSources()) {
      expect(readScene(file), file).not.toMatch(/\bupdate\s*\(/);
    }
  });

  it('creates every scene object in the create-time art factory only', () => {
    const allocatingFiles = sceneSources().filter((file) => ALLOCATION.test(readScene(file)));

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