/**
 * E2E-only fixture extension with a *valid* manifest (CK-3, CK-4, step 20).
 *
 * The leading underscore keeps this folder out of the production `[!_]*` globs,
 * so it never ships. In the E2E build discovery also reads `_*` folders and
 * strips one leading `_` from the folder ID, which makes the effective game ID
 * `fixtures-broken` — the ID this manifest must declare.
 *
 * The manifest is deliberately valid: it exists to prove that the mount-failure
 * path (not manifest quarantine) produces the napping screen. `index.ts` is the
 * part that fails.
 */

import type { GameManifest } from '../../platform/contract';

/** Six real lexicon IDs, because discovery resolves every target word. */
const TARGET_WORD_IDS = ['magma', 'hot', 'volcano', 'lava', 'boom', 'rock'];

const manifest: GameManifest = {
  id: 'fixtures-broken',
  title: { display: 'Broken Fixture', mother: 'Phòng thử nghiệm lỗi' },
  blurb: {
    display: 'A test game whose mount always fails.',
    mother: 'Một trò chơi thử nghiệm luôn lỗi khi mở.',
  },
  // E2E fixtures must not add files under `public/` (they would ship and need
  // provenance), and Phaser's SVG loader throws on a 404 icon, which would
  // abort the whole hub scene instead of exercising the mount-failure path.
  // Reusing a shipped icon keeps the fixture self-contained.
  icon: '/assets/games/volcano/icon.svg',
  accent: '#ff6b6b',
  version: 1,
  targetWordIds: [...TARGET_WORD_IDS],
};

export default manifest;