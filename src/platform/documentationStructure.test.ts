// @vitest-environment node

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  buildValidDocumentation,
  withAppendedText,
  withoutFile,
  withoutText,
} from './__fixtures__/docs/documentationFixtures';
import {
  DOCUMENTED_GAME_SLUGS,
  PLATFORM_DOC_DIRECTORY,
  checkDocumentationStructure,
  type DocumentationViolationCode,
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

/** Runs the real-tree checker with repository existence for link resolution. */
const checkRealTree = (): ReturnType<typeof checkDocumentationStructure> =>
  checkDocumentationStructure({
    files: readDocumentationTree(),
    fileExists: (path) => existsSync(join(process.cwd(), path)),
  });

/** Runs the checker over a synthetic map; only its own documents exist. */
const checkFixtures = (files: RepoTextFile[]): ReturnType<typeof checkDocumentationStructure> =>
  checkDocumentationStructure({
    files,
    fileExists: (path) => files.some((file) => file.path === path),
  });

const codes = (violations: ReturnType<typeof checkDocumentationStructure>): string[] =>
  violations.map((violation) => violation.code);

type ViolationCase = {
  label: string;
  build: () => RepoTextFile[];
  code: DocumentationViolationCode;
};

const VIOLATION_CASES: ViolationCase[] = [
  {
    label: 'a game folder missing business-rules.md',
    build: () => withoutFile(buildValidDocumentation(), 'docs/game/volcano/business-rules.md'),
    code: 'missing-game-artifact',
  },
  {
    label: 'a platform design that reintroduces Stage flow',
    build: () =>
      withAppendedText(
        buildValidDocumentation(),
        `${PLATFORM_DIRECTORY}/design.md`,
        '## Stage flow',
      ),
    code: 'gameplay-heading',
  },
  {
    label: 'a platform rule redefined a second time',
    build: () =>
      withAppendedText(
        buildValidDocumentation(),
        `${PLATFORM_DIRECTORY}/use-cases.md`,
        '- **BR-7 — Duplicate rule.** text',
      ),
    code: 'duplicate-definition',
  },
  {
    label: 'a relative link with no target',
    build: () =>
      withAppendedText(
        buildValidDocumentation(),
        `${PLATFORM_DIRECTORY}/design.md`,
        '[Missing](missing.md)',
      ),
    code: 'broken-link',
  },
  {
    label: 'a moved test ID lost from its owning game',
    build: () =>
      withoutText(
        buildValidDocumentation(),
        'docs/game/volcano/test-cases.md',
        '| TC-GAM-01 | Game | The game completes |',
      ),
    code: 'missing-moved-id',
  },
  {
    label: 'an inventory that lost its link to a game inventory',
    build: () =>
      withoutText(
        buildValidDocumentation(),
        `${PLATFORM_DIRECTORY}/test-cases.md`,
        '[Teach Cog](../../game/teach-cog/test-cases.md)',
      ),
    code: 'missing-traceability-link',
  },
  {
    label: 'a shadow-puppet rule outside its own game folder',
    build: () =>
      withAppendedText(
        buildValidDocumentation(),
        'docs/game/volcano/business-rules.md',
        '- **BR-SHADOW-9 — Misplaced rule.** text',
      ),
    code: 'misplaced-game-id',
  },
  {
    label: 'a product document under .specs named like design.md',
    build: () => [
      ...buildValidDocumentation(),
      { path: '.specs/notes/design.md', text: '# Notes' },
    ],
    code: 'product-doc-in-specs',
  },
  {
    label: 'a product-document title under .specs',
    build: () => [
      ...buildValidDocumentation(),
      { path: '.specs/tasks/notes.md', text: '# Science Pups — Platform Design' },
    ],
    code: 'product-doc-in-specs',
  },
  {
    label: 'a CLAUDE.md that lost the game documentation scope',
    build: () => withoutText(buildValidDocumentation(), 'CLAUDE.md', '`docs/game/<slug>/`'),
    code: 'missing-scope-rule',
  },
];

describe('real documentation tree', () => {
  it('passes artifact, purity, ID, link, moved-ID, and .specs checks', () => {
    expect(checkRealTree()).toEqual([]);
  });

  it('reads both scopes, the platform provenance file, and the task notes', () => {
    const paths = readDocumentationTree().map((file) => file.path);

    expect(paths).toEqual(
      expect.arrayContaining([
        `${PLATFORM_DIRECTORY}/asset-provenance.md`,
        'docs/game/volcano/test-cases.md',
        'docs/game/teach-cog/test-cases.md',
        'docs/game/shadow-puppet/test-cases.md',
        'README.md',
        'CLAUDE.md',
      ]),
    );
  });

  it('does not treat task notes under .specs as product documents', () => {
    expect(codes(checkRealTree())).not.toContain('product-doc-in-specs');
    expect(
      readDocumentationTree().filter((file) => file.path.startsWith('.specs/')).length,
    ).toBeGreaterThan(0);
  });

  it('audits shadow-puppet as a documented game with rules, use cases, and test cases', () => {
    const byPath = new Map(readDocumentationTree().map((file) => [file.path, file.text]));

    expect(DOCUMENTED_GAME_SLUGS).toContain('shadow-puppet');
    expect(byPath.get('docs/game/shadow-puppet/business-rules.md')).toMatch(/\*\*BR-SHADOW-\d+/);
    expect(byPath.get('docs/game/shadow-puppet/use-cases.md')).toMatch(/^Feature:/m);
    expect(byPath.get('docs/game/shadow-puppet/test-cases.md')).toMatch(/^\|\s*TC-SHADOW-\d+\s*\|/m);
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