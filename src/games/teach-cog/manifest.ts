/**
 * Teach Cog's eager catalogue manifest (BR-1, BR-13, CK-3, CK-16).
 *
 * Pure data only: eager loading means nothing here may touch the DOM, Phaser,
 * or a browser API, and nothing may throw during module evaluation. The six
 * declared IDs are exactly the words the lesson surfaces through word moments.
 */

import type { GameManifest } from '../../platform/contract';

/** The six AI words this game teaches; order is the parent-preview order. */
export const TEACH_COG_WORD_IDS: readonly string[] = [
  'robot',
  'learn',
  'shape',
  'sort',
  'color',
  'toy',
];

/** Cog's catalogue entry; the folder name, icon path, and ID must agree. */
const manifest: GameManifest = {
  id: 'teach-cog',
  title: { display: 'Teach Cog', mother: 'Dạy Cog' },
  blurb: {
    display: 'Teach a little robot to sort toys.',
    mother: 'Dạy chú rô-bốt nhỏ sắp xếp đồ chơi.',
  },
  icon: '/assets/games/teach-cog/icon.svg',
  stationArt: '/assets/hub/station-teach.svg',
  hostPup: 'cog',
  accent: '#5fa8d3',
  version: 1,
  targetWordIds: [...TEACH_COG_WORD_IDS],
};

export default manifest;