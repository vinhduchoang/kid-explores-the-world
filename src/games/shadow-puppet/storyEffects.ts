/**
 * The story machine's event and effect vocabulary, plus the word-moment bridge.
 *
 * The scene reports only facts (`lampPlaced`, `wrongDrop`, ...); the machine
 * answers with typed effects the story kit dispatches to the guide, the word
 * cards, the progress port, and the save. No Phaser and no browser API lives
 * here, so the whole story is testable without a canvas (CK-14, CK-15).
 */

import { WORD_MOMENTS, type ShadowLineId, type ShadowWordMoment } from './content/lines';
import type { ShadowWordId } from './content/words';
import type { DetentId, PuppetId, RailId } from './projection';
import type { StoryMission } from './storySaveSchema';

/** Every action the scene can report to the machine. */
export type StoryEvent =
  | { type: 'lampPlaced' }
  | { type: 'puppetLeftRack'; puppet: PuppetId }
  | { type: 'puppetPlaced'; puppet: PuppetId; rail: RailId }
  | { type: 'detentChanged'; puppet: PuppetId; detent: DetentId }
  | { type: 'bellTapped' }
  | { type: 'showFinished' }
  | { type: 'wrongDrop' }
  | { type: 'replayStart' };

/** Every typed consequence the story kit dispatches. */
export type StoryEffect =
  | { type: 'say'; lineId: ShadowLineId }
  | { type: 'word'; wordId: ShadowWordId }
  | { type: 'awardStar'; mission: StoryMission }
  | { type: 'save' }
  | { type: 'celebrate' };

/** The one shared, immutable save effect every committing transition ends with. */
export const SAVE_EFFECT: StoryEffect = { type: 'save' };

/** The six moments by word ID; the content module stays the single owner. */
const WORD_MOMENT_BY_ID = new Map<ShadowWordId, ShadowWordMoment>(
  Object.values(WORD_MOMENTS)
    .flat()
    .map((moment) => [moment.wordId, moment] as const),
);

/**
 * Speaks one word moment as its introducing line followed by the card.
 *
 * A word already spoken in this run yields no effects, so a repeated event can
 * never replay a card or duplicate its `found` exposure.
 */
export const wordMomentEffects = (
  spoken: readonly ShadowWordId[],
  wordId: ShadowWordId,
): { spoken: ShadowWordId[]; effects: StoryEffect[] } => {
  if (spoken.includes(wordId)) {
    return { spoken: [...spoken], effects: [] };
  }
  const moment = WORD_MOMENT_BY_ID.get(wordId);
  if (moment === undefined) {
    return { spoken: [...spoken], effects: [] };
  }
  return {
    spoken: [...spoken, wordId],
    effects: [
      { type: 'say', lineId: moment.lineId },
      { type: 'word', wordId },
    ],
  };
};