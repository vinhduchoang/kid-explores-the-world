import { describe, expect, it } from 'vitest';

import { readRepoFile } from '../../test/repoFile';

/**
 * Documentation-reflection audit for the parent reset and backup boundary
 * (HR-8, BR-SHADOW-09).
 *
 * The story save and the Shadow Maker badge are device-local: a parent
 * progress reset clears the game's stars only, and the platform JSON backup
 * excludes `game:*` state. The save unit tests pin the replay behavior; this
 * audit pins the promise the game docs make about both boundaries, so a later
 * documentation edit cannot silently drop the statement the parent area and
 * the backup flow rely on.
 */

const DOCS_ROOT = 'docs/game/shadow-puppet';

/** Reads one of the four game docs. */
const gameDoc = (fileName: string): string => readRepoFile(`${DOCS_ROOT}/${fileName}`);

describe('parent reset and backup boundary documentation (HR-8)', () => {
  it('records the boundary as the BR-SHADOW-09 business rule', () => {
    const rules = gameDoc('business-rules.md');

    expect(rules).toMatch(/\*\*BR-SHADOW-09\s*—\s*Parent reset and backup boundary\.\*\*/);
    expect(rules).toMatch(
      /A parent progress reset clears the game's stars only; the story save and the Shadow Maker badge remain\./,
    );
    expect(rules).toMatch(/platform JSON backup excludes `game:\*` state/);
    expect(rules).toMatch(/device-local/);
    expect(rules).toMatch(/Accepted limitation/);
  });

  it('states the boundary beside the save design', () => {
    const design = gameDoc('design.md');

    expect(design).toMatch(
      /\*\*Parent reset\*\* — clears the game's stars only; the story save and badge remain\./,
    );
    expect(design).toMatch(
      /\*\*Backup boundary\*\* — the platform JSON backup excludes `game:\*` state\./,
    );
  });

  it('walks the boundary in the UC-SHADOW-08 use case', () => {
    const useCases = gameDoc('use-cases.md');

    expect(useCases).toMatch(/Scenario: UC-SHADOW-08 — Parent reset and the backup boundary/);
    expect(useCases).toMatch(/the parent resets progress in the parent area/);
    expect(useCases).toMatch(/the game's stars are cleared/);
    expect(useCases).toMatch(/the story save and badge remain/);
    expect(useCases).toMatch(/a JSON backup restores stars and words but not the game state/);
  });

  it('traces the boundary to the manual TC-SHADOW-53 case', () => {
    const testCases = gameDoc('test-cases.md');

    expect(testCases).toMatch(
      /\|\s*TC-SHADOW-53\s*\|\s*BR-SHADOW-09\s*\|\s*UC-SHADOW-08\s*\|[^\n]*Parent reset[^\n]*story save and badge remain[^\n]*\|\s*manual\s*\|/,
    );
  });
});