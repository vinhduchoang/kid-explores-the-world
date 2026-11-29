/**
 * Read-only access to committed repository files for the release audits.
 *
 * Every audit runs from the package root (`npm test`, `npx vitest`, and the CI
 * gate all invoke Vitest there), so `process.cwd()` is the repository root.
 * Files are decoded as UTF-8 because the audits compare committed YAML, JSON,
 * Markdown, and TypeScript text, never binary content.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** One repository-relative file with its UTF-8 contents. */
export type RepoTextFile = { path: string; text: string };

/** Reads one repository-relative text file as UTF-8. */
export const readRepoFile = (relativePath: string): string =>
  readFileSync(join(process.cwd(), relativePath), 'utf8');

/** Alias for audits that read a source module rather than config or docs. */
export { readRepoFile as readSource };

/**
 * Lists every file under a repository-relative directory, recursively.
 *
 * Paths use POSIX separators and are sorted so audits report deterministically
 * on every platform. A missing directory returns an empty list: `.specs/` is
 * partially gitignored, and an audit must still run in a clean checkout.
 */
export const listRepoFiles = (relativeRoot: string): string[] => {
  const absoluteRoot = join(process.cwd(), relativeRoot);
  if (!existsSync(absoluteRoot)) {
    return [];
  }

  const walk = (relativeDirectory: string): string[] =>
    readdirSync(join(process.cwd(), relativeDirectory), { withFileTypes: true }).flatMap(
      (entry) => {
        const relativePath = `${relativeDirectory}/${entry.name}`;
        return entry.isDirectory() ? walk(relativePath) : [relativePath];
      },
    );

  return walk(relativeRoot).toSorted();
};

/** Reads every listed repository file into `{ path, text }` records. */
export const readRepoFiles = (relativePaths: readonly string[]): RepoTextFile[] =>
  relativePaths.map((path) => ({ path, text: readRepoFile(path) }));