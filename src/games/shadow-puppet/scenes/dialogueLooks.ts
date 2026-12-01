/**
 * The authored look of every dialogue line: Cô Đèn's pose and the bubble's
 * picture.
 *
 * The look table is game-local presentation data with no behaviour, so the
 * renderer stays a renderer. The record is exhaustive over `ShadowLineId`, so a
 * new line cannot ship without deciding what the child sees for it, and no look
 * is a letter (BR-SHADOW-03).
 */

import type { ShadowLineId } from '../content/lines';
import type { PortraitPose } from './art';
import type { FestivalTextureKey } from './textures';

/** The pose and the picture one authored line presents. */
export type DialogueLook = { pose: PortraitPose; picture: FestivalTextureKey };

/**
 * Every authored line's look, in the brief's story order.
 *
 * Worried carries the repair missions; happy carries the shadow, the size
 * match, the show, and the celebration.
 */
const LOOK_BY_LINE: Readonly<Record<ShadowLineId, DialogueLook>> = {
  m1Intro: { pose: 'worried', picture: 'screen-face' },
  m1LampPrompt: { pose: 'worried', picture: 'lamp' },
  m1MoonPrompt: { pose: 'worried', picture: 'puppet-moon' },
  m1FirstShadow: { pose: 'happy', picture: 'screen-face' },
  m2Intro: { pose: 'worried', picture: 'puppet-rack' },
  m2RabbitPrompt: { pose: 'worried', picture: 'puppet-rabbit' },
  m2BirdPrompt: { pose: 'worried', picture: 'puppet-bird' },
  m2ThreeShadows: { pose: 'happy', picture: 'screen-face' },
  m3DetentGoal: { pose: 'worried', picture: 'lamp' },
  m3MoonSizePrompt: { pose: 'worried', picture: 'puppet-moon' },
  m3BirdSizePrompt: { pose: 'worried', picture: 'puppet-bird' },
  m3RabbitSizePrompt: { pose: 'worried', picture: 'puppet-rabbit' },
  m3SizeMatch: { pose: 'happy', picture: 'screen-face' },
  m3BellPrompt: { pose: 'happy', picture: 'bell' },
  m3Show: { pose: 'happy', picture: 'screen-face' },
  celebrationThanks: { pose: 'happy', picture: 'screen-face' },
  celebrationBadge: { pose: 'happy', picture: 'badge-shadow-maker' },
  replayPrompt: { pose: 'happy', picture: 'bell' },
  recapIntro: { pose: 'happy', picture: 'screen-face' },
  recapContinue: { pose: 'happy', picture: 'screen-face' },
  wrongRail: { pose: 'worried', picture: 'puppet-rack' },
  bellTooSoon: { pose: 'worried', picture: 'bell' },
  bellTooSoonMoon: { pose: 'worried', picture: 'puppet-moon' },
  bellTooSoonBird: { pose: 'worried', picture: 'puppet-bird' },
  bellTooSoonRabbit: { pose: 'worried', picture: 'puppet-rabbit' },
  wordLight: { pose: 'happy', picture: 'lamp' },
  wordShadow: { pose: 'happy', picture: 'screen-face' },
  wordPuppet: { pose: 'happy', picture: 'puppet-moon' },
  wordBlock: { pose: 'happy', picture: 'puppet-rabbit' },
  wordScreen: { pose: 'happy', picture: 'screen-face' },
  wordStage: { pose: 'happy', picture: 'stage-backdrop' },
};

/** The pose and picture that present one authored line. */
export const lookFor = (lineId: ShadowLineId): DialogueLook => LOOK_BY_LINE[lineId];