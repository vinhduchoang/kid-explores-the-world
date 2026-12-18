import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';

import { describe, expect, it } from 'vitest';

import * as contract from './index';

const contractDirectory = join(process.cwd(), 'src', 'platform', 'contract');

/** Test files may use Node and Vitest; only production sources form the contract. */
const listContractSources = (): string[] =>
  readdirSync(contractDirectory)
    .filter((file) => file.endsWith('.ts') && !file.includes('.test'))
    .toSorted();

const readSource = (file: string): string =>
  readFileSync(join(contractDirectory, file), 'utf8');

/** Matches static imports, side-effect imports, re-exports, and dynamic imports. */
const IMPORT_SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g;

const extractImportSpecifiers = (source: string): string[] =>
  [...source.matchAll(IMPORT_SPECIFIER)].map((match) => match[1]);

/**
 * A relative specifier is safe only while it resolves inside the contract
 * directory. Every bare specifier is an external package (or an absolute
 * path), which the contract forbids.
 */
const escapesContract = (specifier: string, sourceFile: string): boolean => {
  if (!specifier.startsWith('.')) {
    return true;
  }
  const resolvedPath = resolve(dirname(join(contractDirectory, sourceFile)), specifier);
  return resolvedPath !== contractDirectory && !resolvedPath.startsWith(contractDirectory + sep);
};

/** Returns `file: specifier` for every import matching the violation test. */
const findImportViolations = (
  isViolation: (specifier: string, sourceFile: string) => boolean,
): string[] =>
  listContractSources().flatMap((sourceFile) =>
    extractImportSpecifiers(readSource(sourceFile))
      .filter((specifier) => isViolation(specifier, sourceFile))
      .map((specifier) => `${sourceFile}: ${specifier}`),
  );

describe('contract source boundary', () => {
  it('finds static, side-effect, re-export, dynamic, and type imports', () => {
    const source = [
      "import { a } from 'package-a';",
      "import 'package-b';",
      "export * from 'package-c';",
      "const lazy = () => import('package-d');",
      "import type { T } from './types';",
    ].join('\n');

    expect(extractImportSpecifiers(source)).toEqual([
      'package-a',
      'package-b',
      'package-c',
      'package-d',
      './types',
    ]);
  });

  it('flags external packages and imports that escape the directory', () => {
    expect(escapesContract('react', 'index.ts')).toBe(true);
    expect(escapesContract('../../storage/db', 'index.ts')).toBe(true);
    expect(escapesContract('./types', 'index.ts')).toBe(false);
  });

  it('imports nothing from outside the contract directory', () => {
    expect(findImportViolations(escapesContract)).toEqual([]);
  });

  it.each(['react', 'react-dom', 'phaser', 'zustand', 'idb-keyval'])(
    'has no runtime dependency on %s',
    (packageName) => {
      expect(
        findImportViolations(
          (specifier) =>
            specifier === packageName || specifier.startsWith(`${packageName}/`),
        ),
      ).toEqual([]);
    },
  );

  it('keeps the type source free of imports', () => {
    expect(extractImportSpecifiers(readSource('types.ts'))).toEqual([]);
  });

  it('keeps geometry free of non-contract dependencies', () => {
    // Geometry was import-free before the shared DEV logger; the pin now
    // holds the exact import set so no framework or storage module can leak
    // into the pure coordinate math.
    expect(extractImportSpecifiers(readSource('geometry.ts'))).toEqual([
      './devLogger',
      './types',
    ]);
  });

  it('re-exports the geometry, lifecycle, surface, and game seams from the barrel', () => {
    expect(Object.keys(contract).toSorted()).toEqual([
      'GOAL_CELL',
      'GOAL_STAMP',
      'REDUCED_MOTION_QUERY',
      'SURFACE_RENDER_SCALE',
      'applySurfaceCamera',
      'artScale',
      'createDemoGate',
      'createDevLogger',
      'createHostStoryPorts',
      'createQuestStamp',
      'createStorySaveStore',
      'createSurfacePolicy',
      'destroyPhaserGame',
      'fitArtInBox',
      'frameHitRect',
      'gameRectToViewport',
      'guardMount',
      'hasExactKeys',
      'installMountFailureGuard',
      'isPlainRecord',
      'parseEntryMap',
      'parseUniqueArray',
      'readReducedMotion',
      'renderSurfaceSize',
      'resolveRect',
      'routeToHost',
      'runStoryEffectList',
      'surfaceShakeIntensity',
    ]);
  });
});