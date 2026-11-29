/**
 * Volcano Lab's manifest: pure data loaded eagerly by the registry (BR-1, CK-3).
 *
 * The folder name, the manifest ID, and the icon path all carry the same game
 * ID, so discovery pairs this folder with its lazy module without any shell
 * edit (Key Decisions #2 and #3). The six target IDs are shared lexicon IDs,
 * so their word cards and exposures accumulate across games.
 */

import type { GameManifest } from '../../platform/contract';

/** The six science words Volcano Lab teaches, in display order. */
export const VOLCANO_WORD_IDS = [
  'magma',
  'hot',
  'volcano',
  'lava',
  'boom',
  'rock',
] as const;

/** A stable word ID this game may teach. */
export type VolcanoWordId = (typeof VOLCANO_WORD_IDS)[number];

const manifest: GameManifest = {
  id: 'volcano',
  title: { display: 'Volcano Lab', mother: 'Phòng thí nghiệm núi lửa' },
  blurb: {
    display: 'Pump gas-rich magma, let the pressure erupt the volcano, then cool the lava into rock.',
    mother:
      'Bơm mắc-ma giàu khí, để áp suất làm núi lửa phun trào rồi làm nguội dung nham thành đá.',
  },
  icon: '/assets/games/volcano/icon.svg',
  stationArt: '/assets/hub/station-volcano.svg',
  hostPup: 'pip',
  accent: '#e2572b',
  version: 1,
  targetWordIds: [...VOLCANO_WORD_IDS],
};

export default manifest;