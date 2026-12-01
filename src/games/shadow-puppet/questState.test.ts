import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { SHADOW_LINES } from './content/lines';
import {
  currentGoal,
  QUEST_GOALS,
  recapGoals,
  stampsFor,
  type QuestProgress,
} from './questState';
import { SHADOW_STEPS } from './content';
import { afterMissionOne, afterMissionTwo, afterShow } from './__fixtures__/storyFixtures';
import { createStoryState } from './storyMachine';

/**
 * The quest strip and resume recap derivation (TC-SHADOW-17; BR-SHADOW-04;
 * HR-20). The strip and the recap share one goal list and one stamp rule, so
 * these cases pin both surfaces without a canvas or a Phaser import (CK-14).
 */

/** The stamped flags a recap shows for one progress state. */
const recapFlags = (state: QuestProgress): boolean[] =>
  recapGoals(stampsFor(state)).map((goal) => goal.stamped);

describe('the quest goals describe the three-mission story', () => {
  it('lists three picture goals in mission order', () => {
    expect(QUEST_GOALS.map((goal) => goal.mission)).toEqual([1, 2, 3]);
    expect(QUEST_GOALS.map((goal) => goal.id)).toEqual([
      'blank-screen',
      'puppet-rack',
      'moons-bow',
    ]);
  });

  it('gives every goal its own picture and no goal a letter', () => {
    const pictures = QUEST_GOALS.map((goal) => goal.picture);

    expect(pictures).toEqual(['screen', 'rack', 'bell']);
    expect(new Set(pictures).size).toBe(QUEST_GOALS.length);
  });

  it('resolves every goal line in the authored narration', () => {
    for (const goal of QUEST_GOALS) {
      const line = SHADOW_LINES[goal.lineId];

      expect(line, goal.id).toBeDefined();
      expect(line.display.trim(), `${goal.id}.display`).not.toBe('');
      expect(line.mother.trim(), `${goal.id}.mother`).not.toBe('');
    }
  });

  it('re-speaks the authored mission goal lines from the authored steps', () => {
    const recapStep = SHADOW_STEPS.find((step) => step.id === 'recap');

    expect(recapStep?.lineId).toBe('recapContinue');
    expect(QUEST_GOALS.map((goal) => goal.lineId)).toEqual([
      'm1Intro',
      'm2Intro',
      'm3DetentGoal',
    ]);
  });
});

describe('stamps follow the committed missions', () => {
  it('starts a fresh run with no stamp', () => {
    expect(stampsFor(createStoryState())).toEqual([]);
  });

  it('stamps goal 1 after the first mission commit', () => {
    const state = afterMissionOne();

    expect(state.missionsDone).toEqual([1]);
    expect(stampsFor(state)).toEqual([1]);
  });

  it('stamps goals 1 and 2 after mission 2 completes', () => {
    expect(stampsFor(afterMissionTwo())).toEqual([1, 2]);
  });

  it('stamps goal 3 once the show has finished', () => {
    expect(stampsFor(afterShow())).toEqual([1, 2, 3]);
  });

  it('keeps one ordered stamp per goal when the record repeats a mission', () => {
    const repeated: QuestProgress = { missionsDone: [2, 1, 2] };

    expect(stampsFor(repeated)).toEqual([1, 2]);
  });
});

describe('the resume recap derives from the same stamps', () => {
  it('shows three unstamped pictures for a run with no progress', () => {
    expect(recapGoals([]).map((goal) => goal.stamped)).toEqual([false, false, false]);
  });

  it('marks only goal 1 after the first mission commit', () => {
    expect(recapFlags(afterMissionOne())).toEqual([true, false, false]);
  });

  it('marks goals 1 and 2 after mission 2 completes', () => {
    expect(recapFlags(afterMissionTwo())).toEqual([true, true, false]);
  });

  it('marks all three pictures after the celebration', () => {
    expect(recapFlags(afterShow())).toEqual([true, true, true]);
  });

  it('stamps by mission number, not by list position', () => {
    expect(recapGoals([3]).map((goal) => goal.stamped)).toEqual([false, false, true]);
  });

  it('keeps the recap goals identical to the strip goals', () => {
    const recap = recapGoals([1, 2, 3]);

    expect(recap.map((goal) => goal.id)).toEqual(QUEST_GOALS.map((goal) => goal.id));
    expect(recap.map((goal) => goal.mission)).toEqual(QUEST_GOALS.map((goal) => goal.mission));
    expect(recap.map((goal) => goal.picture)).toEqual(QUEST_GOALS.map((goal) => goal.picture));
    expect(recap.map((goal) => goal.lineId)).toEqual(QUEST_GOALS.map((goal) => goal.lineId));
  });
});

describe('the current goal follows the mission in progress', () => {
  it('speaks the blank-screen goal on a fresh run', () => {
    expect(currentGoal(createStoryState()).id).toBe('blank-screen');
  });

  it('speaks the puppet-rack goal after mission 1', () => {
    expect(currentGoal(afterMissionOne()).id).toBe('puppet-rack');
  });

  it('speaks the moons-bow goal after mission 2', () => {
    expect(currentGoal(afterMissionTwo()).id).toBe('moons-bow');
  });

  it('keeps the moons-bow goal during the show and the replay prompt', () => {
    expect(currentGoal(afterShow()).id).toBe('moons-bow');
  });
});

describe('purity of the derivation module', () => {
  it('imports no Phaser, scene, or platform runtime module', () => {
    const source = readFileSync(
      join(process.cwd(), 'src', 'games', 'shadow-puppet', 'questState.ts'),
      'utf8',
    );

    expect(source).not.toMatch(/from\s+'phaser'/);
    expect(source).not.toMatch(/from\s+'[^']*\/scenes\//);
    expect(source).not.toMatch(/from\s+'[^']*platform\/contract/);
  });
});