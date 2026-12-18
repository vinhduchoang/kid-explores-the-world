/**
 * The quest strip and the resume recap as pure derivations of the story state.
 *
 * The strip and the recap show the SAME three picture goals — rescue the
 * animals, fix the truck, cool the lava — so this module is the one owner of
 * that list, of the stamp rule, and of the goal line each goal speaks
 * (BR-RESCUE-04). The scene modules render what these functions return and
 * never re-state a goal or re-derive a stamp (CK-4).
 *
 * No Phaser, DOM, or browser API lives here: every function is a pure fold
 * over the machine state, so the whole goal derivation runs without a canvas.
 */

import type { RescueLineId } from './content/lines';
import type { Chapter, StoryState } from './storyState';

/** The three picture goals, in story order. */
export type QuestGoalId = 'rescue-animals' | 'fix-truck' | 'cool-lava';

/**
 * The picture a goal, a dialogue bubble, or a recap card shows.
 *
 * These are semantic IDs, not texture keys: the scene maps each to shipped
 * art, so this pure module stays independent of the scene layer and of
 * Phaser. A picture is never a letter or a word.
 */
export type QuestPicture = 'animals' | 'truck' | 'lava';

/** One picture goal shared by the quest strip and the resume recap. */
export type QuestGoal = {
  id: QuestGoalId;
  /** The chapter whose authored commit stamps this goal. */
  chapter: Chapter;
  /** The goal picture; the strip and the recap render it identically. */
  picture: QuestPicture;
  /** The goal line the guide re-speaks when the strip is tapped. */
  lineId: RescueLineId;
};

/** One recap picture: the goal plus whether its stamp is earned. */
export type RecapGoal = QuestGoal & { stamped: boolean };

/** The state slice the strip derives its stamps and its current goal from. */
export type QuestView = Pick<StoryState, 'chapter' | 'chaptersDone'>;

/** The progress slice a saved run offers the resume recap. */
export type QuestProgress = Pick<QuestView, 'chaptersDone'>;

/** The three goals keyed by chapter, so every lookup is exhaustive. */
const GOAL_BY_CHAPTER: Readonly<Record<Chapter, QuestGoal>> = {
  1: { id: 'rescue-animals', chapter: 1, picture: 'animals', lineId: 'questAnimals' },
  2: { id: 'fix-truck', chapter: 2, picture: 'truck', lineId: 'questTruck' },
  3: { id: 'cool-lava', chapter: 3, picture: 'lava', lineId: 'questLava' },
};

/** The three picture goals, in story order. */
export const QUEST_GOALS: readonly QuestGoal[] = [
  GOAL_BY_CHAPTER[1],
  GOAL_BY_CHAPTER[2],
  GOAL_BY_CHAPTER[3],
];

/**
 * The chapter numbers whose goal is stamped, in goal order.
 *
 * The animal rescue commit yields `[1]` and a finished run yields `[1, 2, 3]`.
 * The result is filtered through the goal table rather than copied from the
 * state, so a duplicated or out-of-order `chaptersDone` (only reachable
 * through a hand-edited record) still yields one stamp per goal, in order.
 */
export const stampsFor = (state: QuestProgress): Chapter[] =>
  QUEST_GOALS.filter((goal) => state.chaptersDone.includes(goal.chapter)).map(
    (goal) => goal.chapter,
  );

/**
 * The goal the child is playing now.
 *
 * Tapping the strip re-speaks this goal's line, and a resumed beat keeps the
 * same goal because the chapter number comes from the machine, not the UI.
 */
export const currentGoal = (state: Pick<QuestView, 'chapter'>): QuestGoal =>
  GOAL_BY_CHAPTER[state.chapter];

/**
 * The three recap pictures, each stamped from the saved run's progress.
 *
 * The recap consumes the same goal list the strip shows, so a stamp can never
 * mean one thing on the strip and another on the resume card.
 */
export const recapGoals = (stamps: readonly Chapter[]): RecapGoal[] =>
  QUEST_GOALS.map((goal) => ({ ...goal, stamped: stamps.includes(goal.chapter) }));