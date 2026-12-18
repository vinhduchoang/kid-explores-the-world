/**
 * Rescue-topic words shared by the Volcano Rescue story; the game declares
 * `steam`, `hose`, `pump`, `wheel`, and `cool` and reuses `lava` from the
 * science topic. Cards are keyed by stable word ID across games (BR-13).
 */

import type { WordEntry } from '../../contract';

/** The five rescue launch words, in display order. */
export const RESCUE_WORDS: readonly WordEntry[] = [
  { id: 'steam', display: 'steam', mother: 'hơi nước', topic: 'rescue', image: '/assets/words/steam.svg' },
  { id: 'hose', display: 'hose', mother: 'ống nước', topic: 'rescue', image: '/assets/words/hose.svg' },
  { id: 'pump', display: 'pump', mother: 'bơm', topic: 'rescue', image: '/assets/words/pump.svg' },
  { id: 'wheel', display: 'wheel', mother: 'bánh xe', topic: 'rescue', image: '/assets/words/wheel.svg' },
  { id: 'cool', display: 'cool', mother: 'nguội', topic: 'rescue', image: '/assets/words/cool.svg' },
];