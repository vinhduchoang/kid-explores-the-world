/**
 * The quest strip and the resume recap as pure derivations of the story state.
 *
 * The strip and the recap show the SAME three picture goals, so this module is
 * the one owner of that list, of the stamp rule, and of the goal line each goal
 * speaks (BR-SHADOW-04). The scene modules render what these functions return
 * and never re-state a goal or re-derive a stamp (CK-6).
 *
 * No Phaser, DOM, or browser API lives here: every function is a pure fold over
 * the machine state, so the HR-20 unit case runs without a canvas (CK-14).
 */

import type { ShadowLineId } from './content/lines';
import type { StoryMission } from './storySave';
import type { StoryState } from './storyState';

/** The three picture goals, in story order. */
export type QuestGoalId = 'blank-screen' | 'puppet-rack' | 'moons-bow';

/**
 * The picture a goal or a dialogue bubble shows.
 *
 * These are semantic IDs, not texture keys: `scenes/questPictures.ts` maps each
 * to shipped art, so this pure module stays independent of the scene layer and
 * of Phaser. A picture is never a letter (BR-SHADOW-03).
 */
export type QuestPicture = 'screen' | 'rack' | 'bell';

/** One picture goal shared by the quest strip and the resume recap. */
export type QuestGoal = {
  id: QuestGoalId;
  /** The mission whose completion stamps this goal. */
  mission: StoryMission;
  /** The goal picture; the strip and the recap render it identically. */
  picture: QuestPicture;
  /** The goal line the guide re-speaks when the strip is tapped. */
  lineId: ShadowLineId;
};

/** One recap picture: the goal plus whether its stamp is earned. */
export type RecapGoal = QuestGoal & { stamped: boolean };

/** The state slice the strip derives its stamps and its current goal from. */
export type QuestView = Pick<StoryState, 'mission' | 'missionsDone'>;

/** The progress slice a saved run offers the resume recap. */
export type QuestProgress = Pick<QuestView, 'missionsDone'>;

/** The three goals keyed by mission, so every lookup is exhaustive. */
const GOAL_BY_MISSION: Readonly<Record<StoryMission, QuestGoal>> = {
  1: { id: 'blank-screen', mission: 1, picture: 'screen', lineId: 'm1Intro' },
  2: { id: 'puppet-rack', mission: 2, picture: 'rack', lineId: 'm2Intro' },
  3: { id: 'moons-bow', mission: 3, picture: 'bell', lineId: 'm3DetentGoal' },
};

/** The three picture goals, in story order. */
export const QUEST_GOALS: readonly QuestGoal[] = [
  GOAL_BY_MISSION[1],
  GOAL_BY_MISSION[2],
  GOAL_BY_MISSION[3],
];

/**
 * The mission numbers whose goal is stamped, in goal order.
 *
 * Mission 1's commit yields `[1]` and a finished run yields `[1, 2, 3]`. The
 * result is filtered through the goal table rather than copied from the state,
 * so a duplicated or out-of-order `missionsDone` (only reachable through a
 * hand-edited record) still yields one stamp per goal, in story order.
 */
export const stampsFor = (state: QuestProgress): StoryMission[] =>
  QUEST_GOALS.filter((goal) => state.missionsDone.includes(goal.mission)).map(
    (goal) => goal.mission,
  );

/**
 * The goal the child is playing now.
 *
 * Tapping the strip re-speaks this goal's line, and a resumed beat keeps the
 * same goal because the mission number comes from the machine, not the UI.
 */
export const currentGoal = (state: Pick<QuestView, 'mission'>): QuestGoal =>
  GOAL_BY_MISSION[state.mission];

/**
 * The three recap pictures, each stamped from the saved run's progress.
 *
 * The recap consumes the same goal list the strip shows, so a stamp can never
 * mean one thing on the strip and another on the resume card.
 */
export const recapGoals = (stamps: readonly StoryMission[]): RecapGoal[] =>
  QUEST_GOALS.map((goal) => ({ ...goal, stamped: stamps.includes(goal.mission) }));