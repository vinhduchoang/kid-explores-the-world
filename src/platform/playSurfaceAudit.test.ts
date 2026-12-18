// @vitest-environment node

import { describe, expect, it } from 'vitest';

import { listRepoFiles, readRepoFile } from '../test/repoFile';
import { methodBodies, stripSourceComments } from '../test/typescriptSource';

/**
 * Play-surface allocation audit (CK-33; BR-6; design §11).
 *
 * Every Phaser scene creating objects each frame would drop below the 60 fps
 * baseline. The audit reads every game scene and the hub scene, extracts each
 * `update()` body, and rejects `this.add.*` factories and `new Phaser.*` object
 * allocations inside them. A synthetic allocating loop proves the detector.
 */

/** Allocation-shaped work: a factory call or a new Phaser display object. */
const ALLOCATION_PATTERNS: readonly RegExp[] = [
  /\bthis\.add\.[A-Za-z]+\s*\(/,
  /\bnew\s+Phaser\.(?:GameObjects|Geom)\./,
];

/** Every game scene plus the clubhouse scene. */
const sceneFiles = (): string[] => [
  ...listRepoFiles('src/games').filter(
    (path) => /\/scenes\/[^/]+\.ts$/.test(path) && !/\.test\./.test(path),
  ),
  'src/hub/ClubhouseScene.ts',
];

/** Allocation patterns found in the `update()` bodies of one source. */
const findUpdateAllocations = (source: string): string[] =>
  methodBodies(stripSourceComments(source), 'update').flatMap((body) =>
    ALLOCATION_PATTERNS.filter((pattern) => pattern.test(body)).map((pattern) => pattern.source),
  );

/**
 * The five play surfaces: four game scenes plus the clubhouse.
 *
 * Each applies the shared 2× camera over the design view and builds its objects
 * in `create()`; the per-frame scan covers every game scene folder regardless.
 */
const PLAY_SURFACE_SCENES = [
  'src/games/volcano/scenes/VolcanoScene.ts',
  'src/games/volcano-rescue/scenes/RescueScene.ts',
  'src/games/teach-cog/scenes/TeachScene.ts',
  'src/games/shadow-puppet/scenes/FestivalScene.ts',
  'src/hub/ClubhouseScene.ts',
] as const;

/** A scene that installs the shared 2× camera on its main camera. */
const APPLIES_SURFACE_CAMERA = /\bapplySurfaceCamera\s*\(\s*this\.cameras\.main\b/;

describe('per-frame allocation audit', () => {
  it('scans every game scene folder and the clubhouse scene', () => {
    const files = sceneFiles();

    expect(files).toEqual(expect.arrayContaining([...PLAY_SURFACE_SCENES]));
  });

  it.each(sceneFiles())('%s allocates no scene object inside update()', (path) => {
    expect(findUpdateAllocations(readRepoFile(path))).toEqual([]);
  });

  it.each(PLAY_SURFACE_SCENES)('%s builds its objects in create()', (path) => {
    expect(methodBodies(stripSourceComments(readRepoFile(path)), 'create').length).toBeGreaterThan(
      0,
    );
  });

  it.each([
    ['sprite', 'class Demo {\n  update() {\n    this.add.sprite(0, 0, "lava");\n  }\n}'],
    ['image', 'class Demo {\n  update() {\n    this.add.image(0, 0, "lava");\n  }\n}'],
    ['text', 'class Demo {\n  update() {\n    this.add.text(0, 0, "hot");\n  }\n}'],
  ])('flags a synthetic per-frame %s allocation', (_label, source) => {
    expect(findUpdateAllocations(source)).not.toEqual([]);
  });

  it('allows mutation of an existing object inside update()', () => {
    const mutating = [
      'class Demo {',
      '  update() {',
      '    this.lavaSprite.setPosition(this.x, this.y);',
      '    this.scoreText.setText(this.score);',
      '  }',
      '}',
    ].join('\n');

    expect(findUpdateAllocations(mutating)).toEqual([]);
  });
});

describe('play-surface camera audit', () => {
  it.each(PLAY_SURFACE_SCENES)('%s applies the shared 2x surface camera', (path) => {
    expect(stripSourceComments(readRepoFile(path))).toMatch(APPLIES_SURFACE_CAMERA);
  });

  it('flags a scene that renders without the shared camera', () => {
    const source = 'class Demo {\n  create() {\n    this.add.image(0, 0, "lava");\n  }\n}';

    expect(source).not.toMatch(APPLIES_SURFACE_CAMERA);
  });
});