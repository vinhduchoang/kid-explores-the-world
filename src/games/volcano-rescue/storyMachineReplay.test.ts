import { describe, expect, it } from 'vitest';

import { FULL_RUN, run, starChapters } from './__fixtures__/storyFixtures';
import { advance, createStoryState, replay, restoreState } from './storyMachine';
import { toSave } from './storySave';

/**
 * Replay and star semantics (CK-12, BR-RESCUE-12).
 *
 * Replay clears the run — chapter 1, no parts, round 0 — while the badge and
 * the sticker stay, and a full replay awards at most three stars at one
 * award per chapter because the machine emits each chapter star exactly
 * once and the platform profile caps the total.
 */

describe('replay', () => {
  it('clears the run and keeps the badge and sticker', () => {
    const finished = run(createStoryState(), FULL_RUN).state;
    expect(finished).toMatchObject({ chapter: 3, beat: 'complete', badgeEarned: true, stickerEarned: true });

    const replayed = replay(finished);
    expect(replayed).toEqual({ ...createStoryState(), badgeEarned: true, stickerEarned: true });
  });

  it('restarts only at the complete beat', () => {
    const midRun = run(createStoryState(), FULL_RUN.slice(0, 8)).state;

    expect(advance(midRun, { type: 'replayStart' })).toEqual({ state: midRun, effects: [] });
    const finished = run(createStoryState(), FULL_RUN).state;
    expect(advance(finished, { type: 'replayStart' }).state).toMatchObject({
      ...createStoryState(),
      badgeEarned: true,
      stickerEarned: true,
    });
  });

  it('keeps the replay state saveable exactly like a fresh run plus rewards', () => {
    const finished = run(createStoryState(), FULL_RUN).state;
    const replayed = advance(finished, { type: 'replayStart' }).state;

    expect(toSave(replayed, () => 5)).toEqual({
      ...toSave(createStoryState(), () => 5),
      badgeEarned: true,
      stickerEarned: true,
    });
  });

  it('commits the restart with one save so a replay-then-quit resumes at chapter 1', () => {
    const finished = run(createStoryState(), FULL_RUN).state;
    const restarted = advance(finished, { type: 'replayStart' });

    expect(restarted.state).toEqual({
      ...createStoryState(),
      badgeEarned: true,
      stickerEarned: true,
    });
    expect(restarted.effects).toEqual([{ type: 'save' }]);

    // The write the scene commits from this effect restores the fresh
    // chapter-1 run — not the pre-replay `complete` beat.
    expect(restoreState(toSave(restarted.state, () => 5))).toEqual(restarted.state);
  });
});

describe('star semantics', () => {
  it('awards exactly three stars, one per chapter, across a full run', () => {
    const { effects } = run(createStoryState(), FULL_RUN);

    expect(starChapters(effects)).toEqual([1, 2, 3]);
    expect(new Set(starChapters(effects)).size).toBe(3);
  });

  it('awards the chapter star only at its chapter closing commit', () => {
    const chapterOne = run(createStoryState(), FULL_RUN.slice(0, 5));

    expect(starChapters(chapterOne.effects)).toEqual([1]);
    // The chapters between award nothing extra mid-run.
    const midRun = run(createStoryState(), FULL_RUN.slice(0, 18));
    expect(starChapters(midRun.effects)).toEqual([1, 2]);
  });

  it('keeps the star count faithful on a replay run too', () => {
    const finished = run(createStoryState(), FULL_RUN).state;
    const replayed = advance(finished, { type: 'replayStart' }).state;

    const secondRun = run(replayed, FULL_RUN);
    expect(starChapters(secondRun.effects)).toEqual([1, 2, 3]);
    // The machine never emits more than one star per chapter per run: the
    // profile's cap of three stays the only ceiling in play.
    expect(secondRun.state.badgeEarned).toBe(true);
  });
});