import { describe, expect, it } from 'vitest';

import {
  afterMissionOne,
  afterMissionTwo,
  afterShow,
  FULL_RUN,
  run,
  starMissions,
} from './__fixtures__/storyFixtures';
import { createStoryState, replay, restoreState } from './storyMachine';
import { toSave } from './storySave';

/**
 * Replay, restore, and the save cadence (TC-SHADOW-05, 09, 32; HR-6, HR-8).
 *
 * Replay clears only the run; the badge and the profile stars live outside the
 * machine. A restored record reconstructs the exact beat and placements, and a
 * full run proves one save per committed action and one star per mission.
 */

describe('replay keeps the badge and resets the run', () => {
  it('clears the run fields while keeping badgeEarned', () => {
    const restarted = replay(afterShow());

    expect(restarted).toEqual({
      mission: 1,
      beat: 'ready',
      lamp: 'floor',
      placed: {},
      detents: {},
      missionsDone: [],
      badgeEarned: true,
      wordsSpoken: [],
    });
  });

  it('emits one save when the celebration replay starts the story again', () => {
    const result = run(afterShow(), [{ type: 'replayStart' }]);

    expect(result.effects).toEqual([{ type: 'save' }]);
    expect(result.state.mission).toBe(1);
    expect(result.state.badgeEarned).toBe(true);
  });

  it('re-earns exactly three stars on a full replay after a parent star reset', () => {
    const first = run(createStoryState(), FULL_RUN);
    const second = run(replay(first.state), FULL_RUN);

    expect(starMissions(first.effects)).toEqual([1, 2, 3]);
    expect(starMissions(second.effects)).toEqual([1, 2, 3]);
  });

  it('saves on every committing action of a full run', () => {
    const { effects } = run(createStoryState(), FULL_RUN);
    const saves = effects.filter((effect) => effect.type === 'save');
    // The two rack-exit events teach the puppet word but commit no state.
    const committingEvents = FULL_RUN.length - 2;

    expect(saves).toHaveLength(committingEvents);
  });
});

describe('restoreState reconstructs a saved run', () => {
  it('round-trips the exact mission 2 beat and placements', () => {
    const state = afterMissionTwo();

    expect(restoreState(toSave(state, () => 123))).toEqual(state);
  });

  it('restores a mid-mission-3 beat with its detents', () => {
    const state = run(afterMissionTwo(), [
      { type: 'detentChanged', puppet: 'moon', detent: 'near-lamp' },
    ]).state;
    const restored = restoreState(toSave(state, () => 123));

    expect(restored.beat).toBe('m3-detents');
    expect(restored.detents).toEqual({ moon: 'near-lamp', bird: 'middle', rabbit: 'middle' });
  });

  it('falls back to the mission start when the saved beat belongs elsewhere', () => {
    const save = { ...toSave(afterMissionOne(), () => 1), beat: 'm1-lamp' };

    expect(restoreState(save).beat).toBe('m2-rack');
  });

  it('detaches the restored state from the saved record', () => {
    const save = toSave(afterMissionTwo(), () => 1);
    const restored = restoreState(save);
    save.placed.rabbit = 'top';
    save.missionsDone.push(3);

    expect(restored.placed.rabbit).toBe('bottom');
    expect(restored.missionsDone).toEqual([1, 2]);
  });
});