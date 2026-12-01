/**
 * The Shadow Puppet Festival's bilingual narration lines and word-moment plan.
 *
 * Cô Đèn speaks every line through the existing guide; nothing here is drawn
 * on the canvas (HR-2). Each line carries the display text and its Vietnamese
 * mother text, and `keyWords` only references the six shared lexicon IDs so
 * helper mode embeds the words the child is collecting (BR-11).
 */

import type { GuideLine } from '../../../platform/contract';
import type { ShadowWordId } from './words';

const authoredLines = {
  m1Intro: {
    display: 'My little shadow theater is dark tonight. Can you help me?',
    mother: 'Nhà hát bóng nhỏ của cô tối nay. Bé giúp cô nhé?',
    keyWords: ['light'],
  },
  m1LampPrompt: {
    display: 'Drag the lamp up onto the stand.',
    mother: 'Bé kéo chiếc đèn lên giá nhé.',
    keyWords: ['light'],
    repeat: { display: 'Lift the lamp to the stand.', mother: 'Kéo đèn lên giá nhé.' },
  },
  m1MoonPrompt: {
    display: 'Now drag Mr. Moon to the top rail.',
    mother: 'Giờ bé kéo chú Mặt Trăng lên thanh trên cùng nhé.',
    keyWords: ['puppet'],
    repeat: { display: 'Mr. Moon goes on the top rail.', mother: 'Mặt Trăng lên thanh trên cùng.' },
  },
  m1FirstShadow: {
    display: 'A shadow! Mr. Moon is blocking the light.',
    mother: 'Bóng kìa! Chú Mặt Trăng đang chắn ánh sáng.',
    keyWords: ['shadow', 'light', 'block'],
  },
  m2Intro: {
    display: 'Two more puppets are waiting in the rack!',
    mother: 'Còn hai con rối nữa đang chờ trong giỏ!',
    keyWords: ['puppet'],
  },
  m2RabbitPrompt: {
    display: 'Drag Bé Thỏ to the bottom rail.',
    mother: 'Bé kéo Bé Thỏ xuống thanh dưới cùng nhé.',
    keyWords: ['puppet'],
    repeat: { display: 'Bé Thỏ goes on the bottom rail.', mother: 'Bé Thỏ xuống thanh dưới cùng.' },
  },
  m2BirdPrompt: {
    display: 'Now drag Bé Sẻ to the middle rail.',
    mother: 'Giờ bé kéo Bé Sẻ lên thanh giữa nhé.',
    keyWords: ['puppet'],
    repeat: { display: 'Bé Sẻ goes on the middle rail.', mother: 'Bé Sẻ lên thanh giữa nhé.' },
  },
  m2ThreeShadows: {
    display: 'Three shadows on the screen!',
    mother: 'Ba cái bóng trên màn kìa!',
    keyWords: ['shadow', 'screen'],
  },
  m3DetentGoal: {
    display: 'Set the three sizes: Mr. Moon big, Bé Sẻ medium, Bé Thỏ small.',
    mother: 'Bé đặt ba kích cỡ: Mặt Trăng to, Bé Sẻ vừa, Bé Thỏ nhỏ nhé.',
    keyWords: ['shadow'],
    repeat: {
      display: 'Moon big, bird medium, rabbit small.',
      mother: 'Mặt Trăng to, Bé Sẻ vừa, Bé Thỏ nhỏ.',
    },
  },
  m3MoonSizePrompt: {
    display: 'Slide Mr. Moon toward the lamp for a big shadow.',
    mother: 'Bé trượt chú Mặt Trăng lại gần đèn để có bóng to nhé.',
    keyWords: ['light', 'shadow'],
    repeat: { display: 'Mr. Moon toward the lamp, big shadow.', mother: 'Mặt Trăng gần đèn, bóng to.' },
  },
  m3BirdSizePrompt: {
    display: 'Slide Bé Sẻ to the middle for a medium shadow.',
    mother: 'Bé trượt Bé Sẻ ra giữa để có bóng vừa nhé.',
    keyWords: ['shadow'],
    repeat: { display: 'Bé Sẻ to the middle, medium shadow.', mother: 'Bé Sẻ ra giữa, bóng vừa.' },
  },
  m3RabbitSizePrompt: {
    display: 'Slide Bé Thỏ toward the screen for a small shadow.',
    mother: 'Bé trượt Bé Thỏ lại gần màn để có bóng nhỏ nhé.',
    keyWords: ['screen', 'shadow'],
    repeat: { display: 'Bé Thỏ toward the screen, small shadow.', mother: 'Bé Thỏ gần màn, bóng nhỏ.' },
  },
  m3SizeMatch: {
    display: 'The outline glows gold! One size matches.',
    mother: 'Đường viền sáng vàng rồi! Một kích cỡ đã khớp.',
    keyWords: ['shadow'],
  },
  m3BellPrompt: {
    display: 'All three shadows match! Tap the bell.',
    mother: 'Ba cái bóng đã khớp! Bé chạm vào chuông nhé.',
    keyWords: ['shadow'],
  },
  m3Show: {
    display: "The Moon's Bow! Our show is on stage!",
    mother: 'Mặt Trăng cúi chào! Buổi diễn của mình trên sân khấu rồi!',
    keyWords: ['stage', 'shadow'],
  },
  celebrationThanks: {
    display: 'Thank you! Mr. Moon bows again because of you.',
    mother: 'Cảm ơn bé! Nhờ bé mà chú Mặt Trăng lại cúi chào.',
  },
  celebrationBadge: {
    display: 'You earned the Shadow Maker badge!',
    mother: 'Bé đã nhận được huy hiệu Người Tạo Bóng!',
    keyWords: ['shadow'],
  },
  replayPrompt: {
    display: 'Tap the bell to watch the show again.',
    mother: 'Bé chạm vào chuông để xem lại buổi diễn nhé.',
    keyWords: ['stage'],
    repeat: { display: 'Tap the bell to play again.', mother: 'Chạm chuông để chơi lại nhé.' },
  },
  recapIntro: {
    display: 'Your story is waiting. Shall we keep going?',
    mother: 'Câu chuyện của bé đang chờ. Mình tiếp tục nhé?',
    repeat: { display: "Let's keep going!", mother: 'Mình tiếp tục nhé!' },
  },
  recapContinue: {
    display: 'Tap the picture to continue.',
    mother: 'Bé chạm vào bức tranh để tiếp tục nhé.',
  },
  wrongRail: {
    display: 'That puppet belongs on another rail. Try again!',
    mother: 'Con rối này thuộc thanh khác. Bé thử lại nhé!',
    repeat: { display: 'Try another rail.', mother: 'Thử thanh khác nhé.' },
  },
  bellTooSoon: {
    display: 'Not yet! Match the three sizes first.',
    mother: 'Chưa được đâu! Bé ghép đủ ba kích cỡ trước nhé.',
    repeat: { display: 'Match the sizes first.', mother: 'Ghép kích cỡ trước nhé.' },
  },
  bellTooSoonMoon: {
    display: 'Not yet! Mr. Moon still needs a big shadow. Slide Mr. Moon toward the lamp.',
    mother: 'Chưa được đâu! Mặt Trăng vẫn cần bóng to. Bé trượt chú lại gần đèn nhé.',
    keyWords: ['light', 'shadow'],
    repeat: { display: 'Mr. Moon needs a big shadow.', mother: 'Mặt Trăng cần bóng to.' },
  },
  bellTooSoonBird: {
    display: 'Not yet! Bé Sẻ still needs a medium shadow. Slide Bé Sẻ to the middle.',
    mother: 'Chưa được đâu! Bé Sẻ vẫn cần bóng vừa. Bé trượt bạn ấy ra giữa nhé.',
    keyWords: ['shadow'],
    repeat: { display: 'Bé Sẻ needs a medium shadow.', mother: 'Bé Sẻ cần bóng vừa.' },
  },
  bellTooSoonRabbit: {
    display: 'Not yet! Bé Thỏ still needs a small shadow. Slide Bé Thỏ toward the screen.',
    mother: 'Chưa được đâu! Bé Thỏ vẫn cần bóng nhỏ. Bé trượt bạn ấy lại gần màn nhé.',
    keyWords: ['screen', 'shadow'],
    repeat: { display: 'Bé Thỏ needs a small shadow.', mother: 'Bé Thỏ cần bóng nhỏ.' },
  },
  wordLight: {
    display: 'This is light. It travels in straight lines.',
    mother: 'Đây là ánh sáng. Ánh sáng đi theo đường thẳng.',
    keyWords: ['light'],
  },
  wordShadow: {
    display: 'This dark shape is a shadow.',
    mother: 'Hình tối này là bóng.',
    keyWords: ['shadow'],
  },
  wordPuppet: {
    display: 'This paper friend is a puppet.',
    mother: 'Người bạn giấy này là con rối.',
    keyWords: ['puppet'],
  },
  wordBlock: {
    display: 'The rabbit blocks the light.',
    mother: 'Bé Thỏ chắn ánh sáng.',
    keyWords: ['block', 'light'],
  },
  wordScreen: {
    display: 'The shadow lands on the screen.',
    mother: 'Cái bóng đáp xuống màn.',
    keyWords: ['screen', 'shadow'],
  },
  wordStage: {
    display: 'This is the stage, where the show happens.',
    mother: 'Đây là sân khấu, nơi buổi diễn diễn ra.',
    keyWords: ['stage'],
  },
} satisfies Record<string, GuideLine>;

