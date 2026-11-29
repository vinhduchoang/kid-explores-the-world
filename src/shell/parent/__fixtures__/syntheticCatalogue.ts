import type { GameManifest } from '../../../platform/contract';

/**
 * A synthetic two-game catalogue for parent-area tests (Games, Progress, and
 * ParentArea). The entries are manifest-shaped but invented: no real game
 * folder is required before Phase 5, and production code never sees these
 * fixtures. The IDs match the launch games so tests read like the real hub.
 */

/** The Volcano Lab manifest shape, with its six declared words. */
export const VOLCANO_MANIFEST: GameManifest = {
  id: 'volcano',
  title: { display: 'Volcano Lab', mother: 'Phòng thí nghiệm núi lửa' },
  blurb: { display: 'Make it erupt', mother: 'Làm núi lửa phun trào' },
  icon: '/assets/games/volcano/icon.svg',
  accent: '#c1440e',
  version: 1,
  targetWordIds: ['magma', 'hot', 'volcano', 'lava', 'boom', 'rock'],
};

/** The Teach Cog manifest shape, with its six declared words. */
export const TEACH_COG_MANIFEST: GameManifest = {
  id: 'teach-cog',
  title: { display: 'Teach Cog', mother: 'Dạy Cog' },
  blurb: { display: 'Teach a tiny AI', mother: 'Dạy một bạn AI nhỏ' },
  icon: '/assets/games/teach-cog/icon.svg',
  accent: '#26547c',
  version: 1,
  targetWordIds: ['robot', 'learn', 'shape', 'sort', 'color', 'toy'],
};

/** The injected catalogue: two games in stable discovery order. */
export const SYNTHETIC_CATALOGUE: readonly GameManifest[] = [
  VOLCANO_MANIFEST,
  TEACH_COG_MANIFEST,
];