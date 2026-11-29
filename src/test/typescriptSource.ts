/**
 * Lightweight structural reads of TypeScript source for the static audits
 * (architecture boundary, network, play surface, centralization).
 *
 * These are deliberately not a parser: each audit needs comments stripped, a
 * module-specifier list, a method body, or a glob call, and a real parser would
 * add a dependency for text the audits already control. The helpers are pure
 * and deterministic so each audit can prove its detector fails on a synthetic
 * violation.
 */

import type { RepoTextFile } from './repoFile';

/** One source file already read from disk. */
export type SourceFile = RepoTextFile;

/** Escapes one literal string for use inside a regular expression. */
export const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Blanks `//` and `/* *\/` comments while keeping string and template contents.
 *
 * Comment URLs are documentation, not request targets, so every token scan
 * strips comments first. Newlines are preserved inside block comments so line
 * numbers in failure messages still point at the original file. Regex literals
 * containing `//` are treated as division; the shipped runtime sources contain
 * no such literal, and the network audit only needs request-shaped tokens.
 */
export const stripSourceComments = (source: string): string => {
  let stripped = '';
  let index = 0;
  let quote: string | null = null;

  while (index < source.length) {
    const character = source[index];
    const next = source[index + 1];

    if (quote !== null) {
      stripped += character;
      if (character === '\\') {
        stripped += next ?? '';
        index += 2;
        continue;
      }
      if (character === quote) {
        quote = null;
      }
      index += 1;
      continue;
    }

    if (character === "'" || character === '"' || character === '`') {
      quote = character;
      stripped += character;
      index += 1;
      continue;
    }

    if (character === '/' && next === '/') {
      while (index < source.length && source[index] !== '\n') {
        index += 1;
      }
      continue;
    }

    if (character === '/' && next === '*') {
      index += 2;
      while (index < source.length && !(source[index] === '*' && source[index + 1] === '/')) {
        if (source[index] === '\n') {
          stripped += '\n';
        }
        index += 1;
      }
      index += 2;
      continue;
    }

    stripped += character;
    index += 1;
  }

  return stripped;
};

/**
 * Every module specifier in static imports, re-exports, side-effect imports,
 * dynamic `import()` calls, and CommonJS `require()` calls.
 *
 * A lazy import or a require is a real module dependency, so the boundary
 * audits must see it exactly like a static import; otherwise a forbidden shell
 * import hidden behind `import()` would pass. `import.meta.*` (including
 * Vite's glob helper) is not matched, and member calls such as
 * `object.import('x')` are ignored by the leading guard.
 */
export const importSpecifiers = (source: string): string[] =>
  Array.from(
    source.matchAll(
      /(?<![.\w$])(?:from\s+|import\s*\(\s*|import\s+|require\s*\(\s*)['"]([^'"]+)['"]/g,
    ),
    (match) => match[1],
  );

/** Returns the supplied words that appear as a complete quoted literal. */
export const findQuotedMatches = (source: string, values: readonly string[]): string[] =>
  values.filter((value) => new RegExp(`(['"\`])${escapeRegExp(value)}\\1`).test(source));

/**
 * Returns the body of every method or arrow-property with this name.
 *
 * Both `name(...) {` and `name = (...) => {` forms are recognised, so a scene
 * that defines `update` either way is still audited. A missing body (an
 * interface signature) is skipped.
 */
export const methodBodies = (source: string, methodName: string): string[] => {
  const name = escapeRegExp(methodName);
  const signature = new RegExp(
    `(?:^|[\\n;{}])[ \\t]*(?:(?:public|private|protected|readonly|async|static)\\s+)*` +
      `${name}\\s*(?:\\([^)]*\\)|=\\s*(?:async\\s*)?\\([^)]*\\)\\s*(?::[^=]+)?=>)` +
      `\\s*(?::[^{]+)?\\{`,
    'g',
  );

  return Array.from(source.matchAll(signature)).flatMap((match) => {
    const openBrace = match.index + match[0].length - 1;
    const body = balancedBody(source, openBrace);
    return body === undefined ? [] : [body];
  });
};

/** Returns the brace-balanced body starting at `openIndex`, or undefined. */
const balancedBody = (source: string, openIndex: number): string | undefined => {
  let depth = 0;
  let quote: string | null = null;

  for (let index = openIndex; index < source.length; index += 1) {
    const character = source[index];
    const next = source[index + 1];

    if (quote !== null) {
      if (character === '\\') {
        index += 1;
      } else if (character === quote) {
        quote = null;
      }
      continue;
    }

    if (character === "'" || character === '"' || character === '`') {
      quote = character;
      continue;
    }
    if (character === '/' && next === '/') {
      while (index < source.length && source[index] !== '\n') {
        index += 1;
      }
      continue;
    }
    if (character === '/' && next === '*') {
      index += 2;
      while (index < source.length && !(source[index] === '*' && source[index + 1] === '/')) {
        index += 1;
      }
      index += 1;
      continue;
    }
    if (character === '{') {
      depth += 1;
    } else if (character === '}') {
      depth -= 1;
      if (depth === 0) {
        return source.slice(openIndex + 1, index);
      }
    }
  }

  return undefined;
};

/**
 * True when comment-stripped source calls `import.meta.glob` over `games/`.
 *
 * The match spans the first argument only, so a `games/` string passed as an
 * unrelated option cannot make a module look like a discovery owner.
 */
export const referencesGamesGlob = (source: string): boolean =>
  /import\.meta\.glob\s*\([^)]*games\//.test(stripSourceComments(source));

/** Returns the paths of sources that call `import.meta.glob` over `games/`. */
export const findGlobOwners = (files: readonly SourceFile[]): string[] =>
  files.filter((file) => referencesGamesGlob(file.text)).map((file) => file.path);