/**
 * Synthetic violation maps for the documentation-structure checker proofs.
 *
 * Each case starts from the valid map and reintroduces exactly one historical
 * violation path, so every detector is proven to fail rather than merely
 * asserted to pass. These maps live outside `docs/` on purpose: they are test
 * input, never shipped documentation.
 */

import type { DocumentationViolationCode } from '../../../test/documentationBoundaryChecks';
import type { RepoTextFile } from '../../../test/repoFile';
import {
  buildValidDocumentation,
  withAppendedText,
  withoutFile,
  withoutText,
} from './documentationFixtures';

const PLATFORM_DIRECTORY = 'docs/features/science-pups-platform';

/** One synthetic map and the violation code it must trigger. */
export type ViolationCase = {
  label: string;
  build: () => RepoTextFile[];
  code: DocumentationViolationCode;
};

/** Every historical violation path the structure checker must detect. */
export const VIOLATION_CASES: ViolationCase[] = [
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
    label: 'a volcano-rescue rule outside its own game folder',
    build: () =>
      withAppendedText(
        buildValidDocumentation(),
        'docs/game/volcano/business-rules.md',
        '- **BR-RESCUE-9 — Misplaced rule.** text',
      ),
    code: 'misplaced-game-id',
  },
  {
    label: 'a volcano-rescue rule quoted in a platform document',
    build: () =>
      withAppendedText(
        buildValidDocumentation(),
        `${PLATFORM_DIRECTORY}/design.md`,
        '| BR-RESCUE-9 | wrong scope |',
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