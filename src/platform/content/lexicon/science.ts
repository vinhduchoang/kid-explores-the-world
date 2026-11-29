/**
 * Science-topic words shared by science mini-games; Volcano Lab declares six of
 * these IDs. Cards are keyed by stable word ID across games (BR-13).
 */

import type { WordEntry } from '../../contract';

/** The six science launch words, in display order. */
export const SCIENCE_WORDS: readonly WordEntry[] = [
  { id: 'magma', display: 'magma', mother: 'mắc-ma', topic: 'science', image: '/assets/words/magma.svg' },
  { id: 'hot', display: 'hot', mother: 'nóng', topic: 'science', image: '/assets/words/hot.svg' },
  { id: 'volcano', display: 'volcano', mother: 'núi lửa', topic: 'science', image: '/assets/words/volcano.svg' },
  { id: 'lava', display: 'lava', mother: 'dung nham', topic: 'science', image: '/assets/words/lava.svg' },
  { id: 'boom', display: 'boom', mother: 'bùm', topic: 'science', image: '/assets/words/boom.svg' },
  { id: 'rock', display: 'rock', mother: 'đá', topic: 'science', image: '/assets/words/rock.svg' },
];