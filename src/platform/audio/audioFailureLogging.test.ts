import { afterEach, describe, expect, it, vi } from 'vitest';

import { createFakeAudioContext } from './__fixtures__/fakeAudioContext';
import { AudioManager } from './AudioManager';
import { MUSIC_LOOP_SECONDS } from './HubMusicLoop';

/**
 * The audio runtime degrades instead of crashing a kid screen (CK-44); these
 * tests pin the development-only evidence that makes a swallowed failure
 * diagnosable, and prove production stays quiet while the fallback holds.
 */

type FakeAudio = ReturnType<typeof createFakeAudioContext>;

/** An unlocked manager that is ready to schedule sound. */
const createUnlockedManager = async (): Promise<{ fake: FakeAudio; manager: AudioManager }> => {
  const fake = createFakeAudioContext();
  const manager = new AudioManager({ createAudioContext: () => fake.context });
  await manager.unlock();
  return { fake, manager };
};

/** Makes node creation fail, as a closed or blocked context would. */
const failNodeCreation = (fake: FakeAudio, failure: Error) =>
  vi.spyOn(fake.context, 'createOscillator').mockImplementation(() => {
    throw failure;
  });

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('audio failure logging in development', () => {
  it('warns with the caught error when a sound effect cannot play', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { fake, manager } = await createUnlockedManager();
    const failure = new Error('context closed');
    failNodeCreation(fake, failure);

    expect(() => manager.playSfx('tap')).not.toThrow();

    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[audio] a sound effect could not play; play continues.',
    );
    expect(warning.mock.calls[0][1]).toBe(failure);
  });

  it('warns when a music bar cannot be scheduled and stops without retrying', async () => {
    vi.useFakeTimers();
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { fake, manager } = await createUnlockedManager();
    const failure = new Error('context closed');
    const createOscillator = failNodeCreation(fake, failure);

    expect(() => manager.startMusicLoop()).not.toThrow();
    vi.advanceTimersByTime(MUSIC_LOOP_SECONDS * 3_000);

    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[audio] a music bar could not be scheduled; the loop stops.',
    );
    expect(warning.mock.calls[0][1]).toBe(failure);
    expect(createOscillator).toHaveBeenCalledTimes(1);
  });
});

describe('audio failure logging in production', () => {
  it('stays silent when a sound effect cannot play while keeping the fallback', async () => {
    vi.stubEnv('DEV', false);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { fake, manager } = await createUnlockedManager();
    failNodeCreation(fake, new Error('context closed'));

    expect(() => manager.playSfx('pop')).not.toThrow();

    expect(warning).not.toHaveBeenCalled();
  });

  it('stays silent when a music bar cannot be scheduled while the loop stops', async () => {
    vi.stubEnv('DEV', false);
    vi.useFakeTimers();
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { fake, manager } = await createUnlockedManager();
    const createOscillator = failNodeCreation(fake, new Error('context closed'));

    expect(() => manager.startMusicLoop()).not.toThrow();
    vi.advanceTimersByTime(MUSIC_LOOP_SECONDS * 3_000);

    expect(warning).not.toHaveBeenCalled();
    expect(createOscillator).toHaveBeenCalledTimes(1);
  });
});