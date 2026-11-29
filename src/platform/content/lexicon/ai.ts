/**
 * AI-topic words shared by AI mini-games; Teach Cog declares six of these IDs
 * (Resolved Gap #4). Cards are keyed by stable word ID across games (BR-13).
 */

import type { WordEntry } from '../../contract';

/** The six AI launch words, in display order. */
export const AI_WORDS: readonly WordEntry[] = [
  { id: 'robot', display: 'robot', mother: 'rô-bốt', topic: 'ai', image: '/assets/words/robot.svg' },
  { id: 'learn', display: 'learn', mother: 'học', topic: 'ai', image: '/assets/words/learn.svg' },
  { id: 'shape', display: 'shape', mother: 'hình dạng', topic: 'ai', image: '/assets/words/shape.svg' },
  { id: 'sort', display: 'sort', mother: 'sắp xếp', topic: 'ai', image: '/assets/words/sort.svg' },
  { id: 'color', display: 'color', mother: 'màu sắc', topic: 'ai', image: '/assets/words/color.svg' },
  { id: 'toy', display: 'toy', mother: 'đồ chơi', topic: 'ai', image: '/assets/words/toy.svg' },
];