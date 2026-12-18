// @vitest-environment node

import { describe, expect, it } from 'vitest';

import { listRepoFiles, readRepoFile, type RepoTextFile } from '../test/repoFile';

/**
 * Durable-artifact purity audit (CK-44).
 *
 * No durable artifact — a product doc, the README, shipped source, or a
 * project skill/rule — may carry a path into the temporary working directory
 * (the folder named `.specs`: task notes, analysis files, and scratchpads are
 * ephemeral and never a destination for a durable reference). The scan walks
 * docs/, the README, every TypeScript file under src/, and the project's
 * agent-instruction surfaces under `.claude/skills/**` and
 * `.claude/rules/**`. The latter are code: they auto-load and steer every
 * future task, so a stale working-directory reference in them misleads more
 * than a stale doc link does.
 *
 * Two kinds of file are expected to name the directory and are excluded, both
 * documented below: the audit inputs whose purpose is to detect or construct
 * it (the documentation checker, its synthetic fixtures, and the game
 * docs-reflection pins), and this test itself, whose own pattern is built by
 * concatenation so its source never spells the path. No `.claude/` file is an
 * audit input; a future exception must be documented here.
 */

/** `\.specs` followed by one path separator, built so this file never spells it. */
const TEMPORARY_PATH = ['\\.specs', '[/\\\\]'].join('');

/**
 * Files whose audit purpose is to detect or construct the temporary working
 * directory, so their mention of it is expected rather than a violation.
 */
const AUDIT_INPUTS = [
  // The purity checker itself: it must name the directory to flag a product
  // document that lives under it.
  'src/test/documentationStructureChecks.ts',
  // The definition checker notes why task notes may quote IDs but never
  // define them.
  'src/test/documentationDefinitionChecks.ts',
  // The repository file reader documents its missing-directory contract.
  'src/test/repoFile.ts',
  // The real-tree audit builds its documentation map, task notes included.
  'src/platform/documentationStructure.test.ts',
  // The synthetic maps that reintroduce the violation path, so the detector
  // is proven to fail rather than merely asserted to pass.
  'src/platform/__fixtures__/docs/',
  // The game docs-reflection pin that asserts the four artifacts stay pure,
  // naming both path separators.
  'src/games/volcano-rescue/docsReflection.test.ts',
];

/** True for a file whose mention of the directory is an audit input. */
const isAuditInput = (path: string): boolean =>
  AUDIT_INPUTS.some((allowed) =>
    allowed.endsWith('/') ? path.startsWith(allowed) : path === allowed,
  );

/** A TypeScript source file under src/. */
const isSource = (path: string): boolean =>
  path.endsWith('.ts') || path.endsWith('.tsx');

/** Reads every Markdown file under one repository-relative root. */
const markdownFiles = (root: string): RepoTextFile[] =>
  listRepoFiles(root)
    .filter((path) => path.endsWith('.md'))
    .map((path) => ({ path, text: readRepoFile(path) }));

/** Every durable surface the audit holds to the ban. */
const DURABLE_FILES: RepoTextFile[] = [
  ...markdownFiles('docs'),
  { path: 'README.md', text: readRepoFile('README.md') },
  ...markdownFiles('.claude/skills'),
  ...markdownFiles('.claude/rules'),
  ...listRepoFiles('src')
    .filter(isSource)
    .filter((path) => !isAuditInput(path))
    .map((path) => ({ path, text: readRepoFile(path) })),
];

const DURABLE_PATHS = DURABLE_FILES.map((file) => file.path);

describe('the durable artifacts carry no temporary working paths (CK-44)', () => {
  it('renders every product document, the README, the code, and the skills/rules free of the path', () => {
    expect(DURABLE_FILES.length).toBeGreaterThan(0);
    for (const file of DURABLE_FILES) {
      expect(file.text, file.path).not.toMatch(new RegExp(TEMPORARY_PATH));
    }
  });

  it('matches a planted temporary path so a broken pattern cannot pass vacuously', () => {
    // The detector must fire on the directory name it bans, on both path
    // separators; a broken pattern would otherwise leave every durable file
    // green without checking anything (the verification-gates rule).
    const plantedPosix = ['docs/game/volcano-rescue/', '.specs', '/design.md'].join('');
    const plantedWindows = ['docs\\game\\volcano-rescue\\', '.specs', '\\design.md'].join('');

    expect(plantedPosix).toMatch(new RegExp(TEMPORARY_PATH));
    expect(plantedWindows).toMatch(new RegExp(TEMPORARY_PATH));
    expect('docs/game/volcano-rescue/design.md').not.toMatch(new RegExp(TEMPORARY_PATH));
  });

  it('covers the durable surfaces so the scan cannot silently shrink', () => {
    // The scan is live only while it actually walks the docs, the README, the
    // code, and the agent-instruction surfaces; a regression that drops one
    // surface reads as a failure.
    expect(DURABLE_PATHS).toEqual(
      expect.arrayContaining([
        'docs/features/science-pups-platform/design.md',
        'docs/game/volcano-rescue/design.md',
        'README.md',
        '.claude/skills/story-adventure-tier3/SKILL.md',
        '.claude/skills/vite-phaser-minigame-platform/SKILL.md',
        '.claude/rules/verification-gates-must-fail.md',
        'src/platform/contract/devLogger.ts',
        'src/games/volcano-rescue/scenes/storyPorts.ts',
      ]),
    );
    expect(markdownFiles('docs').length).toBeGreaterThan(10);
    expect(markdownFiles('.claude/rules').length).toBeGreaterThan(3);
  });
});
