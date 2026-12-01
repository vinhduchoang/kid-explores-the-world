// @vitest-environment node

import { describe, expect, it } from 'vitest';

import {
  buildValidDocumentation,
  withAppendedText,
} from './__fixtures__/docs/documentationFixtures';
import {
  checkDocumentationStructure,
  type DocumentationViolation,
} from '../test/documentationStructureChecks';
import { findTraceLinkageViolations } from '../test/documentationTraceChecks';
import { listRepoFiles, readRepoFile, type RepoTextFile } from '../test/repoFile';

/**
 * Trace-matrix linkage audit (rubric `Game Documentation Fidelity &
 * Traceability`; HR-13).
 *
 * The real shadow-puppet inventory must resolve every row to its rule and use
 * case; the synthetic maps prove the structure audit reports an orphaned row,
 * so traceability cannot pass on the presence of TC IDs alone.
 */

const SHADOW_INVENTORY = 'docs/game/shadow-puppet/test-cases.md';

/** The real game documentation map, read as the structure audit reads it. */
const readGameDocumentation = (): RepoTextFile[] =>
  listRepoFiles('docs/game')
    .filter((path) => path.endsWith('.md'))
    .map((path) => ({ path, text: readRepoFile(path) }));

/** Runs the composed structure checker over a synthetic map. */
const checkFixtures = (files: RepoTextFile[]): DocumentationViolation[] =>
  checkDocumentationStructure({
    files,
    fileExists: (path) => files.some((file) => file.path === path),
  });

/** Adds one trace-matrix row to the valid synthetic shadow inventory. */
const withTraceRow = (row: string): RepoTextFile[] =>
  withAppendedText(buildValidDocumentation(), SHADOW_INVENTORY, row);

describe('trace-matrix linkage', () => {
  it('resolves every shadow-puppet row to a rule and a use case', () => {
    expect(readRepoFile(SHADOW_INVENTORY)).toMatch(
      /^\|\s*ID\s*\|\s*Business rule\s*\|\s*Use case\s*\|/m,
    );
    expect(findTraceLinkageViolations(readGameDocumentation())).toEqual([]);
  });

  it('reports a row whose business rule is not defined in the game folder', () => {
    const violations = checkFixtures(
      withTraceRow('| TC-SHADOW-99 | BR-SHADOW-9 | UC-SHADOW-1 | Orphan | automated |'),
    );

    expect(violations).toContainEqual(
      expect.objectContaining({
        code: 'orphaned-test-case',
        path: SHADOW_INVENTORY,
        message: 'TC-SHADOW-99 references unknown business rule BR-SHADOW-9',
      }),
    );
  });

  it('reports a row whose use case is not defined in the game folder', () => {
    const violations = checkFixtures(
      withTraceRow('| TC-SHADOW-98 | BR-SHADOW-1 | UC-SHADOW-9 | Orphan | automated |'),
    );

    expect(violations).toContainEqual(
      expect.objectContaining({
        code: 'orphaned-test-case',
        path: SHADOW_INVENTORY,
        message: 'TC-SHADOW-98 references unknown use case UC-SHADOW-9',
      }),
    );
  });

  it('reports a trace row that names no business rule', () => {
    const violations = checkFixtures(
      withTraceRow('| TC-SHADOW-97 |  | UC-SHADOW-1 | Orphan | automated |'),
    );

    expect(violations).toContainEqual(
      expect.objectContaining({
        code: 'orphaned-test-case',
        message: 'TC-SHADOW-97 names no business rule',
      }),
    );
  });
});