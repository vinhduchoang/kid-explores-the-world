/**
 * ID-ownership rules behind the documentation-structure checker
 * (CK-47, CK-49).
 *
 * The checker composes these with the artifact, purity, link, `.specs`, and
 * `CLAUDE.md` rules; keeping the definition scans here makes both files small
 * while the single `checkDocumentationStructure` entry point stays the one
 * checker the centralization audit counts.
 */

import {
  DOCUMENTED_GAME_SLUGS,
  PLATFORM_DOC_DIRECTORY,
  documentationViolation,
  relativeMarkdownLinks,
  type DocumentationViolation,
} from './documentationBoundaryChecks';
import type { RepoTextFile } from './repoFile';

/** BR-1..BR-25 are defined once, in order, in the platform business rules. */
export const PLATFORM_RULE_COUNT = 25;

/** A game-owned test ID and the one file allowed to define it. */
export const MOVED_TEST_IDS: Readonly<Record<string, string>> = {
  'TC-GAM-01': 'docs/game/volcano/test-cases.md',
  'TC-MAN-03': 'docs/game/volcano/test-cases.md',
  'TC-GAM-02': 'docs/game/teach-cog/test-cases.md',
};

const PLATFORM_BUSINESS_RULES = `${PLATFORM_DOC_DIRECTORY}/business-rules.md`;
const PLATFORM_TEST_CASES = `${PLATFORM_DOC_DIRECTORY}/test-cases.md`;

/**
 * Only product documentation defines IDs. `.specs/` task notes quote IDs in
 * plans and reports; they are not definitions and must not create duplicates.
 */
const isDocumentationScope = (path: string): boolean =>
  path.startsWith(`${PLATFORM_DOC_DIRECTORY}/`) ||
  path.startsWith('docs/game/') ||
  path === 'README.md';

/** A rule defined as a bold list item: `- **BR-7 — ...`. */
const RULE_DEFINITION = /^[-*]\s+\*\*(BR-[A-Z0-9-]+)\b/gm;

/** A test case defined as the first cell of an inventory row. */
const TEST_DEFINITION = /^\|\s*(TC-[A-Z0-9]+-\d+)\s*\|/gm;

/** A Gherkin feature definition (the use-case identity). */
const FEATURE_DEFINITION = /^\s*Feature:\s*(.+?)\s*$/gm;

/** A Gherkin scenario that names its game use case: `Scenario: UC-SHADOW-01 — ...`. */
const USE_CASE_DEFINITION = /^\s*Scenario:\s*(UC-[A-Z0-9-]+)\b/gm;

/** One rule, Gherkin feature/use case, or test-case definition and its document. */
export type Definition = {
  id: string;
  path: string;
  kind: 'rule' | 'feature' | 'use-case' | 'test';
};

/** Every BR, Gherkin feature/use case, and TC definition in one Markdown document. */
export const definitionsIn = (file: RepoTextFile): Definition[] => [
  ...Array.from(file.text.matchAll(RULE_DEFINITION), (match) => ({
    id: match[1],
    path: file.path,
    kind: 'rule' as const,
  })),
  ...Array.from(file.text.matchAll(TEST_DEFINITION), (match) => ({
    id: match[1],
    path: file.path,
    kind: 'test' as const,
  })),
  ...Array.from(file.text.matchAll(FEATURE_DEFINITION), (match) => ({
    id: `Feature:${match[1]}`,
    path: file.path,
    kind: 'feature' as const,
  })),
  ...Array.from(file.text.matchAll(USE_CASE_DEFINITION), (match) => ({
    id: match[1],
    path: file.path,
    kind: 'use-case' as const,
  })),
];

