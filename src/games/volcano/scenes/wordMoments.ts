/**
 * Volcano Lab's word-moment sequence.
 *
 * Each declared target word gets one line and one shared word card, in stage
 * order. Skipping a card still advances play, so a word moment can never
 * strand the child (CK-15, CK-19); navigation stops the sequence between
 * moments.
 */

import type { GameHost } from '../../../platform/contract';
import { VOLCANO_LINES, WORD_MOMENTS, type VolcanoLineId, type VolcanoWordStage } from '../content/lines';

/** Speaks one authored line through the guide bubble. */
export const sayLine = async (host: GameHost, lineId: VolcanoLineId): Promise<void> => {
  await host.guide.say(VOLCANO_LINES[lineId]);
};

/** Runs every word moment for one stage; `false` means the mount was cancelled. */
export const runWordMoments = async (
  host: GameHost,
  isCancelled: () => boolean,
  stage: VolcanoWordStage,
): Promise<boolean> => {
  for (const moment of WORD_MOMENTS[stage]) {
    if (isCancelled()) return false;
    await sayLine(host, moment.lineId);
    if (isCancelled()) return false;
    await host.guide.word(moment.wordId);
  }
  return !isCancelled();
};