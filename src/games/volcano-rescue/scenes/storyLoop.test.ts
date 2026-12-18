import { describe, expect, it, vi } from 'vitest';

// The loop composes the dance, whose celebration table imports Phaser's
// scene-shutdown constant; no scene is mounted here, only that constant runs.
vi.mock('phaser', () => ({
  default: { Scenes: { Events: { SHUTDOWN: 'shutdown' } } },
}));

import type { GameHost, GuideStep } from '../../../platform/contract';
import { afterChapterTwo, FULL_RUN, run } from '../__fixtures__/storyFixtures';
import { TARGET_RECTS } from '../content/targets';
import {
  advance,
  createStoryState,
  restoreState,
  type StoryEvent,
  type StoryState,
} from '../storyMachine';
import { toSave, type StorySave } from '../storySave';
import type { RescueStoryKit } from './storyKit';
import { rectCenter } from './targetGeometry';
import { startStoryLoop, type StoryLoopOptions } from './storyLoop';

/**
 * The story loop's resume and replay wiring (BR-RESCUE-11, BR-RESCUE-12).
 *
 * The machine, the dance, and the guide prompt are real; the kit, the host,
 * the recap, and the celebration are structural doubles (the ports-suite
 * pattern), so the loop's own promises are pinned: one recap continue restores
 * the saved run exactly once, and one badge tap restarts the run at chapter 1
 * with the badge kept.
 */

/** One pending guide step whose outcome the test settles. */
const pendingStep = (): GuideStep => {
  let settlement: ((outcome: 'acted' | 'auto' | 'cancelled') => void) | undefined;
  return {
    id: 'pending',
    outcome: new Promise<'acted' | 'auto' | 'cancelled'>((resolve) => {
      settlement = resolve;
    }),
    complete: () => settlement?.('acted'),
    cancel: () => settlement?.('cancelled'),
  };
};

/** A kit double backed by the real machine, recording the loop's orders. */
const createFakeKit = (order: string[]) => {
  let story: StoryState = createStoryState();
  let cancelled = false;
  let restoredSave: StorySave | undefined;
  const applied: StoryEvent[] = [];
  const steps: GuideStep[] = [];
  const inputHandlers = new Map<string, (pointer: { worldX: number; worldY: number }) => void>();
  const restoreSpy = vi.fn((save: StorySave) => {
    restoredSave = save;
    story = restoreState(save);
  });

  const kit = {
    scene: {
      input: {
        on: (
          event: string,
          handler: (pointer: { worldX: number; worldY: number }) => void,
        ) => inputHandlers.set(event, handler),
        off: (
          event: string,
          handler: (pointer: { worldX: number; worldY: number }) => void,
        ) => {
          if (inputHandlers.get(event) === handler) inputHandlers.delete(event);
        },
      },
    },
    getState: () => story,
    restore: restoreSpy,
    apply: async (event: StoryEvent): Promise<StoryState> => {
      order.push(`apply:${event.type}`);
      applied.push(event);
      story = advance(story, event).state;
      // One replay commit ends the run; flipping the cancel stops the loop's
      // while walk after it, making the test finite and observable.
      if (event.type === 'replayStart') cancelled = true;
      return story;
    },
    sayLine: () => Promise.resolve(),
    promptStep: () => {
      const step = pendingStep();
      steps.push(step);
      return step;
    },
    onStateChange: () => () => undefined,
  } as unknown as RescueStoryKit;

  return {
    kit,
    setStory: (next: StoryState) => {
      story = next;
    },
    story: () => story,
    applied: () => applied,
    restoredSave: () => restoredSave,
    steps,
    inputHandlers,
    cancelled: () => cancelled,
  };
};

/** The loop options plus the doubles the assertions read. */
const createLoop = () => {
  const order: string[] = [];
  const fake = createFakeKit(order);
  const storage = {
    get: vi.fn(async (): Promise<unknown> => undefined),
    set: vi.fn(async () => undefined),
    remove: vi.fn(async () => undefined),
    keys: vi.fn(async () => []),
  };
  const host = { storage } as unknown as GameHost;
  const celebration = {
    play: vi.fn(),
    offerReplay: vi.fn(() => order.push('offerReplay')),
    reset: vi.fn(() => order.push('reset')),
  };
  const recap = {
    show: vi.fn(),
    hide: vi.fn(),
    isOpen: () => false,
    picturesVisible: () => false,
  };
  const options: StoryLoopOptions = {
    host,
    kit: fake.kit,
    celebration,
    recap,
    isCancelled: () => fake.cancelled(),
  };

  return { ...fake, options, storage, celebration, recap, order };
};

describe('the resume recap gate', () => {
  it('restores the saved run exactly once per continue press', async () => {
    const saved = toSave(afterChapterTwo(), () => 7);
    const loop = createLoop();
    loop.storage.get.mockReturnValueOnce(Promise.resolve(saved));

    const handle = startStoryLoop(loop.options);

    await vi.waitFor(() => expect(loop.steps).toHaveLength(1));
    expect(loop.recap.show).toHaveBeenCalledTimes(1);
    expect(loop.kit.restore).not.toHaveBeenCalled();

    handle.resumeFromRecap();
    await vi.waitFor(() => expect(loop.kit.restore).toHaveBeenCalledTimes(1));
    expect(loop.restoredSave()).toMatchObject({ chapter: 2, beat: 'ch2-truck-drive' });
    expect(loop.recap.hide).toHaveBeenCalledTimes(1);

    // The gate is spent: a second press (or the step's own late settle) must
    // never restore again, so the run cannot restart twice.
    handle.resumeFromRecap();
    expect(loop.kit.restore).toHaveBeenCalledTimes(1);
    expect(loop.recap.hide).toHaveBeenCalledTimes(1);
  });
});

describe('the replay completion loop', () => {
  it('restarts the run at chapter 1 and keeps the badge', async () => {
    const loop = createLoop();
    loop.setStory(run(createStoryState(), FULL_RUN).state);

    startStoryLoop(loop.options);

    await vi.waitFor(() => expect(loop.steps).toHaveLength(1));
    expect(loop.celebration.offerReplay).toHaveBeenCalledTimes(1);

    const tap = loop.inputHandlers.get('pointerdown');
    expect(tap).toBeDefined();
    const badge = rectCenter(TARGET_RECTS['badge']);
    tap?.({ worldX: badge.x, worldY: badge.y });

    await vi.waitFor(() => expect(loop.applied()).toEqual([{ type: 'replayStart' }]));
    expect(loop.story()).toMatchObject({ chapter: 1, beat: 'ch1-arrival', badgeEarned: true });
    expect(loop.order).toEqual(['offerReplay', 'reset', 'apply:replayStart']);
  });
});