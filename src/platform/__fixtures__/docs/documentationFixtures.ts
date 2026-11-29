/**
 * Synthetic documentation maps for the structure-checker proof (step 22).
 *
 * The maps live outside `docs/` on purpose: they are test input, never shipped
 * documentation. `buildValidDocumentation` passes every rule; each mutation
 * reintroduces exactly one historical violation path so the checker's detectors
 * are proven to fail rather than merely asserted to pass.
 */

import { PLATFORM_DOC_DIRECTORY } from '../../../test/documentationBoundaryChecks';
import type { RepoTextFile } from '../../../test/repoFile';

const PLATFORM_DIRECTORY = PLATFORM_DOC_DIRECTORY;

/** Generates the BR-1..BR-24 definitions the platform rules file must own. */
const platformRules = (): string =>
  Array.from(
    { length: 24 },
    (_value, index) => `- **BR-${index + 1} — Rule ${index + 1}.** Platform rule text.`,
  ).join('\n');

/** One valid platform document set. */
const platformDocuments = (): RepoTextFile[] => [
  {
    path: `${PLATFORM_DIRECTORY}/design.md`,
    text: [
      '# Science Pups — Platform Design',
      '## 10. Launch mini-games',
      '| Game | Extension folder | Game documentation |',
      '|------|------------------|--------------------|',
      '| Volcano Lab | `src/games/volcano/` | [docs/game/volcano/](../../game/volcano/design.md) |',
      '| Teach Cog | `src/games/teach-cog/` | [docs/game/teach-cog/](../../game/teach-cog/design.md) |',
      '## 13. Related documents',
      '- [Business rules](business-rules.md)',
      '- [Asset provenance](asset-provenance.md)',
    ].join('\n'),
  },
  {
    path: `${PLATFORM_DIRECTORY}/business-rules.md`,
    text: ['# Science Pups — Business Rules', platformRules()].join('\n'),
  },
  {
    path: `${PLATFORM_DIRECTORY}/use-cases.md`,
    text: ['# Science Pups — Use Cases (Gherkin)', 'Feature: Extension lifecycle'].join('\n'),
  },
  {
    path: `${PLATFORM_DIRECTORY}/test-cases.md`,
    text: [
      '# Science Pups — Test Cases',
      'Game cases: [Volcano Lab](../../game/volcano/test-cases.md), [Teach Cog](../../game/teach-cog/test-cases.md).',
      '| ID | Area | Expected |',
      '|----|------|----------|',
      '| TC-EXT-01 | Registry | A valid folder is discovered |',
    ].join('\n'),
  },
  {
    path: `${PLATFORM_DIRECTORY}/asset-provenance.md`,
    text: [
      '# Science Pups — Asset Provenance',
      '- [Design](design.md)',
      '- [Business rules](business-rules.md)',
    ].join('\n'),
  },
];

/** One game document set, parameterised by its slug, IDs, and rules prefix. */
const gameDocuments = (slug: string, title: string, rulePrefix: string, testIds: string[]): RepoTextFile[] => [
  {
    path: `docs/game/${slug}/design.md`,
    text: [
      `# ${title} — Game Design`,
      '## Stage flow',
      '1. The game stages its own play here.',
      `- [Platform design](../../features/science-pups-platform/design.md)`,
    ].join('\n'),
  },
  {
    path: `docs/game/${slug}/business-rules.md`,
    text: [
      `# ${title} — Business Rules`,
      `- **${rulePrefix}-1 — Rule one.** Game rule text.`,
      `- **${rulePrefix}-2 — Rule two.** Game rule text.`,
    ].join('\n'),
  },
  {
    path: `docs/game/${slug}/use-cases.md`,
    text: [`# ${title} — Use Cases (Gherkin)`, `Feature: ${title}`].join('\n'),
  },
  {
    path: `docs/game/${slug}/test-cases.md`,
    text: [
      `# ${title} — Test Cases`,
      `- [Platform test cases](../../features/science-pups-platform/test-cases.md)`,
      '| ID | Area | Expected |',
      '|----|------|----------|',
      ...testIds.map((id) => `| ${id} | Game | The game completes |`),
    ].join('\n'),
  },
];

/** The repository-level documents the checker reads. */
const repositoryDocuments = (): RepoTextFile[] => [
  {
    path: 'README.md',
    text: [
      '# Science Pups',
      '- [Design](docs/features/science-pups-platform/design.md)',
      '- [Volcano tests](docs/game/volcano/test-cases.md)',
      '- [Teach Cog tests](docs/game/teach-cog/test-cases.md)',
      '- [Repository rules](CLAUDE.md)',
    ].join('\n'),
  },
  {
    path: 'CLAUDE.md',
    text: [
      '# Repository rules',
      'Every feature owns a folder under `docs/features/<slug>/`.',
      'Mini-game extensions own a folder under `docs/game/<slug>/`.',
      'Platform docs must never duplicate extension documentation.',
      'Never store design docs or product documentation under `.specs/`.',
    ].join('\n'),
  },
  {
    path: '.specs/tasks/implement-science-pups-platform.feature.md',
    text: '# Task\n\nTemporary task management; links to `docs/features/<slug>/`.',
  },
];

/** A complete valid map: every artifact, ID, and link the checker requires. */
export const buildValidDocumentation = (): RepoTextFile[] => [
  ...platformDocuments(),
  ...gameDocuments('volcano', 'Volcano Lab', 'BR-VOL', ['TC-GAM-01', 'TC-MAN-03']),
  ...gameDocuments('teach-cog', 'Teach Cog', 'BR-COG', ['TC-GAM-02']),
  ...repositoryDocuments(),
];

/** Removes one document from the map. */
export const withoutFile = (files: readonly RepoTextFile[], path: string): RepoTextFile[] =>
  files.filter((file) => file.path !== path);

/** Replaces one document's text; the path must already exist. */
export const withText = (
  files: readonly RepoTextFile[],
  path: string,
  text: string,
): RepoTextFile[] =>
  files.map((file) => (file.path === path ? { path, text } : file));

/** Appends text to one document. */
export const withAppendedText = (
  files: readonly RepoTextFile[],
  path: string,
  text: string,
): RepoTextFile[] =>
  files.map((file) =>
    file.path === path ? { path, text: `${file.text}\n${text}` } : file,
  );

/** Removes one literal fragment from one document. */
export const withoutText = (
  files: readonly RepoTextFile[],
  path: string,
  fragment: string,
): RepoTextFile[] =>
  files.map((file) =>
    file.path === path ? { path, text: file.text.split(fragment).join('') } : file,
  );