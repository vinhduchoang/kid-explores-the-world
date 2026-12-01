/**
 * Trace-matrix linkage rules behind the documentation-structure checker
 * (rubric `Game Documentation Fidelity & Traceability`).
 *
 * A game test-case inventory that declares the trace-matrix header must link
 * every row to a business rule defined in its own game folder and a use case
 * defined in its own use-cases document. Checking that TC rows exist is not
 * enough: a later rule or use-case edit could orphan a row without any ID
 * disappearing from the inventory.
 */

import {
  DOCUMENTED_GAME_SLUGS,
  documentationViolation,
  type DocumentationViolation,
} from './documentationBoundaryChecks';
import { definitionsIn, type Definition } from './documentationDefinitionChecks';
import type { RepoTextFile } from './repoFile';

/** The header cells that identify a game's trace-matrix inventory. */
const BUSINESS_RULE_HEADER = 'business rule';
const USE_CASE_HEADER = 'use case';

/** A test-case ID in the first column of an inventory row. */
const TEST_CASE_ID = /^TC-[A-Z0-9]+-\d+$/;

/** Rule and use-case references inside one trace-matrix cell. */
const RULE_REFERENCE = /\bBR-[A-Z0-9-]+/g;
const USE_CASE_REFERENCE = /\bUC-[A-Z0-9-]+/g;

/** One test-case row and the two cells that must resolve. */
type TraceRow = { id: string; businessRule: string; useCase: string };

/** The cells of one `|`-delimited Markdown table line. */
const tableCells = (line: string): string[] =>
  line.split('|').slice(1, -1).map((cell) => cell.trim());

/** Splits a document into runs of consecutive Markdown table lines. */
const tableBlocks = (text: string): string[][] => {
  const blocks: string[][] = [];
  let block: string[] = [];

  for (const line of text.split('\n')) {
    if (line.trimStart().startsWith('|')) {
      block.push(line);
    } else if (block.length > 0) {
      blocks.push(block);
      block = [];
    }
  }

  if (block.length > 0) {
    blocks.push(block);
  }
  return blocks;
};

/** The column index of a header cell, compared case-insensitively. */
const columnOf = (header: readonly string[], name: string): number =>
  header.findIndex((cell) => cell.toLowerCase() === name);

/** The trace rows of one document; tables without both header cells are skipped. */
const traceRows = (text: string): TraceRow[] =>
  tableBlocks(text).flatMap((block) => {
    const header = tableCells(block[0]);
    const ruleColumn = columnOf(header, BUSINESS_RULE_HEADER);
    const useCaseColumn = columnOf(header, USE_CASE_HEADER);
    if (ruleColumn < 0 || useCaseColumn < 0) {
      return [];
    }

    // A Markdown table always has a header row and a separator row (`|---|`).
    return block
      .slice(2)
      .map(tableCells)
      .filter((cells) => TEST_CASE_ID.test(cells[0] ?? ''))
      .map((cells) => ({
        id: cells[0],
        businessRule: cells[ruleColumn] ?? '',
        useCase: cells[useCaseColumn] ?? '',
      }));
  });

/** The IDs defined in one game folder for one definition kind. */
const definitionIds = (
  definitions: readonly Definition[],
  gameFolder: string,
  kind: Definition['kind'],
): ReadonlySet<string> =>
  new Set(
    definitions
      .filter((definition) => definition.path.startsWith(gameFolder) && definition.kind === kind)
      .map((definition) => definition.id),
  );

/** One violation per missing reference; an empty cell counts as missing. */
const missingReferences = (
  path: string,
  rowId: string,
  cell: string,
  pattern: RegExp,
  knownIds: ReadonlySet<string>,
  label: string,
): DocumentationViolation[] => {
  const references = Array.from(cell.matchAll(pattern), (match) => match[0]);
  if (references.length === 0) {
    return [documentationViolation('orphaned-test-case', path, `${rowId} names no ${label}`)];
  }

  return references
    .filter((id) => !knownIds.has(id))
    .map((id) =>
      documentationViolation('orphaned-test-case', path, `${rowId} references unknown ${label} ${id}`),
    );
};

/** Every trace-matrix linkage violation across the documented games. */
export const findTraceLinkageViolations = (
  files: readonly RepoTextFile[],
): DocumentationViolation[] => {
  const definitions = files
    .filter((file) => file.path.startsWith('docs/game/'))
    .flatMap(definitionsIn);

  return DOCUMENTED_GAME_SLUGS.flatMap((slug) => {
    const gameFolder = `docs/game/${slug}/`;
    const testCases = files.find((file) => file.path === `${gameFolder}test-cases.md`);
    if (testCases === undefined) {
      return [];
    }

    const knownRules = definitionIds(definitions, gameFolder, 'rule');
    const knownUseCases = definitionIds(definitions, gameFolder, 'use-case');
    const path = `${gameFolder}test-cases.md`;

    return traceRows(testCases.text).flatMap((row) => [
      ...missingReferences(path, row.id, row.businessRule, RULE_REFERENCE, knownRules, 'business rule'),
      ...missingReferences(path, row.id, row.useCase, USE_CASE_REFERENCE, knownUseCases, 'use case'),
    ]);
  });
};