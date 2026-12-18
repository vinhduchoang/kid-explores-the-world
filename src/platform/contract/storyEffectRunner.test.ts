import { describe, expect, it, vi } from 'vitest';

import { runStoryEffectList, type StoryEffectHandlers } from './storyEffectRunner';

/**
 * The shared effect runner's loop, cancellation policy, and one-awaited-save
 * discipline (CK-24). The games' own dispatcher suites stay the behaviour pins
 * through their typed adapters; this suite pins the seam itself with a
 * synthetic vocabulary.
 */

type SyntheticEffect =
  | { type: 'say'; lineId: string }
  | { type: 'word'; wordId: string }
  | { type: 'awardStar'; chapter: number }
  | { type: 'save' }
  | { type: 'celebrate' };

const createHarness = (cancelled: boolean = false) => {
  const calls: string[] = [];
  const handlers: StoryEffectHandlers<SyntheticEffect> = {
    say: async ({ lineId }) => {
      calls.push(`say:${lineId}`);
    },
    word: async ({ wordId }) => {
      calls.push(`word:${wordId}`);
      return true;
    },
    awardStar: ({ chapter }) => {
      calls.push(`star:${chapter}`);
    },
    save: async () => {
      calls.push('save');
    },
    celebrate: () => {
      calls.push('celebrate');
    },
    isCancelled: () => cancelled,
  };

  return { calls, handlers };
};

describe('runStoryEffectList order', () => {
  it('dispatches a full effect list in authored order', async () => {
    const { calls, handlers } = createHarness();

    await runStoryEffectList(
      [
        { type: 'say', lineId: 'err' },
        { type: 'word', wordId: 'lava' },
        { type: 'awardStar', chapter: 1 },
        { type: 'save' },
        { type: 'celebrate' },
      ],
      handlers,
    );

    expect(calls).toEqual(['say:err', 'word:lava', 'star:1', 'save', 'celebrate']);
  });

  it('skips the presentation effects once the mount is cancelled', async () => {
    const { calls, handlers } = createHarness(true);

    await runStoryEffectList(
      [
        { type: 'say', lineId: 'err' },
        { type: 'word', wordId: 'lava' },
        { type: 'awardStar', chapter: 2 },
        { type: 'save' },
        { type: 'celebrate' },
      ],
      handlers,
    );

    // Consequences of a committed action still run; presentation never does.
    expect(calls).toEqual(['star:2', 'save']);
  });

  it('awaits each save once, in order, before the next effect', async () => {
    const order: string[] = [];
    let releaseFirst: (() => void) | undefined;
    const { handlers } = createHarness();
    handlers.save = vi.fn(async () => {
      if (order.length === 0) {
        await new Promise<void>((resolve) => {
          releaseFirst = resolve;
        });
      }
      order.push('save');
    });

    const run = runStoryEffectList([{ type: 'save' }, { type: 'save' }], handlers);
    await new Promise((resolve) => setTimeout(resolve, 0));
    // The first write is still in flight; the second cannot have started.
    expect(order).toEqual([]);

    releaseFirst?.();
    await run;

    expect(order).toEqual(['save', 'save']);
    expect(handlers.save).toHaveBeenCalledTimes(2);
  });

  it('throws on an effect the vocabulary does not know', async () => {
    const { handlers } = createHarness();

    await expect(
      runStoryEffectList([{ type: 'flush' } as unknown as SyntheticEffect], handlers),
    ).rejects.toThrow('unhandled story effect: flush');
  });
});