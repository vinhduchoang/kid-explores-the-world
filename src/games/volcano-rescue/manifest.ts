/**
 * Volcano Rescue's manifest: pure data loaded eagerly by the registry
 * (BR-1, BR-RESCUE-01).
 *
 * The folder name, the manifest ID, and the icon path all carry the same game
 * ID, so discovery pairs this folder with its lazy module without any shell
 * edit. The target list imports the canonical `RESCUE_WORD_IDS` array from the
 * game's own content module, so the manifest can never drift from the six
 * shared-lexicon words the game teaches. The schema version is the save
 * schema's own `SAVE_VERSION`, pinning the structural `v === manifest.version`
 * coupling the storage contract promises (BR-RESCUE-09).
 *
 * Purity matters here: eager loading means nothing in this module may touch
 * the DOM, Phaser, or a browser API, and nothing may throw during module
 * evaluation, because one failing manifest would break the whole catalogue.
 */

import type { GameManifest } from '../../platform/contract';
import { RESCUE_WORD_IDS } from './content/words';
import { SAVE_VERSION } from './storySaveSchema';

const manifest: GameManifest = {
  id: 'volcano-rescue',
  title: { display: 'Volcano Rescue', mother: 'Giải cứu núi lửa' },
  blurb: {
    display: 'Wake the mountain, fix the fire truck, and cool the lava to save Làng Núi!',
    mother: 'Đánh thức ngọn núi, sửa xe cứu hỏa và làm nguội dòng dung nham để cứu Làng Núi!',
  },
  icon: '/assets/games/volcano-rescue/icon.svg',
  // Pip hosts the rescue station; four enabled games fall back to the hub's
  // even station row (the accepted decision in ADR-7).
  hostPup: 'pip',
  accent: '#ff6b3d',
  version: SAVE_VERSION,
  targetWordIds: [...RESCUE_WORD_IDS],
};

export default manifest;