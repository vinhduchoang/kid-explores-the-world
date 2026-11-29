import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Static entry-point audit: the contract helper owns Phaser teardown.
 *
 * The contract ships `destroyPhaserGame` for every game and the hub, so Volcano
 * must not restate the destroy-await sequence locally. This audit fails if the
 * local implementation or its event plumbing reappears in the entry module.
 */

const ENTRY_SOURCE = readFileSync(
  join(process.cwd(), 'src', 'games', 'volcano', 'index.ts'),
  'utf8',
);

describe('volcano entry teardown', () => {
  it('uses the shared contract helper for Phaser teardown', () => {
    expect(ENTRY_SOURCE).toMatch(
      /import\s*\{[^}]*\bdestroyPhaserGame\b[^}]*\}\s*from\s*'\.\.\/\.\.\/platform\/contract'/,
    );
  });

  it('does not restate the destroy-await sequence locally', () => {
    expect(ENTRY_SOURCE).not.toMatch(/\bgame\.destroy\s*\(/);
    expect(ENTRY_SOURCE).not.toMatch(/\.events\.once\s*\(/);
    expect(ENTRY_SOURCE).not.toMatch(/Phaser\.Core\.Events\.DESTROY/);
  });
});