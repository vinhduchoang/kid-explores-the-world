// @vitest-environment node

import { describe, expect, it } from 'vitest';

import {
  GAME_ID_LITERALS,
  GAMES_ROOT,
  findForbiddenImports,
  findGameIdLiterals,
  findGameModuleImports,
  isTestOrFixture,
} from '../test/gameImportChecks';
import { listRepoFiles, readRepoFile, readRepoFiles } from '../test/repoFile';
import { findGlobOwners, type SourceFile } from '../test/typescriptSource';

/**
 * Architecture-boundary audit (CK-1, CK-2, CK-37; BR-1, BR-2).
 *
 * Games import only the contract, their own files, and Phaser. The shell, hub,
 * and registry never import or name a game, and `registry/glob.ts` is the only
 * module that discovers folders. Every scan reads committed source, and each
 * detector is proven against a synthetic violation.
 */

/** Every shipped game folder; `_`-prefixed folders are E2E fixtures. */
const SHIPPED_GAME_FOLDERS = ['shadow-puppet', 'teach-cog', 'volcano', 'volcano-rescue'] as const;
const KNOWN_FIXTURE_FOLDERS = ['_fixtures-broken', '_fixtures-invalid'] as const;
const CATALOGUE_SCAN_DIRECTORIES = ['src/shell', 'src/hub', 'src/platform/registry'];
const GLOB_OWNER = 'src/platform/registry/glob.ts';

/** Shipped TypeScript modules under one directory. */
const sourceFilesIn = (directory: string): string[] =>
  listRepoFiles(directory).filter((path) => /\.tsx?$/.test(path) && !isTestOrFixture(path));

/** Every folder directly under `src/games/`, sorted. */
const gameFolders = (): string[] =>
  [
    ...new Set(
      listRepoFiles(GAMES_ROOT)
        .filter((path) => path.split('/').length > 3)
        .map((path) => path.split('/')[2]),
    ),
  ].toSorted();

/** Real games are plain folders; `_`-prefixed folders are E2E fixtures. */
const realGameFolders = (): string[] => gameFolders().filter((folder) => !folder.startsWith('_'));

/** Every import in one game source that leaves the allowed boundary. */
const forbiddenImports = (path: string, folder: string): string[] =>
  findForbiddenImports(path, readRepoFile(path), folder).map(
    (specifier) => `${path}: ${specifier}`,
  );

/** Imports and quoted game IDs a shell/hub/registry module must not contain. */
const catalogueSmells = (sourcePath: string): string[] => {
  const source = readRepoFile(sourcePath);
  return [
    ...findGameModuleImports(source).map((specifier) => `${sourcePath}: ${specifier}`),
    ...findGameIdLiterals(source).map((gameId) => `${sourcePath}: ${gameId}`),
  ];
};

/** Removes test files and fixtures from the glob-ownership scan. */
const ownershipScanFiles = (files: readonly SourceFile[]): SourceFile[] =>
  files.filter((file) => !isTestOrFixture(file.path));

