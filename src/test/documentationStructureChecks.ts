/**
 * The one documentation-structure checker (CK-36, CK-45–CK-49).
 *
 * It is a pure function over already-read Markdown plus an existence predicate,
 * so the real-tree audit and the synthetic violation fixtures run the same
 * rules: platform artifact presence, platform-doc purity, unique BR/feature/TC
 * definitions, game-scoped ownership, moved-ID and trace-matrix linkage, link
 * resolution, `.specs/` purity, and the `CLAUDE.md` scope rule.
 */

import { posix } from 'node:path';

import {
  DOCUMENTED_GAME_SLUGS,
  GAME_DOC_ARTIFACTS,
  GAME_PLAY_HEADING,
  MISPLACED_PLATFORM_ID,
  PLATFORM_DOC_ARTIFACTS,
  PLATFORM_DOC_DIRECTORY,
  brokenRelativeLinks,
  documentationViolation,
  type DocumentationViolation,
} from './documentationBoundaryChecks';
import { findDefinitionViolations } from './documentationDefinitionChecks';
import { findTraceLinkageViolations } from './documentationTraceChecks';
import type { RepoTextFile } from './repoFile';

export type {
  DocumentationViolation,
  DocumentationViolationCode,
} from './documentationBoundaryChecks';
export { DOCUMENTED_GAME_SLUGS, PLATFORM_DOC_DIRECTORY } from './documentationBoundaryChecks';
export { MOVED_TEST_IDS } from './documentationDefinitionChecks';

const CLAUDE_FILE = 'CLAUDE.md';

/** A `.specs/` file named exactly like a product document is still one. */
const PRODUCT_DOC_BASENAMES = new Set<string>(PLATFORM_DOC_ARTIFACTS);

/** The H1 every product document uses; task notes link to these titles instead. */
const PRODUCT_DOC_TITLE =
  /^# .+ — (?:Platform |Game )?(?:Design|Business Rules|Use Cases(?: \(Gherkin\))?|Test Cases|Asset Provenance)\s*$/m;

/** Everything the checker needs: the document map and link existence. */
export type DocumentationStructureInput = {
  files: readonly RepoTextFile[];
  fileExists: (repoRelativePath: string) => boolean;
};

/** Missing files in the platform artifact set. */
const platformArtifactViolations = (byPath: ReadonlyMap<string, string>): DocumentationViolation[] =>
  PLATFORM_DOC_ARTIFACTS.filter((artifact) => !byPath.has(`${PLATFORM_DOC_DIRECTORY}/${artifact}`)).map(
    (artifact) =>
      documentationViolation(
        'missing-platform-artifact',
        `${PLATFORM_DOC_DIRECTORY}/${artifact}`,
        `platform artifact ${artifact} is missing`,
      ),
  );

/** Missing files in each documented game's four-artifact set. */
const gameArtifactViolations = (byPath: ReadonlyMap<string, string>): DocumentationViolation[] =>
  DOCUMENTED_GAME_SLUGS.flatMap((slug) =>
    GAME_DOC_ARTIFACTS.filter((artifact) => !byPath.has(`docs/game/${slug}/${artifact}`)).map(
      (artifact) =>
        documentationViolation(
          'missing-game-artifact',
          `docs/game/${slug}/${artifact}`,
          `${slug} is missing ${artifact}`,
        ),
    ),
  );

/** Gameplay sections and game-scoped IDs may not live in platform documents. */
const platformPurityViolations = (
  byPath: ReadonlyMap<string, string>,
): DocumentationViolation[] =>
  PLATFORM_DOC_ARTIFACTS.flatMap((artifact) => {
    const path = `${PLATFORM_DOC_DIRECTORY}/${artifact}`;
    const text = byPath.get(path) ?? '';
    return [
      ...(GAME_PLAY_HEADING.test(text)
        ? [documentationViolation('gameplay-heading', path, 'game-specific gameplay heading')]
        : []),
      ...(MISPLACED_PLATFORM_ID.test(text)
        ? [documentationViolation('misplaced-game-id', path, 'game-scoped ID in a platform document')]
        : []),
    ];
  });

/** True for the documents whose relative links must resolve. */
const isLinkBearing = (path: string): boolean =>
  path === 'README.md' ||
  path === CLAUDE_FILE ||
  path.startsWith(`${PLATFORM_DOC_DIRECTORY}/`) ||
  path.startsWith('docs/game/');

/** Reports a broken relative link with its unresolved target. */
const linkViolations = (
  files: readonly RepoTextFile[],
  fileExists: (path: string) => boolean,
): DocumentationViolation[] =>
  files
    .filter((file) => isLinkBearing(file.path))
    .flatMap((file) =>
      brokenRelativeLinks(file.text, posix.dirname(file.path), fileExists).map((target) =>
        documentationViolation('broken-link', file.path, `unresolved link ${target}`),
      ),
    );

/** No product document may live under `.specs/`, by name or by content. */
const specsPurityViolations = (files: readonly RepoTextFile[]): DocumentationViolation[] =>
  files
    .filter((file) => file.path.startsWith('.specs/'))
    .flatMap((file) => {
      const namedLikeProductDoc = PRODUCT_DOC_BASENAMES.has(posix.basename(file.path));
      return namedLikeProductDoc || PRODUCT_DOC_TITLE.test(file.text)
        ? [documentationViolation('product-doc-in-specs', file.path, 'product documentation under .specs/')]
        : [];
    });

/** `CLAUDE.md` must describe both scopes and forbid cross-scope duplication. */
const claudeScopeViolations = (byPath: ReadonlyMap<string, string>): DocumentationViolation[] => {
  const text = byPath.get(CLAUDE_FILE) ?? '';
  const requirements: { satisfied: boolean; message: string }[] = [
    { satisfied: text.includes('docs/features/<slug>/'), message: 'CLAUDE.md must describe docs/features/<slug>/' },
    { satisfied: text.includes('docs/game/<slug>/'), message: 'CLAUDE.md must describe docs/game/<slug>/' },
    { satisfied: /must never duplicate extension documentation/i.test(text), message: 'CLAUDE.md must forbid duplicating extension documentation' },
    { satisfied: /never store design docs or product documentation/i.test(text), message: 'CLAUDE.md must forbid product docs under .specs/' },
  ];

  return requirements
    .filter((requirement) => !requirement.satisfied)
    .map((requirement) => documentationViolation('missing-scope-rule', CLAUDE_FILE, requirement.message));
};

/**
 * Runs every documentation-structure rule over one document map.
 *
 * Returns one violation per rule failure; an empty list means the documentation
 * boundary is intact.
 */
export const checkDocumentationStructure = ({
  files,
  fileExists,
}: DocumentationStructureInput): DocumentationViolation[] => {
  const byPath = new Map(files.map((file) => [file.path, file.text]));

  return [
    ...platformArtifactViolations(byPath),
    ...gameArtifactViolations(byPath),
    ...platformPurityViolations(byPath),
    ...findDefinitionViolations(files, byPath),
    ...findTraceLinkageViolations(files),
    ...linkViolations(files, fileExists),
    ...specsPurityViolations(files),
    ...claudeScopeViolations(byPath),
  ];
};