/**
 * Bilingual lines for every spoken Teach Cog moment (CK-10, CK-21).
 *
 * The same keyed records feed the guide prompt, the guide bubble, and helper
 * mode. `keyWords` only references the six declared target words, so helper
 * speech embeds the display forms the child is collecting. There is no text on
 * the Phaser canvas: every visible sentence comes from the guide overlay.
 */

import type { GuideLine } from '../../../platform/contract';

/** Stable line keys used by the step script and the phase controllers. */
export type TeachLineId =
  | 'teach-intro'
  | 'teach-red'
  | 'teach-blue'
  | 'guess-intro'
  | 'guess-red-bin'
  | 'guess-blue-bin'
  | 'correct-intro'
  | 'correct-done'
  | 'celebrate'
  | 'replay';

/**
 * Every line, authored display language first and mother language beneath.
 *
 * `Record<TeachLineId, GuideLine>` makes a missing key a compile error, so the
 * scene can never ask for a line the child will not see or hear.
 */
export const TEACH_LINES: Readonly<Record<TeachLineId, GuideLine>> = {
  'teach-intro': {
    display: "My toys are all mixed up! Let's sort them.",
    mother: 'Đồ chơi của mình bị lẫn hết rồi! Bé cùng sắp xếp nhé.',
    keyWords: ['toy', 'sort'],
  },
  'teach-red': {
    display: 'Drag the red toy into the red bin.',
    mother: 'Bé kéo đồ chơi màu đỏ vào hộp màu đỏ nhé.',
    keyWords: ['color', 'toy'],
  },
  'teach-blue': {
    display: 'Drag the blue toy into the blue bin.',
    mother: 'Bé kéo đồ chơi màu xanh vào hộp màu xanh nhé.',
    keyWords: ['color', 'toy'],
  },
  'guess-intro': {
    display: 'A new toy! I have never seen this shape.',
    mother: 'Đồ chơi mới! Mình chưa thấy hình này bao giờ.',
    keyWords: ['shape', 'toy'],
  },
  'guess-red-bin': {
    display: 'I think it goes in the red bin!',
    mother: 'Mình nghĩ nó vào hộp màu đỏ!',
    keyWords: ['color'],
  },
  'guess-blue-bin': {
    display: 'I think it goes in the blue bin!',
    mother: 'Mình nghĩ nó vào hộp màu xanh!',
    keyWords: ['color'],
  },
  'correct-intro': {
    display: 'Oops, I was wrong. Teach me where it goes!',
    mother: 'Ối, mình đoán sai rồi. Bé dạy mình nó vào đâu nhé!',
    keyWords: ['learn'],
  },
  'correct-done': {
    display: 'Now I learned! Triangles go in the red bin.',
    mother: 'Giờ mình học được rồi! Hình tam giác vào hộp màu đỏ.',
    keyWords: ['learn', 'shape', 'color'],
  },
  celebrate: {
    display: 'You taught me! I am a clever robot now.',
    mother: 'Bé đã dạy mình! Giờ mình là rô-bốt giỏi rồi.',
    keyWords: ['robot', 'learn'],
  },
  replay: {
    display: 'Tap the star to play again.',
    mother: 'Bé chạm vào ngôi sao để chơi lại nhé.',
    keyWords: ['toy'],
  },
};