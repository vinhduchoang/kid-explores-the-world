/**
 * Chapter 3 transitions: the big spray at the lava front.
 *
 * The spray rounds consume the Big Fix rules in `bigFixRules.ts`; this module
 * owns the beat travel, the badge/sticker/third-star commit, and the
 * celebration gating the design pins hardest: the celebration, the badge, the
 * sticker, and the third star open ONLY at the third round — never on the
 * first spray, and never while the tank is empty (BR-RESCUE-14).
 */

import { canSpray, MAX_ROUNDS, nextRound, pumpTapOutcome } from './bigFixRules';
import type { StoryEffect, StoryEvent } from './storyEffects';
import { CELEBRATE_EFFECT, SAVE_EFFECT, wordMomentEffects } from './storyEffects';
import { replay, unchanged, type StoryAdvance, type StoryState } from './storyState';

/** The chapter-3 event subset the spray module owns. */
export type SprayEvent = Extract<
  StoryEvent,
  | { type: 'lavaAimTapped' }
  | { type: 'sprayCompleted' }
  | { type: 'pumpTapped' }
  | { type: 'celebrationBeatDone' }
  | { type: 'replayStart' }
>;

/** Tapping the lava aims automatically; the spray prompt wait begins. */
const advanceAim = (state: StoryState): StoryAdvance => {
  if (!(state.chapter === 3 && state.beat === 'ch3-arrival')) {
    return unchanged(state);
  }
  return { state: { ...state, beat: 'ch3-spray' }, effects: [SAVE_EFFECT] };
};

/**
 * One completed spray: with a full tank the round increments and the tank
 * empties; with an empty tank nothing happens at all. Round 1 speaks `steam`
 * and `cool` at the first steam and the first darkening (CK-8); round 2
 * reports the crust; round 3 stops the flow, saves the round checkpoint, and
 * opens the gated celebration — never on round 1 or 2 (CK-6, BR-RESCUE-14).
 */
const advanceSprayCompleted = (state: StoryState): StoryAdvance => {
  if (state.chapter !== 3 || state.beat !== 'ch3-spray' || !canSpray(state)) {
    return unchanged(state);
  }
  const roundsDone = nextRound(state.roundsDone);
  if (roundsDone === undefined) {
    return unchanged(state);
  }
  const next: StoryState = { ...state, roundsDone, tankFull: false };
  const effects: StoryEffect[] = [];
  if (roundsDone === 3) {
    next.beat = 'celebration-bread';
    effects.push(
      { type: 'say', lineId: 'ch3Stop' },
      { type: 'say', lineId: 'celebrationBread' },
    );
  } else if (roundsDone === 1) {
    // The first spray makes the first steam and the first darkening, so both
    // word moments fire here and nowhere else.
    const steam = wordMomentEffects(state.wordsSpoken, 'steam');
    const cool = wordMomentEffects(steam.spoken, 'cool');
    next.wordsSpoken = cool.spoken;
    effects.push(
      { type: 'say', lineId: 'ch3RoundOne' },
      ...steam.effects,
      ...cool.effects,
    );
  } else {
    effects.push({ type: 'say', lineId: 'ch3RoundTwo' });
  }
  effects.push(SAVE_EFFECT);
  return { state: next, effects };
};

/** One pump tap: taps 1-4 change the count only; the 5th refills and saves. */
const advancePumpTapped = (state: StoryState): StoryAdvance => {
  if (state.chapter !== 3 || state.beat !== 'ch3-spray') {
    return unchanged(state);
  }
  const outcome = pumpTapOutcome(state.pumpTaps, state.tankFull);
  if (outcome === undefined) {
    return unchanged(state);
  }
  const next: StoryState = { ...state, pumpTaps: outcome.pumpTaps, tankFull: outcome.tankFull };
  if (!outcome.refilled) {
    // The partial refill changes the count without a save: one write per tap
    // would be the per-tick save the design forbids (BR-RESCUE-08).
    return { state: next, effects: [] };
  }
  return {
    state: next,
    effects: [{ type: 'say', lineId: 'ch3RefillDone' }, SAVE_EFFECT],
  };
};

