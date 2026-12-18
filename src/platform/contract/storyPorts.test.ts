import { describe, expect, it, vi } from 'vitest';

import { createHostStoryPorts } from './storyPorts';
import type { DevLog } from './devLogger';
import type { GameHost, GuideLine } from './types';

/**
 * The shared host-port factory's log-before-swallow and delegation discipline
 * (CK-24). Every presentation failure degrades with a development log, the
 * star and save policies are the game's injected callbacks, and the save is
 * awaited exactly once per call.
 */

type LineId = 'open' | 'close';

const LINES: Readonly<Record<LineId, GuideLine>> = {
  open: { display: 'Open.', mother: 'Mở.' },
  close: { display: 'Close.', mother: 'Đóng.' },
};

const createHost = (): GameHost =>
  ({
    guide: {
      say: vi.fn(async () => undefined),
      word: vi.fn(async () => true),
    },
    progress: { awardStar: vi.fn() },
  }) as unknown as GameHost;

const createPolicy = (overrides: Record<string, unknown> = {}) => ({
  host: createHost(),
  lines: LINES,
  log: vi.fn() as unknown as DevLog,
  save: vi.fn(async () => undefined),
  awardStar: vi.fn(),
  isCancelled: () => false,
  ...overrides,
});

describe('presentation failures log in DEV and never break play', () => {
  it('a broken dialogue card still plays the line', async () => {
    const policy = createPolicy({
      onSay: () => {
        throw new Error('card broke');
      },
    });
    const { say } = createHostStoryPorts(policy);

    await expect(say('open')).resolves.toBeUndefined();
    expect(policy.host.guide.say).toHaveBeenCalledWith(LINES.open);
    expect(policy.log).toHaveBeenCalledOnce();
  });

  it('a line the voice engine cannot speak is swallowed with a trace', async () => {
    const policy = createPolicy();
    (policy.host.guide.say as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error('voice down'),
    );
    const { say } = createHostStoryPorts(policy);

    await expect(say('close')).resolves.toBeUndefined();
    expect(policy.log).toHaveBeenCalledOnce();
  });

  it('a word card that cannot open reports false and keeps play going', async () => {
    const policy = createPolicy();
    (policy.host.guide.word as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error('card down'),
    );
    const { ports } = createHostStoryPorts(policy);

    await expect(ports.word('lava')).resolves.toBe(false);
    expect(policy.log).toHaveBeenCalledOnce();
  });

  it('a celebration that cannot play is swallowed with a trace', () => {
    const policy = createPolicy({
      onCelebrate: () => {
        throw new Error('party broke');
      },
    });
    const { ports } = createHostStoryPorts(policy);

    expect(() => ports.celebrate()).not.toThrow();
    expect(policy.log).toHaveBeenCalledOnce();
  });
});

describe('star, save, and cancellation delegation', () => {
  it('delegates the star cap and the save to the injected policies', async () => {
    const policy = createPolicy();
    const { ports } = createHostStoryPorts(policy);

    ports.awardStar();
    await ports.save();

    expect(policy.awardStar).toHaveBeenCalledOnce();
    expect(policy.save).toHaveBeenCalledOnce();
  });

  it('awaits the injected save before the effect settles', async () => {
    let releaseWrite: (() => void) | undefined;
    const policy = createPolicy({
      save: vi.fn(
        () =>
          new Promise<void>((resolve) => {
            releaseWrite = resolve;
          }),
      ),
    });
    const { ports } = createHostStoryPorts(policy);
    let settled = false;
    const saving = ports.save().then(() => {
      settled = true;
    });

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(settled).toBe(false);

    releaseWrite?.();
    await saving;
    expect(settled).toBe(true);
  });

  it('mirrors the mount cancellation in the port set', () => {
    const policy = createPolicy({ isCancelled: () => true });
    const { ports } = createHostStoryPorts(policy);

    expect(ports.isCancelled()).toBe(true);
  });
});

describe('dialogue lifetime', () => {
  it('signals the line end after the speech settles', async () => {
    const policy = createPolicy();
    const onSay = vi.fn();
    const onSayEnd = vi.fn();
    const { say } = createHostStoryPorts({ ...policy, onSay, onSayEnd });

    await say('open');

    expect(onSay).toHaveBeenCalledWith('open');
    expect(onSayEnd).toHaveBeenCalledWith('open');
    expect(onSay.mock.invocationCallOrder[0]).toBeLessThan(
      onSayEnd.mock.invocationCallOrder[0],
    );
  });

  it('signals the end even when the card failed to show', async () => {
    const policy = createPolicy({
      onSay: () => {
        throw new Error('card broke');
      },
    });
    const onSayEnd = vi.fn();
    const { say } = createHostStoryPorts({ ...policy, onSayEnd });

    await expect(say('open')).resolves.toBeUndefined();
    expect(onSayEnd).toHaveBeenCalledWith('open');
  });

  it('signals the end even when the voice line fails', async () => {
    const policy = createPolicy();
    (policy.host.guide.say as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error('voice down'),
    );
    const onSayEnd = vi.fn();
    const { say } = createHostStoryPorts({ ...policy, onSayEnd });

    await expect(say('close')).resolves.toBeUndefined();
    expect(onSayEnd).toHaveBeenCalledWith('close');
  });

  it('a newer line prevents a superseded line from hiding its card', async () => {
    let releaseOpen: (() => void) | undefined;
    const host = createHost();
    (host.guide.say as ReturnType<typeof vi.fn>).mockImplementation(
      (line: GuideLine) =>
        line === LINES.open
          ? new Promise<void>((resolve) => {
              releaseOpen = resolve;
            })
          : Promise.resolve(),
    );
    const onSayEnd = vi.fn();
    const { say } = createHostStoryPorts(createPolicy({ host, onSayEnd }));

    const first = say('open');
    await say('close');
    releaseOpen?.();
    await first;

    expect(onSayEnd).toHaveBeenCalledTimes(1);
    expect(onSayEnd).toHaveBeenCalledWith('close');
  });

  it('swallows a failing end hook and still resolves the line', async () => {
    const policy = createPolicy();
    const { say } = createHostStoryPorts({
      ...policy,
      onSayEnd: () => {
        throw new Error('card stuck');
      },
    });

    await expect(say('open')).resolves.toBeUndefined();
    expect(policy.log).toHaveBeenCalledOnce();
  });
});