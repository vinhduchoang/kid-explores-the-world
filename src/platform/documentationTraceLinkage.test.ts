// @vitest-environment node

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  STORY_ADVENTURES,
  buildValidDocumentation,
  checkFixtures,
  withAppendedText,
} from './__fixtures__/docs/documentationFixtures';
import { findAutomatedRows, findTraceLinkageViolations } from '../test/documentationTraceChecks';
import { listRepoFiles, readRepoFile, type RepoTextFile } from '../test/repoFile';

/**
 * Trace-matrix linkage and channel audits (CK-20 trace-matrix half).
 *
 * Every real Story Adventure inventory must resolve its rows to their rules and
 * use cases; the synthetic maps prove the structure audit reports an orphaned
 * row, so traceability cannot pass on the presence of TC IDs alone. The
 * channel audit then holds every `automated` row to the suite paths its
 * channel cell names: a named `src/` suite must exist, or the row's stated
 * assertion is not real.
 */

const SHADOW_INVENTORY = STORY_ADVENTURES[0].path;

/** The new game's inventory; it carries the suite-naming promise. */
const RESCUE_INVENTORY = STORY_ADVENTURES[1].path;

/** The real game documentation map, read once per module, as the structure
 * audit reads it. */
const GAME_DOCUMENTATION: RepoTextFile[] = listRepoFiles('docs/game')
  .filter((path) => path.endsWith('.md'))
  .map((path) => ({ path, text: readRepoFile(path) }));

/** Adds one trace-matrix row to the valid synthetic shadow inventory. */
const withTraceRow = (row: string): RepoTextFile[] =>
  withAppendedText(buildValidDocumentation(), SHADOW_INVENTORY, row);

/** Whether one suite path the inventory names exists under the repo root. */
const exists = (path: string): boolean => existsSync(join(process.cwd(), path));

describe('trace-matrix linkage', () => {
  it.each(STORY_ADVENTURES)(
    'resolves every $slug row to a rule and a use case',
    ({ path }) => {
      expect(readRepoFile(path)).toMatch(
        /^\|\s*ID\s*\|\s*Business rule\s*\|\s*Use case\s*\|/m,
      );
      expect(findTraceLinkageViolations(GAME_DOCUMENTATION)).toEqual([]);
    },
  );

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

describe('automated-channel suite audit (CK-20)', () => {
  it.each(STORY_ADVENTURES)('parses the $slug automated rows', ({ path }) => {
    // The audit is live: an inventory whose automated rows could not be read
    // (a renamed channel column, a missing table) reads as zero rows here.
    expect(findAutomatedRows(readRepoFile(path)).length).toBeGreaterThan(0);
  });

  it.each(STORY_ADVENTURES)(
    'resolves every src suite named by a $slug automated row',
    ({ path }) => {
      for (const row of findAutomatedRows(readRepoFile(path))) {
        for (const suite of row.suites.filter((named) => named.startsWith('src/'))) {
          expect(exists(suite), `${row.id} names missing ${suite}`).toBe(true);
        }
      }
    },
  );

  it('names a suite in every automated volcano-rescue row', () => {
    // The new game's inventory promises that an automated row names the suite
    // owning its assertion; the legacy shadow-puppet rows predate that
    // promise and are still held to the existence check for any suite they
    // do name. A rescue row that drops its suite names fails here.
    const rows = findAutomatedRows(readRepoFile(RESCUE_INVENTORY));

    for (const row of rows) {
      expect(row.suites.length, row.id).toBeGreaterThan(0);
    }
  });

  it('resolves every e2e suite named by an automated row', () => {
    // The e2e lanes are now shipped, so an inventory row that names one must
    // resolve to a real spec file, exactly like its src suites. The lane-shape
    // check keeps a row from naming a spec the e2e projects cannot route.
    const namedSuites = STORY_ADVENTURES.flatMap(({ path }) =>
      findAutomatedRows(readRepoFile(path)).flatMap((row) =>
        row.suites
          .filter((suite) => suite.startsWith('e2e/'))
          .map((suite) => ({ id: row.id, suite })),
      ),
    );

    expect(namedSuites.length).toBeGreaterThan(0);
    for (const { id, suite } of namedSuites) {
      expect(suite, id).toMatch(/^e2e\/kid\/.+\.spec\.ts$/);
      expect(exists(suite), `${id} names missing ${suite}`).toBe(true);
    }
  });

  it('rejects an automated row that names a missing e2e lane', () => {
    // The existence check must fire on a named-and-absent lane; otherwise the
    // real-tree audit could stay green while the row's stated e2e assertion
    // no longer exists. The lane name below is never created.
    const syntheticInventory = [
      '| ID | Business rule | Use case | Expected | Channel |',
      '| --- | --- | --- | --- | --- |',
      '| TC-RESCUE-99 | BR-RESCUE-1 | UC-RESCUE-1 | Lane | automated — `e2e/kid/plantedMissingLane.spec.ts` |',
    ].join('\n');

    const [row] = findAutomatedRows(syntheticInventory);

    expect(row.suites).toEqual(['e2e/kid/plantedMissingLane.spec.ts']);
    expect(exists(row.suites[0]), 'the planted lane must be absent').toBe(false);
  });
});