/** The celebration beat after the current one, or undefined at the end. */
const NEXT_CELEBRATION_BEAT: Partial<Record<StoryState['beat'], StoryState['beat']>> = {
  'celebration-bread': 'celebration-animals',
  'celebration-animals': 'celebration-apology',
  'celebration-apology': 'celebration-badge',
  'celebration-badge': 'complete',
};

/** The spoken line each celebration beat presents on entry. */
const CELEBRATION_ENTRY_LINES = {
  'celebration-animals': 'celebrationAnimals',
  'celebration-apology': 'celebrationApology',
} as const;

/**
 * Walks the celebration sequence: the village party, the animals' return,
 * Bác Chũi's apology and replanting, then the badge beat that earns the
 * Village Hero badge, the mountain-flower sticker, and the third star all at
 * once — each beat exists only behind the third round's flow stop (CK-7).
 */
const advanceCelebrationBeat = (state: StoryState): StoryAdvance => {
  const nextBeat = NEXT_CELEBRATION_BEAT[state.beat];
  // A restored save can land on any beat of its chapter, so the reward-
  // gating invariant is re-checked here: only a run with all three sprayed
  // rounds walks the celebration (story-machine-restore-invariant-gate).
  if (state.chapter !== 3 || state.roundsDone < MAX_ROUNDS || nextBeat === undefined) {
    return unchanged(state);
  }
  // The badge beat is the completion commit: badge and sticker flip exactly
  // once (the flags persist through replay), the quest stamp lands, and the
  // third star fires alongside the celebration effect.
  if (state.beat === 'celebration-apology') {
    const chaptersDone = state.chaptersDone.includes(3)
      ? state.chaptersDone
      : [...state.chaptersDone, 3 as const];
    return {
      state: {
        ...state,
        beat: nextBeat,
        chaptersDone,
        badgeEarned: true,
        stickerEarned: true,
      },
      effects: [
        { type: 'say', lineId: 'celebrationBadge' },
        CELEBRATE_EFFECT,
        { type: 'awardStar', chapter: 3 },
        SAVE_EFFECT,
      ],
    };
  }
  if (state.beat === 'celebration-badge') {
    return {
      state: { ...state, beat: nextBeat },
      effects: [{ type: 'say', lineId: 'replayPrompt' }, SAVE_EFFECT],
    };
  }
  if (nextBeat === 'celebration-animals' || nextBeat === 'celebration-apology') {
    return {
      state: { ...state, beat: nextBeat },
      effects: [{ type: 'say', lineId: CELEBRATION_ENTRY_LINES[nextBeat] }, SAVE_EFFECT],
    };
  }
  return unchanged(state);
};

/**
 * Replay restarts the run at chapter 1 while the badge and sticker stay.
 *
 * The restart is a committed action: it saves once so a child who replays and
 * then quits resumes at chapter 1, not at the replay prompt (BR-RESCUE-12).
 */
const advanceReplayStart = (state: StoryState): StoryAdvance => {
  if (!(state.chapter === 3 && state.beat === 'complete')) {
    return unchanged(state);
  }
  return { state: replay(state), effects: [SAVE_EFFECT] };
};

/** Applies one chapter-3 event; wrong-place events change nothing. */
export const advanceSpray = (state: StoryState, event: SprayEvent): StoryAdvance => {
  switch (event.type) {
    case 'lavaAimTapped':
      return advanceAim(state);
    case 'sprayCompleted':
      return advanceSprayCompleted(state);
    case 'pumpTapped':
      return advancePumpTapped(state);
    case 'celebrationBeatDone':
      return advanceCelebrationBeat(state);
    case 'replayStart':
      return advanceReplayStart(state);
  }
};