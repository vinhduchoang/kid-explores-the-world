/**
 * Synthetic game documentation maps for the structure-checker proofs.
 *
 * These maps live outside `docs/` on purpose: they are test input, never
 * shipped documentation. They sit beside `documentationFixtures` so each
 * fixture module stays small and focused.
 */

import type { RepoTextFile } from '../../../test/repoFile';

/** One synthetic game's documentation parameters. */
type GameDocumentSet = {
  slug: string;
  title: string;
  rulePrefix: string;
  testIds: string[];
  /** When set, the inventory carries the trace matrix linking rules and use cases. */
  useCasePrefix?: string;
};

/** The inventory table; the trace matrix adds rule, use-case, and channel cells. */
const testCaseTable = (
  rulePrefix: string,
  testIds: readonly string[],
  useCasePrefix: string | undefined,
): string[] => {
  if (useCasePrefix === undefined) {
    return [
      '| ID | Area | Expected |',
      '|----|------|----------|',
      ...testIds.map((id) => `| ${id} | Game | The game completes |`),
    ];
  }

  return [
    '| ID | Business rule | Use case | Scenario / expected | Channel |',
    '|----|---------------|----------|---------------------|---------|',
    ...testIds.map(
      (id) =>
        `| ${id} | ${rulePrefix}-1 | ${useCasePrefix}-1 | The game completes | automated |`,
    ),
  ];
};

/** One game document set, parameterised by its slug, IDs, rules, and trace shape. */
const gameDocuments = ({
  slug,
  title,
  rulePrefix,
  testIds,
  useCasePrefix,
}: GameDocumentSet): RepoTextFile[] => [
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
    text: [
      `# ${title} — Use Cases (Gherkin)`,
      `Feature: ${title}`,
      ...(useCasePrefix === undefined
        ? []
        : [`  Scenario: ${useCasePrefix}-1 — The story runs`]),
    ].join('\n'),
  },
  {
    path: `docs/game/${slug}/test-cases.md`,
    text: [
      `# ${title} — Test Cases`,
      `- [Platform test cases](../../features/science-pups-platform/test-cases.md)`,
      ...testCaseTable(rulePrefix, testIds, useCasePrefix),
    ].join('\n'),
  },
];

/** The four synthetic games: the v1 pair and both post-v1 Story Adventures. */
export const buildGameDocumentation = (): RepoTextFile[] => [
  ...gameDocuments({
    slug: 'volcano',
    title: 'Volcano Lab',
    rulePrefix: 'BR-VOL',
    testIds: ['TC-GAM-01', 'TC-MAN-03'],
  }),
  ...gameDocuments({
    slug: 'teach-cog',
    title: 'Teach Cog',
    rulePrefix: 'BR-COG',
    testIds: ['TC-GAM-02'],
  }),
  ...gameDocuments({
    slug: 'shadow-puppet',
    title: 'Shadow Puppet Festival',
    rulePrefix: 'BR-SHADOW',
    testIds: ['TC-SHADOW-01'],
    useCasePrefix: 'UC-SHADOW',
  }),
  ...gameDocuments({
    slug: 'volcano-rescue',
    title: 'Volcano Rescue',
    rulePrefix: 'BR-RESCUE',
    testIds: ['TC-RESCUE-01'],
    useCasePrefix: 'UC-RESCUE',
  }),
];
