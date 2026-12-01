import { describe, expect, it, vi } from 'vitest';

import { runStoryEffects, type StoryEffectPorts } from './storyEffectDispatch';
import type { StoryEffect } from './storyEffects';

/**
 * The kit's effect dispatch discipline (TC-SHADOW-04/05; HR-5; HR-6).
 *
 * One machine `save` effect must perform exactly one awaited save, a skipped
 * word card must not block play, and navigation must still persist progress.
 */

type HarnessOptions = {
  cancelled?: boolean;
  wordFound?: boolean;
  saveGate?: Promise<void>;
};

/** Records every port call in dispatch order. */
const createHarness = (options: HarnessOptions = {}): { calls: string[]; ports: StoryEffectPorts } => {
  const calls: string[] = [];
  const ports: StoryEffectPorts = {
    say: async (lineId) => {
      calls.push(`say:${lineId}`);
    },
    word: async (wordId) => {
      calls.push(`word:${wordId}`);
      return options.wordFound ?? false;
    },
    awardStar: (mission) => {
      calls.push(`star:${mission}`);
    },
    save: async () => {
      calls.push('save');
      await options.saveGate;
    },
    celebrate: () => {
      calls.push('celebrate');
    },
    isCancelled: () => options.cancelled ?? false,
  };
  return { calls, ports };
};

const MISSION_ONE_EFFECTS: readonly StoryEffect[] = [
  { type: 'say', lineId: 'wordLight' },
  { type: 'word', wordId: 'light' },
  { type: 'awardStar', mission: 1 },
  { type: 'save' },
];

describe('effect dispatch order', () => {
  it('dispatches the typed effects in order and saves once', async () => {
    const { calls, ports } = createHarness();

    await runStoryEffects(MISSION_ONE_EFFECTS, ports);

    expect(calls).toEqual(['say:wordLight', 'word:light', 'star:1', 'save']);
  });

  it('continues after a skipped word card so the commit still persists', async () => {
    const { calls, ports } = createHarness({ wordFound: false });

    await runStoryEffects(MISSION_ONE_EFFECTS, ports);

    expect(calls).toEqual(['say:wordLight', 'word:light', 'star:1', 'save']);
  });

  it('saves only when the machine emits the save effect', async () => {
    const { calls, ports } = createHarness();

    await runStoryEffects(MISSION_ONE_EFFECTS.filter((effect) => effect.type !== 'save'), ports);

    expect(calls).toEqual(['say:wordLight', 'word:light', 'star:1']);
  });
});

describe('cancellation policy', () => {
  it('skips narration and celebration but keeps the star and the save', async () => {
    const { calls, ports } = createHarness({ cancelled: true });
    const effects: readonly StoryEffect[] = [
      ...MISSION_ONE_EFFECTS,
      { type: 'celebrate' },
    ];

    await runStoryEffects(effects, ports);

    expect(calls).toEqual(['star:1', 'save']);
  });

  it('plays the celebration when the mount is still live', async () => {
    const { calls, ports } = createHarness();

    await runStoryEffects([{ type: 'celebrate' }], ports);

    expect(calls).toEqual(['celebrate']);
  });
});

describe('save timing', () => {
  it('awaits the save before the effect list settles', async () => {
    let release!: () => void;
    const saveGate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const { calls, ports } = createHarness({ saveGate });
    let settled = false;
    const run = runStoryEffects([{ type: 'save' }], ports).then(() => {
      settled = true;
    });

    await vi.waitFor(() => expect(calls).toEqual(['save']));
    expect(settled).toBe(false);

    release();
    await run;
    expect(settled).toBe(true);
  });
});