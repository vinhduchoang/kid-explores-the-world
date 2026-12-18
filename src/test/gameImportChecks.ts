/**
 * Pure game-import boundary checks (CK-1, CK-2, CK-37; BR-1, BR-2).
 *
 * Games may import the contract, their own folder, and Phaser (the mandated
 * play-surface dependency; the contract itself stays Phaser-free). Everything
 * else is a boundary violation. The scans take source text so the audit can
 * prove each detector against a synthetic import list.
 */

import { posix } from 'node:path';

import {
  findQuotedMatches,
  importSpecifiers,
  stripSourceComments,
} from './typescriptSource';

export const GAMES_ROOT = 'src/games';
export const CONTRACT_MODULE = 'src/platform/contract';
export const PHASER_PACKAGE = 'phaser';

/** Every shipped game ID; the scan also catches a future hardcoded catalogue. */
export const GAME_ID_LITERALS = ['shadow-puppet', 'teach-cog', 'volcano', 'volcano-rescue'];

/** Test files and fixtures are excluded from every source-boundary scan. */
export const isTestOrFixture = (path: string): boolean =>
  /\.test\./.test(path) || path.includes('/__fixtures__/');

/** Resolves an import specifier against the importing file. */
export const resolveSpecifier = (sourcePath: string, specifier: string): string =>
  specifier.startsWith('.')
    ? posix.normalize(posix.join(posix.dirname(sourcePath), specifier))
    : specifier;

/** Contract, same-game, and Phaser imports are the whole allowed set. */
export const isAllowedGameImport = (
  sourcePath: string,
  specifier: string,
  gameFolder: string,
): boolean => {
  if (specifier === PHASER_PACKAGE) {
    return true;
  }
  const resolved = resolveSpecifier(sourcePath, specifier);
  return (
    resolved === CONTRACT_MODULE ||
    resolved.startsWith(`${CONTRACT_MODULE}/`) ||
    resolved.startsWith(`${GAMES_ROOT}/${gameFolder}/`)
  );
};

/** Every import in one game source that leaves the allowed boundary. */
export const findForbiddenImports = (
  sourcePath: string,
  source: string,
  gameFolder: string,
): string[] =>
  importSpecifiers(source).filter(
    (specifier) => !isAllowedGameImport(sourcePath, specifier, gameFolder),
  );

/** Quoted game IDs in comment-stripped source. */
export const findGameIdLiterals = (source: string): string[] =>
  findQuotedMatches(stripSourceComments(source), GAME_ID_LITERALS);

/** Game-module imports in a shell, hub, or registry source. */
export const findGameModuleImports = (source: string): string[] =>
  importSpecifiers(source).filter((specifier) => /(^|\/)games\//.test(specifier));