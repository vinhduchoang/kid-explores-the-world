import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';

import { describe, expect, it } from 'vitest';

import * as contract from './index';

import type {
  BilingualText,
  GameHost,
  GameManifest,
  GuideLine,
  GuidePrompt,
  GuideStep,
  LanguageCode,
  Profile,
  Screen,
  Settings,
  TargetRect,
  WordExposure,
} from './index';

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

  it('imports the geometry dependency as a type only', () => {
    const valueImports = [...readSource('geometry.ts').matchAll(/^\s*import\s+(?!type\b)/gm)];

    expect(valueImports).toEqual([]);
  });

  it('re-exports the geometry, lifecycle and surface helpers from the barrel', () => {
    expect(Object.keys(contract).toSorted()).toEqual([
      'SURFACE_RENDER_SCALE',
      'applySurfaceCamera',
      'artScale',
      'createSurfacePolicy',
      'destroyPhaserGame',
      'frameHitRect',
      'gameRectToViewport',
      'renderSurfaceSize',
      'resolveRect',
      'surfaceShakeIntensity',
    ]);
  });
});

/**
 * Compile-time equality: resolves to `true` only when both types are
 * identical. The `satisfies` pins below therefore fail `npm run typecheck` if a
 * contract type widens, loses a required member, or gains an extra one.
 */
type Equals<Left, Right> =
  (<Value>() => Value extends Left ? 1 : 2) extends
  (<Value>() => Value extends Right ? 1 : 2)
    ? true
    : false;

const contractShapePins = {
  manifestFields: true satisfies Equals<
    keyof GameManifest,
    'id' | 'title' | 'blurb' | 'icon' | 'stationArt' | 'hostPup' | 'accent' | 'version' | 'targetWordIds'
  >,
  hostCapabilities: true satisfies Equals<
    keyof GameHost,
    | 'root'
    | 'storage'
    | 'narration'
    | 'guide'
    | 'progress'
    | 'assetUrl'
    | 'fail'
    | 'exit'
    | 'test'
  >,
  promptTarget: true satisfies Equals<GuidePrompt['target'], TargetRect | (() => TargetRect)>,
  promptDragTo: true satisfies Equals<
    GuidePrompt['dragTo'],
    TargetRect | (() => TargetRect) | undefined
  >,
  lineRepeat: true satisfies Equals<GuideLine['repeat'], BilingualText | undefined>,
  lineKeyWords: true satisfies Equals<GuideLine['keyWords'], string[] | undefined>,
  stepOutcome: true satisfies Equals<
    GuideStep['outcome'],
    Promise<'acted' | 'auto' | 'cancelled'>
  >,
  settingsFields: true satisfies Equals<
    keyof Settings,
    | 'schemaVersion'
    | 'displayLanguage'
    | 'motherLanguage'
    | 'musicVolume'
    | 'effectsVolume'
    | 'pin'
  >,
  profileFields: true satisfies Equals<
    keyof Profile,
    'schemaVersion' | 'seeded' | 'enabledGameIds' | 'stars' | 'wordExposures'
  >,
  profileSeeded: true satisfies Equals<Profile['seeded'], boolean>,
  exposureTypes: true satisfies Equals<WordExposure['type'], 'heard' | 'tapped' | 'found'>,
  languageCodes: true satisfies Equals<LanguageCode, 'en' | 'vi'>,
  screens: true satisfies Equals<Screen, 'splash' | 'hub' | 'game' | 'parent'>,
};

describe('contract type shapes', () => {
  it('pins the documented shape of every contract type', () => {
    expect(Object.values(contractShapePins)).toEqual([
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
    ]);
  });
});