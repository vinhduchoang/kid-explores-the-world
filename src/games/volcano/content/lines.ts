/**
 * Volcano Lab's bilingual narration lines and word-moment plan.
 *
 * Every line carries the display text, its mother-language text, and the
 * lexicon key words that helper mode speaks in the display language (BR-11,
 * CK-11). Nothing is drawn on the canvas: the guide bubble and the shared word
 * card render these lines (Key Decision #5).
 */

import type { GuideLine } from '../../../platform/contract';
import type { VolcanoWordId } from '../manifest';

/**
 * The authored lines, checked against `GuideLine` while their keys stay
 * literal so step and word-moment references are type-checked.
 */
const authoredLines = {
  intro: {
    display: 'Pip found a volcano. Time to wake it up!',
    mother: 'Pip tìm thấy một ngọn núi lửa. Đã đến lúc đánh thức nó!',
    keyWords: ['volcano'],
  },
  heatStone: {
    display: 'Drag a hot stone into the magma chamber.',
    mother: 'Kéo một viên đá nóng vào buồng mắc-ma.',
    keyWords: ['hot', 'magma'],
    repeat: { display: 'Drag a hot stone.', mother: 'Kéo một viên đá nóng.' },
  },
  heatReady: {
    display: 'The magma is glowing bright. It is hot!',
    mother: 'Mắc-ma đang sáng rực lên. Nó rất nóng!',
    keyWords: ['magma', 'hot'],
  },
  wordMagma: {
    display: 'This glowing pool is magma.',
    mother: 'Vũng sáng này là mắc-ma.',
    keyWords: ['magma'],
  },
  wordHot: {
    display: 'The stone is hot!',
    mother: 'Viên đá này rất nóng!',
    keyWords: ['hot'],
  },
  eruptionPrompt: {
    display: 'The magma is ready. Press the big red button!',
    mother: 'Mắc-ma đã sẵn sàng. Bé bấm nút đỏ lớn nhé!',
    keyWords: ['magma', 'volcano'],
    repeat: { display: 'Press the red button!', mother: 'Bấm nút đỏ nhé!' },
  },
  eruptionBoom: {
    display: 'Boom! Smoke and hot lava!',
    mother: 'Bùm! Khói và dung nham nóng!',
    keyWords: ['boom', 'lava'],
  },
  wordVolcano: {
    display: 'This mountain is a volcano.',
    mother: 'Ngọn núi này là núi lửa.',
    keyWords: ['volcano'],
  },
  wordLava: {
    display: 'Hot lava flows down the mountain.',
    mother: 'Dung nham nóng chảy xuống núi.',
    keyWords: ['lava'],
  },
  wordBoom: {
    display: 'Boom! The volcano erupts!',
    mother: 'Bùm! Núi lửa phun trào!',
    keyWords: ['boom'],
  },
  coolDrop: {
    display: 'Drag water drops onto the hot lava.',
    mother: 'Kéo những giọt nước lên dung nham nóng.',
    keyWords: ['lava'],
    repeat: { display: 'Drag a water drop.', mother: 'Kéo một giọt nước.' },
  },
  wordRock: {
    display: 'The lava cooled into rock.',
    mother: 'Dung nham nguội lại thành đá.',
    keyWords: ['rock'],
  },
  celebration: {
    display: 'You made lava, rock, and a flower grow!',
    mother: 'Bé đã làm dung nham, đá và một bông hoa xuất hiện!',
    keyWords: ['lava', 'rock'],
  },
  replayPrompt: {
    display: 'Tap the flower to play again!',
    mother: 'Chạm vào bông hoa để chơi lại nhé!',
  },
} satisfies Record<string, GuideLine>;

/** A keyed line the scene may present. */
export type VolcanoLineId = keyof typeof authoredLines;

/**
 * Every keyed line the scene or a step may present.
 *
 * The value type is widened to `GuideLine` so optional fields (`repeat`,
 * `helper`, `keyWords`) are readable through the lookup while the keys remain
 * the authored literal union.
 */
export const VOLCANO_LINES: Readonly<Record<VolcanoLineId, GuideLine>> = authoredLines;

/** The three stages that teach a word moment; `complete` teaches none. */
export type VolcanoWordStage = 'heat' | 'eruption' | 'cool';

/** One word moment: the card to open and the line that introduces it. */
export type VolcanoWordMoment = {
  wordId: VolcanoWordId;
  lineId: VolcanoLineId;
};

/**
 * Every declared target word is surfaced exactly once, at the stage where the
 * child meets the concept: magma and hot after heating, volcano/lava/boom
 * around the eruption, and rock after the lava cools.
 */
export const WORD_MOMENTS = {
  heat: [
    { wordId: 'magma', lineId: 'wordMagma' },
    { wordId: 'hot', lineId: 'wordHot' },
  ],
  eruption: [
    { wordId: 'volcano', lineId: 'wordVolcano' },
    { wordId: 'lava', lineId: 'wordLava' },
    { wordId: 'boom', lineId: 'wordBoom' },
  ],
  cool: [{ wordId: 'rock', lineId: 'wordRock' }],
} satisfies Record<VolcanoWordStage, readonly VolcanoWordMoment[]>;