/**
 * Light-topic words shared by light and shadow mini-games; the Shadow Puppet
 * Festival declares all six of these IDs. Cards are keyed by stable word ID
 * across games (BR-13).
 */

import type { WordEntry } from '../../contract';

/** The six light words, in display order. */
export const LIGHT_WORDS: readonly WordEntry[] = [
  { id: 'shadow', display: 'shadow', mother: 'bóng', topic: 'light', image: '/assets/words/shadow.svg' },
  { id: 'light', display: 'light', mother: 'ánh sáng', topic: 'light', image: '/assets/words/light.svg' },
  { id: 'puppet', display: 'puppet', mother: 'con rối', topic: 'light', image: '/assets/words/puppet.svg' },
  { id: 'screen', display: 'screen', mother: 'màn', topic: 'light', image: '/assets/words/screen.svg' },
  { id: 'block', display: 'block', mother: 'chắn', topic: 'light', image: '/assets/words/block.svg' },
  { id: 'stage', display: 'stage', mother: 'sân khấu', topic: 'light', image: '/assets/words/stage.svg' },
];