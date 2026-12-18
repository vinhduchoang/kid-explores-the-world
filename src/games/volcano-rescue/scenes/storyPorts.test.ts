import { afterEach, describe, expect, it, vi } from 'vitest';

import type { GameHost, StorageApi } from '../../../platform/contract';
import { createStoryPorts } from './storyPorts';

/**
 * The host ports' log-before-swallow and save discipline (CK-10, CK-27).
 *
 * Every presentation failure resolves with a development trace, and the save
 * port is the one path to storage: one awaited write per committed `save`
 * effect, never a throw into the caller, and play continues either way.
 */

/** A storage double whose one write can be held open or made to fail. */
const createStorage = (options: { fail?: boolean } = {}) => {
  let releaseWrite: (() => void) | undefined;
  const set = vi.fn(
    () =>
      new Promise<void>((resolve, reject) => {
        if (options.fail === true) {
          reject(new Error('write failed'));
          return;
        }
        releaseWrite = resolve;
      }),
  );

  const storage = {
    get: vi.fn(async () => undefined),
    set,
    remove: vi.fn(async () => undefined),
    keys: vi.fn(async () => []),
  } as unknown as StorageApi;

  return { storage, release: () => releaseWrite?.() };
};

/** A host double whose guide and progress calls can fail on demand. */
const createHost = (storage: StorageApi, overrides: Record<string, unknown> = {}): GameHost =>
  ({
    storage,
    guide: {
      say: vi.fn(async () => undefined),
      word: vi.fn(async () => true),
    },
    progress: { awardStar: vi.fn() },
    ...overrides,
  }) as unknown as GameHost;

const createPortsWith = (host: GameHost, overrides: Record<string, unknown> = {}) =>
  createStoryPorts({
    host,
    getState: () => ({
      chapter: 2,
      zone: 'repair-station',
      beat: 'ch2-assembly',
      parts: [],
      placedParts: {},
      hoseConnected: false,
      tankFull: false,
      roundsDone: 0,
      pumpTaps: 0,
      chaptersDone: [1],
      badgeEarned: false,
      stickerEarned: false,
    }),
    isCancelled: () => false,
    ...overrides,
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('presentation failures log in DEV and never break play', () => {
  it('a broken dialogue card still plays the line', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const host = createHost(createStorage().storage);
    const { say } = createPortsWith(host, {
      onSay: () => {
        throw new Error('card broke');
      },
    });

    await expect(say('cartRide')).resolves.toBeUndefined();
    expect(host.guide.say).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0][0]).toContain('dialogue card');
  });

  it('a line the voice engine cannot speak is swallowed with a trace', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const host = createHost(createStorage().storage);
    (host.guide.say as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('voice down'));
    const { say } = createPortsWith(host);

    await expect(say('ch1Eruption')).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0][0]).toContain('could not be spoken');
  });

  it('a word card that cannot open reports false and keeps play going', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const host = createHost(createStorage().storage);
    (host.guide.word as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('card down'));
    const { ports } = createPortsWith(host);

    await expect(ports.word('lava')).resolves.toBe(false);
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe('rewards and the one awaited save', () => {
  it('caps the star award at the platform maximum of three', () => {
    const host = createHost(createStorage().storage);
    const { ports } = createPortsWith(host);

    ports.awardStar(2);

    expect(host.progress.awardStar).toHaveBeenCalledWith(3);
  });

  it('writes exactly one record per save call and awaits the write', async () => {
    const { storage, release } = createStorage();
    const { ports } = createPortsWith(createHost(storage));
    let settled = false;
    const writing = ports.save().then(() => {
      settled = true;
    });

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(storage.set).toHaveBeenCalledTimes(1);
    expect(settled).toBe(false);

    const [key, record] = (storage.set as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      { v: number },
    ];
    expect(key).toBe('story');
    expect(record.v).toBe(1);

    release();
    await writing;
    expect(settled).toBe(true);
  });

  it('a failed write resolves without throwing and play continues', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { ports } = createPortsWith(createHost(createStorage({ fail: true }).storage));

    // The store's own DEV log reports the failure; the port resolves anyway.
    await expect(ports.save()).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalled();
  });
});

describe('dialogue lifetime forwarding', () => {
  it('forwards the line start and end to the dialogue card callbacks', async () => {
    const host = createHost(createStorage().storage);
    const onSay = vi.fn();
    const onSayEnd = vi.fn();
    const { say } = createPortsWith(host, { onSay, onSayEnd });

    await say('cartRide');

    expect(onSay).toHaveBeenCalledWith('cartRide');
    expect(onSayEnd).toHaveBeenCalledWith('cartRide');
  });
});