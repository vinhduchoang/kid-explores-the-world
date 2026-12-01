/**
 * The Moon's Bow transitions: depth detents, the bell, the show, and replay.
 *
 * Every detent is allowed (a wrong one simply casts its own shadow), the bell
 * is accepted only after all three sizes match, and the show's finish pays the
 * third star and the badge exactly once (BR-SHADOW-02/08/10).
 */

import { PUPPET_IDS, type DetentId, type PuppetId } from './projection';
import { SAVE_EFFECT } from './storyEffects';
import {
  replay,
  speak,
  TARGET_DETENTS,
  unchanged,
  type StoryAdvance,
  type StoryState,
} from './storyState';

/** Detents only commit while the sizes are being matched or already matched. */
const isSizeStage = (state: StoryState): boolean =>
  state.beat === 'm2-rack' || state.beat === 'm3-detents' || state.beat === 'm3-ready';

/** Slides one placed puppet; a matching new detent fills its outline gold. */
export const advanceDetent = (
  state: StoryState,
  puppet: PuppetId,
  detent: DetentId,
): StoryAdvance => {
  if (
    state.mission === 1 ||
    state.placed[puppet] === undefined ||
    state.detents[puppet] === detent ||
    !isSizeStage(state)
  ) {
    return unchanged(state);
  }
  const detents = { ...state.detents, [puppet]: detent };
  const slidState: StoryState = { ...state, detents };

  if (state.mission === 2) {
    return { state: slidState, effects: [SAVE_EFFECT] };
  }
  const matchedNow = detent === TARGET_DETENTS[puppet];
  const allMatched = PUPPET_IDS.every(
    (id) => detents[id] !== undefined && detents[id] === TARGET_DETENTS[id],
  );
  return {
    state: { ...slidState, beat: allMatched ? 'm3-ready' : 'm3-detents' },
    effects: matchedNow ? [{ type: 'say', lineId: 'm3SizeMatch' }, SAVE_EFFECT] : [SAVE_EFFECT],
  };
};

/** The bell starts the show only once every size matches. */
export const advanceBell = (state: StoryState): StoryAdvance => {
  if (state.mission !== 3 || state.beat !== 'm3-ready') {
    return unchanged(state);
  }
  const stage = speak(state, 'stage');
  return {
    state: { ...state, beat: 'show', wordsSpoken: stage.wordsSpoken },
    effects: [{ type: 'say', lineId: 'm3Show' }, ...stage.effects, SAVE_EFFECT],
  };
};

/** The show's finish pays the third star and the Shadow Maker badge once. */
export const advanceShowFinished = (state: StoryState): StoryAdvance => {
  if (state.beat !== 'show') {
    return unchanged(state);
  }
  return {
    state: {
      ...state,
      beat: 'complete',
      missionsDone: [...state.missionsDone, 3],
      badgeEarned: true,
    },
    effects: [
      { type: 'say', lineId: 'celebrationThanks' },
      { type: 'awardStar', mission: 3 },
      { type: 'say', lineId: 'celebrationBadge' },
      { type: 'celebrate' },
      SAVE_EFFECT,
    ],
  };
};

/** The celebration's replay prompt restarts the run (badge kept) and saves it. */
export const advanceReplay = (state: StoryState): StoryAdvance => {
  if (state.beat !== 'complete') {
    return unchanged(state);
  }
  return { state: replay(state), effects: [SAVE_EFFECT] };
};