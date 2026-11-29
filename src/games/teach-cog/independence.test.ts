import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Teach Cog's import isolation (BR-2, BR-COG-6, CK-2, CK-23).
 *
 * A game may import Phaser, its own folder, and the type/pure-helper contract.
 * Everything else — the shell, the hub, platform internals, Volcano Lab, or
 * another extension — would couple the two games and break opt-out. Step 22
 * repeats this scan tree-wide; this local test makes the game own its rule.
 */

const GAME_ROOT = join(process.cwd(), 'src', 'games', 'teach-cog');
const CONTRACT_ROOT = join(process.cwd(), 'src', 'platform', 'contract');

/** Recursively lists every TypeScript source in the extension folder. */
const listSourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      return listSourceFiles(path);
    }
    return entry.isFile() && entry.name.endsWith('.ts') ? [path] : [];
  });

/** Matches static imports, side-effect imports, re-exports, and dynamic imports. */
const IMPORT_SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g;

const importSpecifiers = (source: string): string[] =>
  [...source.matchAll(IMPORT_SPECIFIER)].map((match) => match[1]);

const isInside = (root: string, path: string): boolean =>
  path === root || path.startsWith(root + sep);

const isTestFile = (path: string): boolean => path.endsWith('.test.ts');

/** Test files may additionally use Vitest and Node's read-only test tooling. */
const isAllowedBareSpecifier = (specifier: string, testFile: boolean): boolean =>
  specifier === 'phaser' ||
  (testFile && (specifier === 'vitest' || specifier.startsWith('node:')));

const modulePathOf = (file: string, specifier: string): string =>
  resolve(dirname(file), specifier);

const relativeToGame = (file: string): string => relative(GAME_ROOT, file).replaceAll('\\', '/');

/** Returns `file imports "specifier"` for every import outside the allowed set. */
const findBoundaryViolations = (file: string): string[] => {
  const testFile = isTestFile(file);
  return importSpecifiers(readFileSync(file, 'utf8')).flatMap((specifier) => {
    const allowed = specifier.startsWith('.')
      ? isInside(GAME_ROOT, modulePathOf(file, specifier)) ||
        isInside(CONTRACT_ROOT, modulePathOf(file, specifier))
      : isAllowedBareSpecifier(specifier, testFile);

    return allowed ? [] : [`${relativeToGame(file)} imports "${specifier}"`];
  });
};

describe('Teach Cog independence', () => {
  it('imports only Phaser, its own files, the contract, and test-only tooling', () => {
    expect(listSourceFiles(GAME_ROOT).flatMap(findBoundaryViolations)).toEqual([]);
  });

  it('never imports Volcano Lab, the shell, the hub, or platform internals', () => {
    const forbidden = /volcano|\/shell|\/hub|platform\/(?!contract)/i;
    const violations = listSourceFiles(GAME_ROOT).flatMap((file) =>
      importSpecifiers(readFileSync(file, 'utf8'))
        .filter((specifier) => forbidden.test(specifier))
        .map((specifier) => `${relativeToGame(file)} imports "${specifier}"`),
    );

    expect(violations).toEqual([]);
  });

  it('keeps the eager manifest pure data with no Phaser or browser code', () => {
    const manifestSource = readFileSync(join(GAME_ROOT, 'manifest.ts'), 'utf8');

    expect(importSpecifiers(manifestSource)).toEqual(['../../platform/contract']);
    expect(manifestSource).not.toMatch(/from 'phaser'|document\.|window\.|indexedDB/);
  });

  it('default-exports the mount/unmount lifecycle and awaits Phaser destroy', () => {
    const entrySource = readFileSync(join(GAME_ROOT, 'index.ts'), 'utf8');

    expect(entrySource).toContain('export default teachCogGame');
    expect(entrySource).toContain('const teachCogGame: GameModule = { mount, unmount }');
    expect(entrySource).toContain('await destroyPhaserGame(active.game)');
    expect(entrySource).not.toContain('Phaser.Core.Events.DESTROY');
    expect(entrySource).not.toContain('game.destroy(true)');
  });
});