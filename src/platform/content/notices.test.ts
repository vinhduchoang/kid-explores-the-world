import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { UI_STRINGS } from './ui-strings';

/**
 * The third-party notices inventory (CK-57; design §14.9).
 *
 * `THIRD-PARTY-NOTICES.md` must exist at the repository root and list every
 * runtime dependency from `package.json` with its pinned version and a license
 * identifier, plus the asset-credit section pointing at the provenance
 * manifest. The About tab carries only a short bilingual summary that points
 * at this file, never a second copy of the inventory.
 */

const repoRoot = process.cwd();

const readJson = (path: string): Record<string, unknown> =>
  JSON.parse(readFileSync(join(repoRoot, path), 'utf8')) as Record<string, unknown>;

const packageJson = readJson('package.json');
const dependencies = packageJson['dependencies'] as Record<string, string>;
const notices = readFileSync(join(repoRoot, 'THIRD-PARTY-NOTICES.md'), 'utf8');

/** License identifiers the inventory may record for a dependency. */
const LICENSE_IDENTIFIERS = [
  'MIT',
  'Apache-2.0',
  'ISC',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'CC0-1.0',
  'LicenseRef-Project-Authored',
  'Unlicense',
  'Zlib',
] as const;

/** Escapes a name for use inside a line-matching regex. */
const escapeName = (name: string): string => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

describe('THIRD-PARTY-NOTICES.md', () => {
  it('exists at the repository root and is non-empty', () => {
    expect(notices.trim().length).toBeGreaterThan(200);
  });

  it.each(Object.entries(dependencies))(
    'lists runtime dependency %s with its pinned version and a license identifier',
    (name, version) => {
      const rowPattern = new RegExp(
        `^\\| ${escapeName(name)} \\| ${escapeName(version)} \\| (${LICENSE_IDENTIFIERS.join('|')}) \\|`,
        'm',
      );

      expect(notices, `no versioned license row for ${name}`).toMatch(rowPattern);
    },
  );

  it('still paints the full picture when there are several runtime dependencies', () => {
    expect(Object.keys(dependencies).length).toBeGreaterThanOrEqual(4);
  });

  it('contains the asset-credit section linked to the provenance manifest', () => {
    expect(notices).toContain('## Asset credits');
    expect(notices).toContain('asset-provenance.md');
    expect(notices).toContain('assets-src/provenance.json');
    expect(notices).toContain('CC0');
  });

  it('keeps the About summary a pointer instead of a second inventory', () => {
    const summary = UI_STRINGS.noticesSummary;

    expect(summary.display).toContain('THIRD-PARTY-NOTICES.md');
    // The rendered summary names no dependency: the file is the inventory.
    expect(summary.display).not.toContain('phaser');
    expect(summary.display).not.toContain('react');
  });
});