describe('game import boundary', () => {
  it('finds every shipped game and the E2E fixture folders', () => {
    expect(realGameFolders()).toEqual(expect.arrayContaining([...SHIPPED_GAME_FOLDERS]));
    expect(gameFolders()).toEqual(expect.arrayContaining([...KNOWN_FIXTURE_FOLDERS]));
  });

  it.each(realGameFolders())(
    '%s imports only the contract, its own files, or Phaser',
    (folder) => {
      const files = sourceFilesIn(`${GAMES_ROOT}/${folder}`);

      expect(files.length).toBeGreaterThan(0);
      expect(files.flatMap((path) => forbiddenImports(path, folder))).toEqual([]);
    },
  );

  it.each(gameFolders().filter((folder) => folder.startsWith('_')))(
    '%s obeys the same import boundary',
    (folder) => {
      const files = sourceFilesIn(`${GAMES_ROOT}/${folder}`);

      expect(files.flatMap((path) => forbiddenImports(path, folder))).toEqual([]);
    },
  );

  it('rejects React, Zustand, shell, and other-game imports but allows Phaser', () => {
    const source = [
      "import React from 'react';",
      "import { create } from 'zustand';",
      "import { get } from 'idb-keyval';",
      "import { Shell } from '../../shell/Shell';",
      "import other from '../teach-cog/manifest';",
      "import type { GameHost } from '../../platform/contract';",
    ].join('\n');

    expect(findForbiddenImports('src/games/volcano/index.ts', source, 'volcano')).toEqual([
      'react',
      'zustand',
      'idb-keyval',
      '../../shell/Shell',
      '../teach-cog/manifest',
    ]);
    expect(
      findForbiddenImports(
        'src/games/volcano/scenes/VolcanoScene.ts',
        "import Phaser from 'phaser';",
        'volcano',
      ),
    ).toEqual([]);
  });

  it('flags dynamic import() and require() specifiers that leave the boundary', () => {
    const source = [
      "const loadShell = () => import('../../shell/Shell');",
      "const loadOther = () => require('../teach-cog/manifest');",
      "const loadContract = () => import('../../platform/contract');",
    ].join('\n');

    expect(findForbiddenImports('src/games/volcano/index.ts', source, 'volcano')).toEqual([
      '../../shell/Shell',
      '../teach-cog/manifest',
    ]);
  });
});

describe('no hand-maintained game catalogue', () => {
  const catalogueFiles = CATALOGUE_SCAN_DIRECTORIES.flatMap(sourceFilesIn);

  it('keeps game modules and game IDs out of the shell, hub, and registry', () => {
    expect(catalogueFiles.length).toBeGreaterThan(0);
    expect(catalogueFiles.flatMap(catalogueSmells)).toEqual([]);
  });

  it('lists every shipped game ID so the catalogue scan covers each game', () => {
    expect(GAME_ID_LITERALS).toEqual(expect.arrayContaining([...SHIPPED_GAME_FOLDERS]));
  });

  it('flags a synthetic game-ID list and ignores a comment mention', () => {
    expect(
      findGameIdLiterals(
        "const GAMES = ['shadow-puppet', 'volcano', 'teach-cog', 'volcano-rescue'];",
      ),
    ).toEqual(['shadow-puppet', 'teach-cog', 'volcano', 'volcano-rescue']);
    expect(findGameIdLiterals('// legacy volcano and teach-cog notes\nconst count = 0;')).toEqual(
      [],
    );
  });

  it('flags a dynamically imported or required game module in the shell', () => {
    expect(findGameModuleImports("const load = () => import('../../games/volcano');")).toEqual([
      '../../games/volcano',
    ]);
    expect(findGameModuleImports("const legacy = require('../../games/volcano');")).toEqual([
      '../../games/volcano',
    ]);
  });
});

describe('single games-glob owner', () => {
  const sourceFiles = ownershipScanFiles(readRepoFiles(sourceFilesIn('src')));

  it('is the only module that discovers game folders', () => {
    expect(findGlobOwners(sourceFiles)).toEqual([GLOB_OWNER]);
  });

  it('excludes tests and does not flag its own audit', () => {
    const files: SourceFile[] = [
      {
        path: 'src/platform/registry/discovery.ts',
        text: '/** import.meta.glob("../../games/*") */\nexport const discovery = 1;',
      },
      {
        path: GLOB_OWNER,
        text: "const manifests = import.meta.glob('../../games/[!_]*/manifest.ts', { eager: true });",
      },
      {
        path: 'src/platform/architectureBoundary.test.ts',
        text: "const all = import.meta.glob('../../games/**/*.ts', { query: '?raw' });",
      },
    ];

    expect(findGlobOwners(ownershipScanFiles(files))).toEqual([GLOB_OWNER]);
  });
});