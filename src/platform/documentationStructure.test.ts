// @vitest-environment node

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  STORY_ADVENTURES,
  buildValidDocumentation,
  checkFixtures,
} from './__fixtures__/docs/documentationFixtures';
import { VIOLATION_CASES } from './__fixtures__/docs/documentationViolationFixtures';
import {
  DOCUMENTED_GAME_SLUGS,
  PLATFORM_DOC_DIRECTORY,
  checkDocumentationStructure,
} from '../test/documentationStructureChecks';
import { listRepoFiles, readRepoFile, type RepoTextFile } from '../test/repoFile';

/**
 * Documentation-structure audit (CK-36, CK-45–CK-49; BR-1; design §13).
 *
 * The same pure checker runs over the real documentation map and over
 * synthetic maps that reintroduce each violation path, so a rule cannot pass
 * merely because the fixture that would trip it is absent.
 */

const PLATFORM_DIRECTORY = PLATFORM_DOC_DIRECTORY;

/** Every document the real-tree audit reads, including the `.specs` purity set. */
const readDocumentationTree = (): RepoTextFile[] => {
  const paths = [
    ...listRepoFiles(PLATFORM_DIRECTORY),
    ...listRepoFiles('docs/game'),
    'README.md',
    'CLAUDE.md',
    ...listRepoFiles('.specs').filter((path) => path.endsWith('.md')),
  ].filter((path) => path.endsWith('.md'));

  return paths.map((path) => ({ path, text: readRepoFile(path) }));
};

/**
 * The documentation map, read once per module — the committed files cannot
 * change mid-run, so every test and case shares this map instead of
 * re-scanning the repository for each (a missing `.specs/` reads as no task
 * notes, never an error).
 */
const DOCUMENTATION_TREE: RepoTextFile[] = readDocumentationTree();

const DOCUMENTATION_BY_PATH: ReadonlyMap<string, string> = new Map(
  DOCUMENTATION_TREE.map((file) => [file.path, file.text]),
);

/** Runs the real-tree checker with repository existence for link resolution. */
const checkRealTree = (): ReturnType<typeof checkDocumentationStructure> =>
  checkDocumentationStructure({
    files: DOCUMENTATION_TREE,
    fileExists: (path) => existsSync(join(process.cwd(), path)),
  });

const codes = (violations: ReturnType<typeof checkDocumentationStructure>): string[] =>
  violations.map((violation) => violation.code);

/** Asserts one documented game carries its own rule, use-case, and test IDs. */
const expectDocumentedGame = (slug: string, idPrefix: string): void => {
  expect(DOCUMENTED_GAME_SLUGS).toContain(slug);
  expect(DOCUMENTATION_BY_PATH.get(`docs/game/${slug}/business-rules.md`)).toMatch(
    new RegExp(`\\*\\*BR-${idPrefix}-\\d+`),
  );
  expect(DOCUMENTATION_BY_PATH.get(`docs/game/${slug}/use-cases.md`)).toMatch(/^Feature:/m);
  expect(DOCUMENTATION_BY_PATH.get(`docs/game/${slug}/test-cases.md`)).toMatch(
    new RegExp(`^\\|\\s*TC-${idPrefix}-\\d+\\s*\\|`, 'm'),
  );
};

/** One decision-note body, from its bold heading to the next block. */
const decisionNote = (design: string, heading: string): string => {
  const start = design.indexOf(heading);
  if (start === -1) {
    return '';
  }

  const rest = design.slice(start + heading.length);
  const nextBlock = rest.search(/\n\n|\n- \*\*/);
  return nextBlock === -1 ? rest : rest.slice(0, nextBlock);
};

describe('real documentation tree', () => {
  it('passes artifact, purity, ID, link, moved-ID, and .specs checks', () => {
    expect(checkRealTree()).toEqual([]);
  });

  it('reads both scopes, the platform provenance file, and the task notes', () => {
    const paths = DOCUMENTATION_TREE.map((file) => file.path);

    expect(paths).toEqual(
      expect.arrayContaining([
        `${PLATFORM_DIRECTORY}/asset-provenance.md`,
        'docs/game/volcano/test-cases.md',
        'docs/game/teach-cog/test-cases.md',
        'docs/game/shadow-puppet/test-cases.md',
        'docs/game/volcano-rescue/test-cases.md',
        'README.md',
        'CLAUDE.md',
      ]),
    );
  });

  it('does not treat task notes under .specs as product documents', () => {
    // The purity check must pass whether or not a clean checkout carries task
    // notes: what matters is that nothing under .specs/ reads as a product
    // document, never that the temporary directory is populated. The
    // synthetic cases in the fixtures prove a product-named or product-titled
    // `.specs` note is flagged, so the detector is exercised in any checkout.
    expect(codes(checkRealTree())).not.toContain('product-doc-in-specs');
  });

  it.each(STORY_ADVENTURES)(
    'audits $slug as a documented game with rules, use cases, and test cases',
    ({ slug, idPrefix }) => {
      expectDocumentedGame(slug, idPrefix);
    },
  );
});

describe('accepted platform decisions', () => {
  it('records the fourth-game hub fallback as the accepted decision (CK-21)', () => {
    const design =
      DOCUMENTATION_TREE.find(
        (file) => file.path === `${PLATFORM_DIRECTORY}/design.md`,
      )?.text ?? '';
    const note = decisionNote(design, '**Decision note — fourth-game hub layout fallback.**');

    expect(note).toMatch(/fourth enabled game/);
    expect(note).toMatch(/duplicate host/);
    expect(note).toMatch(/even station row/);
    expect(note).toMatch(/accepted/);
    expect(note).toContain('src/hub/HubStationLayout.ts');
  });
});

describe('synthetic violation fixtures', () => {
  it('accepts the valid synthetic documentation map', () => {
    expect(checkFixtures(buildValidDocumentation())).toEqual([]);
  });

  it.each(VIOLATION_CASES)('flags $label', ({ build, code }) => {
    expect(codes(checkFixtures(build()))).toContain(code);
  });
});