/**
 * Trace-matrix linkage rules behind the documentation-structure checker
 * (CK-20 trace-matrix half).
 *
 * A game test-case inventory that declares the trace-matrix header must link
 * every row to a business rule defined in its own game folder and a use case
 * defined in its own use-cases document. Checking that TC rows exist is not
 * enough: a later rule or use-case edit could orphan a row without any ID
 * disappearing from the inventory. The parallel automated-channel reader
 * (`findAutomatedRows`) extracts the suite paths each `automated` row names,
 * so the audit tests can hold every channel claim to a real file.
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

/** One test-case row with its channel cell. */
type ChannelRow = { id: string; channel: string };

/** One automated row and the suite paths its channel cell names. */
export type AutomatedRow = { id: string; suites: string[] };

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

/** The header cell that identifies a game's channel column. */
const CHANNEL_HEADER = 'channel';

/** A suite path a channel cell names, for either lane family. */
const SUITE_PATH = /`([^`]+\.(?:integration\.)?(?:test|spec)\.ts)`/g;

/** The rows of one document's channel-bearing tables. */
const channelRows = (text: string): ChannelRow[] =>
  tableBlocks(text).flatMap((block) => {
    const header = tableCells(block[0]);
    const channelColumn = columnOf(header, CHANNEL_HEADER);
    if (channelColumn < 0) {
      return [];
    }

    return block
      .slice(2)
      .map(tableCells)
      .filter((cells) => TEST_CASE_ID.test(cells[0] ?? ''))
      .map((cells) => ({ id: cells[0], channel: cells[channelColumn] ?? '' }));
  });

/** True when the channel cell marks the row as automated. */
const isAutomated = (channel: string): boolean =>
  channel.toLowerCase().startsWith('automated');

/** The suite paths one channel cell names. */
const namedSuites = (channel: string): string[] =>
  Array.from(channel.matchAll(SUITE_PATH), (match) => match[1]);

/**
 * Every automated row of one game inventory with the suite paths it names.
 *
 * A row that names no suite still yields an entry with an empty `suites`
 * list, so an audit can tell "names no assertion" apart from "names a
 * missing one".
 */
export const findAutomatedRows = (text: string): AutomatedRow[] =>
  channelRows(text)
    .filter((row) => isAutomated(row.channel))
    .map((row) => ({ id: row.id, suites: namedSuites(row.channel) }));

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