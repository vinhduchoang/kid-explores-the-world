/**
 * The six authored word moments: the card lines and the trigger table.
 *
 * Every word card opens at the moment of action the design pins (BR-RESCUE-07):
 * lava at the flow's first appearance, hose at the tower connection, pump at
 * the first pump cycle, wheel at the truck roll-out, steam at the first spray
 * steam, and cool at the first darkening. The machine reads this one table, so
 * a moment can never fire at a second, drifted trigger.
 */

import type { GuideLine } from '../../../platform/contract';
import type { RescueWordId } from './words';

const wordLines = {
  wordLava: {
    display: 'This is lava — hot rock that flows downhill.',
    mother: 'Đây là dung nham — đá nóng chảy xuống dốc.',
    keyWords: ['lava'],
  },
  wordHose: {
    display: 'This is a hose. Water flows through it to the truck.',
    mother: 'Đây là ống dẫn. Nước chảy qua ống vào xe.',
    keyWords: ['hose'],
  },
  wordPump: {
    display: 'This is a pump. It pushes water with pressure.',
    mother: 'Đây là máy bơm. Máy đẩy nước bằng áp lực.',
    keyWords: ['pump'],
  },
  wordWheel: {
    display: 'These are wheels. They let the truck roll.',
    mother: 'Đây là bánh xe. Bánh giúp xe lăn.',
    keyWords: ['wheel'],
  },
  wordSteam: {
    display: 'This is steam! The water turned into vapor.',
    mother: 'Đây là hơi nước! Nước đã biến thành hơi.',
    keyWords: ['steam'],
  },
  wordCool: {
    display: 'The lava cooled and turned into rock.',
    mother: 'Dung nham nguội đi và biến thành đá.',
    keyWords: ['cool'],
  },
} satisfies Record<string, GuideLine>;

/** One of the six word-card line keys. */
export type RescueWordLineId = keyof typeof wordLines;

/**
 * The six word-card lines as `GuideLine` records; the word moment table below
 * binds each card line to its word and its authored trigger.
 */
export const RESCUE_WORD_LINES: Readonly<Record<RescueWordLineId, GuideLine>> = wordLines;

/** The three chapter keys used to group the word moments. */
export type RescueChapterKey = 'ch1' | 'ch2' | 'ch3';

/** The in-game action that opens one word card (the design's six moments). */
export type RescueWordTrigger =
  | 'lavaAppears'
  | 'hoseConnects'
  | 'pumpCycles'
  | 'truckRolls'
  | 'firstSteam'
  | 'lavaDarkens';

/** One word moment: the card to open, its introducing line, and its action. */
export type RescueWordMoment = {
  wordId: RescueWordId;
  lineId: RescueWordLineId;
  trigger: RescueWordTrigger;
};

/**
 * The design's word-moment map, grouped by chapter: ch1 `lava` at the flow's
 * appearance; ch2 `hose` at the connection, `pump` at a pump cycle, `wheel` at
 * the truck roll; ch3 `steam` at the first spray steam and `cool` at the lava
 * first darkening. Exactly six, no duplicates (CK-8, CK-38).
 */
export const WORD_MOMENTS = {
  ch1: [{ wordId: 'lava', lineId: 'wordLava', trigger: 'lavaAppears' }],
  ch2: [
    { wordId: 'hose', lineId: 'wordHose', trigger: 'hoseConnects' },
    { wordId: 'pump', lineId: 'wordPump', trigger: 'pumpCycles' },
    { wordId: 'wheel', lineId: 'wordWheel', trigger: 'truckRolls' },
  ],
  ch3: [
    { wordId: 'steam', lineId: 'wordSteam', trigger: 'firstSteam' },
    { wordId: 'cool', lineId: 'wordCool', trigger: 'lavaDarkens' },
  ],
} satisfies Record<RescueChapterKey, readonly RescueWordMoment[]>;