/** A keyed line the story machine, guide steps, or recap may present. */
export type ShadowLineId = keyof typeof authoredLines;

/**
 * Every keyed line, widened to `GuideLine` so optional fields are readable
 * while the keys stay the authored literal union.
 */
export const SHADOW_LINES: Readonly<Record<ShadowLineId, GuideLine>> = authoredLines;

/** The three mission keys used to group the word moments. */
export type ShadowMissionKey = 'm1' | 'm2' | 'm3';

/** The in-game action that opens one word card (the brief's six moments). */
export type ShadowWordTrigger =
  | 'lampPlaced'
  | 'firstShadowAppears'
  | 'puppetLeftRack'
  | 'rabbitInBeam'
  | 'birdShadowLanded'
  | 'showBegan';

/** One word moment: the card to open, its introducing line, and its action. */
export type ShadowWordMoment = {
  wordId: ShadowWordId;
  lineId: ShadowLineId;
  trigger: ShadowWordTrigger;
};

/**
 * The brief's word-moment map: M1 `light` at lamp-landing and `shadow` at the
 * first shadow; M2 `puppet` when the first puppet leaves the rack, `block`
 * when the rabbit enters the beam, `screen` when the bird's shadow lands;
 * M3 `stage` when the show begins. Exactly six, no duplicates (HR-5).
 */
export const WORD_MOMENTS = {
  m1: [
    { wordId: 'light', lineId: 'wordLight', trigger: 'lampPlaced' },
    { wordId: 'shadow', lineId: 'wordShadow', trigger: 'firstShadowAppears' },
  ],
  m2: [
    { wordId: 'puppet', lineId: 'wordPuppet', trigger: 'puppetLeftRack' },
    { wordId: 'block', lineId: 'wordBlock', trigger: 'rabbitInBeam' },
    { wordId: 'screen', lineId: 'wordScreen', trigger: 'birdShadowLanded' },
  ],
  m3: [{ wordId: 'stage', lineId: 'wordStage', trigger: 'showBegan' }],
} satisfies Record<ShadowMissionKey, readonly ShadowWordMoment[]>;