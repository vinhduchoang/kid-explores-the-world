import { describe, expect, it, vi } from 'vitest';

// The celebration module registers a shutdown handler with Phaser's constant;
// the authored table and the gate are pure and never touch the runtime.
vi.mock('phaser', () => ({
  default: { Scenes: { Events: { SHUTDOWN: 'shutdown' } } },
}));

import { readRepoFile } from '../../../test/repoFile';
import { stripSourceComments } from '../../../test/typescriptSource';
import { afterRounds } from '../__fixtures__/storyFixtures';
import { CH3_BEATS } from '../storyBeats';
import { advance, type StoryEffect } from '../storyMachine';
import type { RoundCount } from '../storyState';
import {
  CELEBRATION_BEATS,
  celebrationBeatOrder,
  celebrationCuesAt,
  celebrationGateOpen,
} from './celebration';

/**
 * Celebration beat gating (CK-7, BR-RESCUE-14).
 *
 * Every authored ending cue is gated behind the third spray round, the cues map
 * onto the machine's celebration beats in order, and the view never writes a
 * reward — the badge, sticker, and third star are the machine's one-time
 * effects (TC-RESCUE-17), so this scene cannot pay them twice.
 */

const CLOSED_ROUNDS: readonly RoundCount[] = [0, 1, 2];

describe('the celebration gate', () => {
  it('stays closed on the first and second spray rounds', () => {
    for (const roundsDone of CLOSED_ROUNDS) {
      expect(celebrationGateOpen({ roundsDone })).toBe(false);
    }
  });

  it('opens only when all three rounds have stopped the flow', () => {
    expect(celebrationGateOpen({ roundsDone: 3 })).toBe(true);
  });
});

describe('every celebration beat is gated behind round three', () => {
  it('plays no cue for any beat before the third round', () => {
    for (const beat of CELEBRATION_BEATS) {
      for (const roundsDone of CLOSED_ROUNDS) {
        expect(celebrationCuesAt({ roundsDone }, beat.storyBeat), beat.cue).not.toContain(beat.cue);
      }
    }
  });

  it('plays every authored cue once the third round opened the gate', () => {
    for (const beat of CELEBRATION_BEATS) {
      expect(celebrationCuesAt({ roundsDone: 3 }, beat.storyBeat), beat.cue).toContain(beat.cue);
    }
  });
});

describe('the authored beat table', () => {
  it('plays the six ending moments in the design order', () => {
    expect(CELEBRATION_BEATS.map((beat) => beat.cue)).toEqual([
      'party',
      'animals',
      'apology',
      'badge',
      'sticker',
      'star',
    ]);
  });

  it('maps every cue onto the machine celebration beats, in order', () => {
    expect(celebrationBeatOrder()).toEqual([
      'celebration-bread',
      'celebration-animals',
      'celebration-apology',
      'celebration-badge',
    ]);
  });

  it('places every mapped machine beat after the spray and inside chapter 3', () => {
    const order = CH3_BEATS.map((beat) => beat.id);
    const sprayIndex = order.indexOf('ch3-spray');

    for (const beat of CELEBRATION_BEATS) {
      const index = order.indexOf(beat.storyBeat);

      expect(index, beat.cue).toBeGreaterThan(sprayIndex);
      expect(index).toBeLessThanOrEqual(order.indexOf('celebration-badge'));
    }
  });

  it('gives every machine celebration beat at least one cue', () => {
    for (const storyBeat of celebrationBeatOrder()) {
      expect(celebrationCuesAt({ roundsDone: 3 }, storyBeat).length).toBeGreaterThan(0);
    }
  });
});

describe('the completion pays its rewards exactly once', () => {
  it('earns the badge, sticker, and third star once across the whole ending', () => {
    let state = afterRounds(3);
    const effects: StoryEffect[] = [];
    for (let beat = 0; beat < CELEBRATION_BEATS.length; beat += 1) {
      const result = advance(state, { type: 'celebrationBeatDone' });
      effects.push(...result.effects);
      state = result.state;
    }

    expect(state.beat).toBe('complete');
    expect(state.badgeEarned).toBe(true);
    expect(state.stickerEarned).toBe(true);
    expect(effects.filter((effect) => effect.type === 'awardStar')).toEqual([
      { type: 'awardStar', chapter: 3 },
    ]);
    expect(effects.filter((effect) => effect.type === 'celebrate')).toHaveLength(1);
  });
});

describe('the celebration view writes no reward', () => {
  it('never flips the badge or sticker flags and never awards a star', () => {
    const source = stripSourceComments(
      readRepoFile('src/games/volcano-rescue/scenes/celebration.ts'),
    );

    expect(source).not.toMatch(/badgeEarned\s*[:=]/);
    expect(source).not.toMatch(/stickerEarned\s*[:=]/);
    expect(source).not.toMatch(/awardStar/);
  });
});