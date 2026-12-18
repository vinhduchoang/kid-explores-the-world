/**
 * The story machine's event and effect vocabulary, plus the word-moment bridge.
 *
 * The scene reports only facts (`partPlaced`, `wrongPartDrop`, ...); the
 * machine answers with typed effects the story kit dispatches to the guide,
 * the word cards, the progress port, and the save. No Phaser and no browser
 * API lives here, so the whole story is testable without a canvas.
 */

import { WORD_MOMENTS, type RescueWordLineId, type RescueWordMoment } from './content/moments';
import type { RescueLineId } from './content/lines';
import type { RescueWordId } from './content/words';
import type { PartKind } from './assemblyRules';
import type { Chapter } from './storyState';

/** Every action the scene can report to the machine. */
export type StoryEvent =
  // Chapter 1 — the mountain wakes.
  | { type: 'ongTamTalked' }
  | { type: 'mountainTapped' }
  | { type: 'lavaSeen' }
  | { type: 'crossingComplete' }
  | { type: 'cartRideStarted' }
  // Chapter 2 — the broken fire truck.
  | { type: 'partCollected'; part: PartKind }
  | { type: 'wrongPartDrop'; part: PartKind; slot: PartKind }
  | { type: 'wrenchFound' }
  | { type: 'partPlaced'; part: PartKind }
  | { type: 'hoseConnected' }
  | { type: 'tankFilled' }
  | { type: 'pumpCycled' }
  | { type: 'truckDriveStarted' }
  // Chapter 3 — the big spray.
  | { type: 'lavaAimTapped' }
  | { type: 'sprayCompleted' }
  | { type: 'pumpTapped' }
  | { type: 'celebrationBeatDone' }
  | { type: 'replayStart' };

/** Every typed consequence the story kit dispatches. */
export type StoryEffect =
  | { type: 'say'; lineId: RescueLineId | RescueWordLineId }
  | { type: 'word'; wordId: RescueWordId }
  | { type: 'awardStar'; chapter: Chapter }
  | { type: 'save' }
  | { type: 'celebrate' };

/** The one shared, immutable save effect every committing transition ends with. */
export const SAVE_EFFECT: StoryEffect = { type: 'save' };

/** The one shared celebration effect the badge beat fires. */
export const CELEBRATE_EFFECT: StoryEffect = { type: 'celebrate' };

/** The six moments by word ID; `content/moments.ts` stays the single owner. */
const WORD_MOMENT_BY_ID = new Map<RescueWordId, RescueWordMoment>(
  Object.values(WORD_MOMENTS)
    .flat()
    .map((moment) => [moment.wordId, moment] as [RescueWordId, RescueWordMoment]),
);

/**
 * Speaks one word moment as its introducing line followed by the card.
 *
 * A word already spoken in this run — or a word without an authored moment —
 * yields no effects, so a repeated event can never replay a card or duplicate
 * its `found` exposure (CK-8).
 */
export const wordMomentEffects = (
  spoken: readonly RescueWordId[],
  wordId: RescueWordId,
): { spoken: RescueWordId[]; effects: StoryEffect[] } => {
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