/** BR-1..BR-25 must be present exactly once each, in order, with no gaps. */
const platformRuleViolations = (byPath: ReadonlyMap<string, string>): DocumentationViolation[] => {
  const text = byPath.get(PLATFORM_BUSINESS_RULES) ?? '';
  const numbers = Array.from(text.matchAll(RULE_DEFINITION), (match) =>
    Number(match[1].replace('BR-', '')),
  );
  const expected = Array.from({ length: PLATFORM_RULE_COUNT }, (_value, index) => index + 1);
  return JSON.stringify(numbers) === JSON.stringify(expected)
    ? []
    : [
        documentationViolation(
          'platform-rule-sequence',
          PLATFORM_BUSINESS_RULES,
          `BR definitions are ${numbers.join(',')}; expected BR-1..BR-${PLATFORM_RULE_COUNT}`,
        ),
      ];
};

/** Every rule, feature, and test ID is defined in exactly one place. */
const duplicateDefinitionViolations = (definitions: Definition[]): DocumentationViolation[] => {
  const byId = new Map<string, Definition[]>();
  for (const definition of definitions) {
    byId.set(definition.id, [...(byId.get(definition.id) ?? []), definition]);
  }

  return [...byId.entries()].flatMap(([id, occurrences]) => {
    if (occurrences.length < 2) {
      return [];
    }
    const paths = [...new Set(occurrences.map((occurrence) => occurrence.path))];
    return [
      documentationViolation(
        'duplicate-definition',
        occurrences[0].path,
        `${id} is defined ${occurrences.length} times (${paths.join(', ')})`,
      ),
    ];
  });
};

/** Each game rule prefix and the one folder allowed to define it. */
const GAME_RULE_OWNERS = [
  { prefix: 'BR-VOL-', owner: 'docs/game/volcano/' },
  { prefix: 'BR-COG-', owner: 'docs/game/teach-cog/' },
  { prefix: 'BR-SHADOW-', owner: 'docs/game/shadow-puppet/' },
  { prefix: 'BR-RESCUE-', owner: 'docs/game/volcano-rescue/' },
] as const;

/** Game-owned rule definitions may only appear in their owning game folder. */
const gameOwnershipViolations = (definitions: Definition[]): DocumentationViolation[] =>
  definitions.flatMap((definition) => {
    const owner = GAME_RULE_OWNERS.find(({ prefix }) => definition.id.startsWith(prefix))?.owner;
    return owner === undefined || definition.path.startsWith(owner)
      ? []
      : [
          documentationViolation(
            'misplaced-game-id',
            definition.path,
            `${definition.id} belongs under ${owner}`,
          ),
        ];
  });

/** The moved IDs live in exactly one owning game document each. */
const movedIdViolations = (definitions: Definition[]): DocumentationViolation[] =>
  Object.entries(MOVED_TEST_IDS).flatMap(([id, owner]) => {
    const occurrences = definitions.filter((definition) => definition.id === id);
    const correct = occurrences.length === 1 && occurrences[0].path === owner;
    return correct
      ? []
      : [documentationViolation('missing-moved-id', owner, `${id} must be defined once in ${owner}`)];
  });

/** The platform inventory links to every documented game's test-case inventory. */
const traceabilityViolations = (byPath: ReadonlyMap<string, string>): DocumentationViolation[] => {
  const links = relativeMarkdownLinks(byPath.get(PLATFORM_TEST_CASES) ?? '');
  return DOCUMENTED_GAME_SLUGS.flatMap((slug) => {
    const target = `../../game/${slug}/test-cases.md`;
    return links.includes(target)
      ? []
      : [
          documentationViolation(
            'missing-traceability-link',
            PLATFORM_TEST_CASES,
            `the platform inventory must link to ${target}`,
          ),
        ];
  });
};

/** Every ID-ownership violation across the supplied documents. */
export const findDefinitionViolations = (
  files: readonly RepoTextFile[],
  byPath: ReadonlyMap<string, string>,
): DocumentationViolation[] => {
  const definitions = files.filter((file) => isDocumentationScope(file.path)).flatMap(definitionsIn);
  return [
    ...platformRuleViolations(byPath),
    ...duplicateDefinitionViolations(definitions),
    ...gameOwnershipViolations(definitions),
    ...movedIdViolations(definitions),
    ...traceabilityViolations(byPath),
  ];
};