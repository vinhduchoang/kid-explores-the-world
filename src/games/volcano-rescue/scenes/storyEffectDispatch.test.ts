import { describe, expect, it, vi } from 'vitest';

import type { StoryEffect } from '../storyEffects';
import { runStoryEffects, type StoryEffectPorts } from './storyEffectDispatch';

/**
 * The effect dispatcher's no-fail and one-save discipline (CK-10, CK-27).
 *
 * The dispatcher is the story kit's pure half: it imports no Phaser, so the
 * order, the cancellation skips, the always-run consequences, and the exactly
 * one awaited save per machine `save` effect are pinned without a canvas.
 */

/** A ports double that records every call in order. */
const createPorts = (overrides: Partial<StoryEffectPorts> = {}) => {
  const calls: string[] = [];
  const ports: StoryEffectPorts = {
    say: vi.fn(async () => {
      calls.push('say');
    }),
    word: vi.fn(async () => {
      calls.push('word');
      return true;
    }),
    awardStar: vi.fn(() => {
      calls.push('awardStar');
    }),
    save: vi.fn(async () => {
      calls.push('save');
    }),
    celebrate: vi.fn(() => {
      calls.push('celebrate');
    }),
    isCancelled: () => false,
    ...overrides,
  };

  return { ports, calls };
};

describe('runStoryEffects order and cancellation', () => {
  it('dispatches a full effect list in authored order', async () => {
    const { ports, calls } = createPorts();
    const effects: StoryEffect[] = [
      { type: 'say', lineId: 'cartRide' },
      { type: 'word', wordId: 'lava' },
      { type: 'awardStar', chapter: 1 },
      { type: 'save' },
      { type: 'celebrate' },
    ];

    await runStoryEffects(effects, ports);

    expect(calls).toEqual(['say', 'word', 'awardStar', 'save', 'celebrate']);
    expect(ports.word).toHaveBeenCalledWith('lava');
    expect(ports.awardStar).toHaveBeenCalledWith(1);
  });

  it('skips the presentation effects once the mount is cancelled', async () => {
    const { ports, calls } = createPorts({ isCancelled: () => true });
    const effects: StoryEffect[] = [
      { type: 'say', lineId: 'ch3Stop' },
      { type: 'word', wordId: 'cool' },
      { type: 'awardStar', chapter: 3 },
      { type: 'save' },
      { type: 'celebrate' },
    ];

    await runStoryEffects(effects, ports);

    // Consequences of a committed action still run; presentation never does.
    expect(calls).toEqual(['awardStar', 'save']);
  });

  it('never blocks the save on a skipped word card', async () => {
    const { ports, calls } = createPorts({
      word: vi.fn(async () => false),
    });

    await runStoryEffects(
      [
        { type: 'word', wordId: 'steam' },
        { type: 'save' },
      ],
      ports,
    );

    expect(ports.word).toHaveBeenCalledWith('steam');
    expect(calls).toEqual(['save']);
  });
});

describe('exactly one awaited save per committed action', () => {
  it('awaits each save effect once, in order, before the next effect', async () => {
    const order: string[] = [];
    let releaseFirst: (() => void) | undefined;
    const { ports } = createPorts({
      save: vi.fn(async () => {
        if (order.length === 0) {
          await new Promise<void>((resolve) => {
            releaseFirst = resolve;
          });
        }
        order.push('save');
      }),
    });

    const run = runStoryEffects([{ type: 'save' }, { type: 'save' }], ports);
    await new Promise((resolve) => setTimeout(resolve, 0));
    // The first write is still in flight; the second cannot have started.
    expect(order).toEqual([]);

    releaseFirst?.();
    await run;

    expect(order).toEqual(['save', 'save']);
    expect(ports.save).toHaveBeenCalledTimes(2);
  });

  it('rejects a fake per-tick save: a second save effect never sneaks past', async () => {
    // The static owner test guards the commit path; this pins the dispatcher's
    // one-await contract so an extra machine save effect is counted, not lost.
    const { ports } = createPorts();

    await runStoryEffects([{ type: 'save' }], ports);

    expect(ports.save).toHaveBeenCalledTimes(1);
  });
});