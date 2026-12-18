import { describe, expect, it } from 'vitest';

import {
  FULL_RUN,
  aiming,
  afterRounds,
  run,
  spokenWords,
} from './__fixtures__/storyFixtures';
import { advance, createStoryState } from './storyMachine';

/**
 * Mission beats: the word moments at their authored actions (CK-8), the
 * celebration gating behind the third round (CK-7, BR-RESCUE-14), and the
 * badge/sticker once-per-completion writes (BR-RESCUE-12).
 */

describe('the six word moments fire at their authored actions', () => {
  it('fires lava at the flow appearance, then never again', () => {
    const full = run(createStoryState(), [
      { type: 'ongTamTalked' },
      { type: 'mountainTapped' },
    ]);
    expect(spokenWords(full.effects)).toEqual(['lava']);

    const repeat = advance(full.state, { type: 'mountainTapped' });
    expect(repeat.state).toBe(full.state);
    expect(spokenWords(repeat.effects)).toEqual([]);
  });

  it('fires hose at the tower connection, then pump at the first pump cycle', () => {
    // All four parts placed: the hose step waits; connecting fires `hose`.
    const readyForHose = run(createStoryState(), FULL_WORD_EVIDENCE.slice(0, 13)).state;
    expect(readyForHose.beat).toBe('ch2-hose');
    const hose = advance(readyForHose, { type: 'hoseConnected' });
    expect(spokenWords(hose.effects)).toEqual(['hose']);

    // The tank fills, then the first pump cycle fires `pump` exactly once.
    const filled = advance(hose.state, { type: 'tankFilled' });
    expect(spokenWords(filled.effects)).toEqual([]);
    const pump = advance(filled.state, { type: 'pumpCycled' });
    expect(spokenWords(pump.effects)).toEqual(['pump']);

    const driving = advance(pump.state, { type: 'truckDriveStarted' });
    expect(spokenWords(driving.effects)).toEqual(['wheel']);
  });

  it('fires steam and cool at the first spray only, never on later rounds', () => {
    const firstSpray = advance(aiming(), { type: 'sprayCompleted' });
    expect(spokenWords(firstSpray.effects)).toEqual(['steam', 'cool']);

    const refilled = run(firstSpray.state, [
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
    ]).state;
    const secondSpray = advance(refilled, { type: 'sprayCompleted' });
    expect(spokenWords(secondSpray.effects)).toEqual([]);
  });

  it('opens each of the six cards exactly once across the whole run', () => {
    const full = run(createStoryState(), FULL_WORD_EVIDENCE);
    expect(spokenWords(full.effects)).toEqual(['lava', 'hose', 'pump', 'wheel', 'steam', 'cool']);

    const counts = new Map<string, number>();
    for (const wordId of spokenWords(full.effects)) {
      counts.set(wordId, (counts.get(wordId) ?? 0) + 1);
    }
    // CK-38: exactly six, each fired once (CK-8).
    expect(Object.fromEntries(counts)).toEqual({
      lava: 1,
      hose: 1,
      pump: 1,
      wheel: 1,
      steam: 1,
      cool: 1,
    });
  });
});

describe('the celebration stays gated behind the third round', () => {
  it('never celebrates or badges on the first spray round', () => {
    const firstSpray = advance(aiming(), { type: 'sprayCompleted' });
    expect(firstSpray.state).toMatchObject({ roundsDone: 1, tankFull: false, beat: 'ch3-spray' });
    expect(firstSpray.state.badgeEarned).toBe(false);
    expect(firstSpray.state.stickerEarned).toBe(false);
    for (const effect of firstSpray.effects) {
      expect(effect.type).not.toBe('celebrate');
      expect(effect).not.toMatchObject({ type: 'awardStar', chapter: 3 });
    }
  });

  it('keeps the celebration closed after the second round too', () => {
    const refilled = run(afterRounds(1), [
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
    ]).state;
    const secondSpray = advance(refilled, { type: 'sprayCompleted' });
    expect(secondSpray.state).toMatchObject({ roundsDone: 2, beat: 'ch3-spray' });
    expect(secondSpray.state.badgeEarned).toBe(false);
    expect(secondSpray.effects.some((effect) => effect.type === 'celebrate')).toBe(false);
    expect(secondSpray.effects).not.toEqual(
      expect.arrayContaining([{ type: 'awardStar', chapter: 3 }]),
    );
  });

  it('changes nothing when the spray is held with an empty tank', () => {
    const empty = afterRounds(1);
    expect(empty.tankFull).toBe(false);
    expect(advance(empty, { type: 'sprayCompleted' })).toEqual({ state: empty, effects: [] });
  });

  it('opens each celebration beat only behind the third round', () => {
    const celebrationBeatDone = { type: 'celebrationBeatDone' } as const;

    // No celebration beat exists before the flow stops.
    const aimState = aiming();
    expect(advance(aimState, celebrationBeatDone)).toEqual({ state: aimState, effects: [] });
    const afterTwo = afterRounds(2);
    expect(advance(afterTwo, celebrationBeatDone).state).toEqual(afterTwo);

    // Refill, then the third round stops the flow; the celebration walks in
    // authored order, with the badge still closed until its own beat.
    const readyForThird = run(afterTwo, [
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
    ]).state;
    const stopped = advance(readyForThird, { type: 'sprayCompleted' });
    expect(stopped.state).toMatchObject({ roundsDone: 3, beat: 'celebration-bread' });
    expect(stopped.effects.some((effect) => effect.type === 'say' && effect.lineId === 'ch3Stop')).toBe(
      true,
    );

    const animals = advance(stopped.state, celebrationBeatDone);
    expect(animals.state.beat).toBe('celebration-animals');
    const apology = advance(animals.state, celebrationBeatDone);
    expect(apology.state.beat).toBe('celebration-apology');
    expect(apology.state.badgeEarned).toBe(false);
  });

  it('earns the badge, the sticker, the third star, and the celebrate once', () => {
    const celebrationBeatDone = { type: 'celebrationBeatDone' } as const;
    const readyForThird = run(afterRounds(2), [
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
      { type: 'pumpTapped' },
    ]).state;
    const stopped = advance(readyForThird, { type: 'sprayCompleted' });
    const animals = advance(stopped.state, celebrationBeatDone);
    const apology = advance(animals.state, celebrationBeatDone);
    const badge = advance(apology.state, celebrationBeatDone);

    expect(badge.state.beat).toBe('celebration-badge');
    expect(badge.state).toMatchObject({
      badgeEarned: true,
      stickerEarned: true,
      chaptersDone: [1, 2, 3],
    });
    expect(badge.effects).toEqual(
      expect.arrayContaining([
        { type: 'say', lineId: 'celebrationBadge' },
        { type: 'celebrate' },
        { type: 'awardStar', chapter: 3 },
      ]),
    );

    const complete = advance(badge.state, celebrationBeatDone);
    expect(complete.state.beat).toBe('complete');
  });
});

/**
 * The shared full run up to and including the first spray — the prefix that
 * carries every authored word moment — used as the word-moment evidence.
 */
const FULL_WORD_EVIDENCE = FULL_RUN.slice(0, 19);