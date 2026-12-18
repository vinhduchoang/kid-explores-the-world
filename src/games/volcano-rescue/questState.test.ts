import { describe, expect, it } from 'vitest';

import { RESCUE_LINES } from './content';
import { afterChapterOne, afterRescue, atLavaFront, run } from './__fixtures__/storyFixtures';
import { createStoryState } from './storyMachine';
import { QUEST_GOALS, currentGoal, recapGoals, stampsFor, type QuestProgress } from './questState';

/**
 * Quest-goal derivation and stamping (CK-4, BR-RESCUE-04).
 *
 * The strip and the recap expose the SAME three picture goals, and each goal
 * stamps only after its authored commit: the animal rescue, the truck repair,
 * and the cooled lava.
 */

describe('the three picture goals', () => {
  it('exposes exactly the three design goals in story order', () => {
    expect(QUEST_GOALS.map((goal) => goal.id)).toEqual([
      'rescue-animals',
      'fix-truck',
      'cool-lava',
    ]);
    expect(QUEST_GOALS.map((goal) => goal.picture)).toEqual(['animals', 'truck', 'lava']);
    expect(QUEST_GOALS.map((goal) => goal.chapter)).toEqual([1, 2, 3]);
  });

  it('resolves every goal line in the authored content', () => {
    for (const goal of QUEST_GOALS) {
      expect(Object.hasOwn(RESCUE_LINES, goal.lineId), goal.id).toBe(true);
    }
  });

  it('names the current goal by the machine chapter', () => {
    expect(currentGoal({ chapter: 1 }).id).toBe('rescue-animals');
    expect(currentGoal({ chapter: 2 }).id).toBe('fix-truck');
    expect(currentGoal({ chapter: 3 }).id).toBe('cool-lava');
  });
});

describe('stamping after the authored commits', () => {
  it('stamps nothing on a fresh run', () => {
    expect(stampsFor(createStoryState())).toEqual([]);
  });

  it('stamps the animal rescue only after its commit', () => {
    const before = run(createStoryState(), [
      { type: 'ongTamTalked' },
      { type: 'mountainTapped' },
      { type: 'lavaSeen' },
    ]).state;
    expect(stampsFor(before)).toEqual([]);

    expect(stampsFor(afterRescue())).toEqual([1]);
  });

  it('stamps the truck repair only after the truck drive closes chapter 2', () => {
    expect(stampsFor(afterChapterOne())).toEqual([1]);
    expect(stampsFor(atLavaFront())).toEqual([1, 2]);
  });

  it('filters a hand-edited duplicate through the goal table once per goal', () => {
    const handEdited: QuestProgress = { chaptersDone: [1, 1, 2, 3] };
    expect(stampsFor(handEdited)).toEqual([1, 2, 3]);
  });
});

describe('the recap', () => {
  it('presents the three pictures with their earned stamps', () => {
    const recap = recapGoals([1, 3]);

    expect(recap.map((goal) => [goal.id, goal.stamped])).toEqual([
      ['rescue-animals', true],
      ['fix-truck', false],
      ['cool-lava', true],
    ]);
  });

  it('derives from the same goal list the strip shows', () => {
    expect(recapGoals([]).map((goal) => goal.picture)).toEqual(
      QUEST_GOALS.map((goal) => goal.picture),
    );
  });
});