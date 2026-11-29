import { afterEach, describe, expect, it, vi } from 'vitest';

import { createFakeAudioContext, lastRampTarget } from './__fixtures__/fakeAudioContext';
import { AudioManager, DUCK_LEVEL } from './AudioManager';
import { MUSIC_LOOP_SECONDS } from './HubMusicLoop';

/** `unlock` creates the effects bus first and the music bus second. */
const EFFECTS_BUS = 0;
const MUSIC_BUS = 1;

/** Builds an unlocked manager over a fake context, optionally with a volume set first. */
const createUnlockedManager = async (musicVolume?: number) => {
  const fake = createFakeAudioContext();
  const manager = new AudioManager({ createAudioContext: () => fake.context });
  if (musicVolume !== undefined) {
    manager.setMusicVolume(musicVolume);
  }
  await manager.unlock();
  return { fake, manager };
};

describe('unlock', () => {
  it('creates one context and resumes it once across repeated calls', async () => {
    const fake = createFakeAudioContext();
    const factory = vi.fn(() => fake.context);
    const manager = new AudioManager({ createAudioContext: factory });

    await manager.unlock();
    await manager.unlock();

    expect(factory).toHaveBeenCalledTimes(1);
    expect(fake.resumeCalls).toBe(1);
    expect(fake.gains).toHaveLength(2);
  });

  it('turns sound off instead of throwing when the context constructor fails', async () => {
    const manager = new AudioManager({
      createAudioContext: () => {
        throw new Error('audio blocked');
      },
    });

    await expect(manager.unlock()).resolves.toBeUndefined();
    expect(() => manager.playSfx('tap')).not.toThrow();
  });

  it('swallows a rejected resume from a blocked browser', async () => {
    const fake = createFakeAudioContext({ resumeError: new Error('not allowed') });
    const manager = new AudioManager({ createAudioContext: () => fake.context });

    await expect(manager.unlock()).resolves.toBeUndefined();
    expect(() => manager.playSfx('pop')).not.toThrow();
  });
});

describe('volumes', () => {
  it('stores volumes set before unlock and applies them once unlocked', async () => {
    const fake = createFakeAudioContext();
    const manager = new AudioManager({ createAudioContext: () => fake.context });
    manager.setMusicVolume(0.3);
    manager.setEffectsVolume(0.8);

    await manager.unlock();

    expect(lastRampTarget(fake.gains[EFFECTS_BUS].gain)).toBeCloseTo(0.8);
    expect(lastRampTarget(fake.gains[MUSIC_BUS].gain)).toBeCloseTo(0.3);
  });

  it('clamps out-of-range volumes into 0..1', async () => {
    const { fake, manager } = await createUnlockedManager();

    manager.setMusicVolume(4);
    manager.setEffectsVolume(-1);

    expect(lastRampTarget(fake.gains[MUSIC_BUS].gain)).toBeCloseTo(1);
    expect(lastRampTarget(fake.gains[EFFECTS_BUS].gain)).toBeCloseTo(0);
  });
});

describe('music ducking', () => {
  it('lowers music by the duck level and restores the configured volume', async () => {
    const { fake, manager } = await createUnlockedManager(0.8);
    const musicGain = fake.gains[MUSIC_BUS].gain;

    manager.duckMusic();
    expect(lastRampTarget(musicGain)).toBeCloseTo(0.8 * DUCK_LEVEL);

    manager.unduck();
    expect(lastRampTarget(musicGain)).toBeCloseTo(0.8);
  });

  it('keeps nested duck/unduck balanced', async () => {
    const { fake, manager } = await createUnlockedManager(0.6);
    const musicGain = fake.gains[MUSIC_BUS].gain;
    const ducked = 0.6 * DUCK_LEVEL;

    manager.duckMusic();
    manager.duckMusic();
    expect(lastRampTarget(musicGain)).toBeCloseTo(ducked);

    manager.unduck();
    expect(lastRampTarget(musicGain)).toBeCloseTo(ducked);

    manager.unduck();
    expect(lastRampTarget(musicGain)).toBeCloseTo(0.6);

    manager.unduck();
    expect(lastRampTarget(musicGain)).toBeCloseTo(0.6);
  });

  it('applies a parent volume change to the ducked level while speaking', async () => {
    const { fake, manager } = await createUnlockedManager(0.6);
    const musicGain = fake.gains[MUSIC_BUS].gain;

    manager.duckMusic();
    manager.setMusicVolume(1);

    expect(lastRampTarget(musicGain)).toBeCloseTo(DUCK_LEVEL);

    manager.unduck();
    expect(lastRampTarget(musicGain)).toBeCloseTo(1);
  });
});

describe('playSfx', () => {
  it('schedules the requested recipe through the effects bus', async () => {
    const { fake, manager } = await createUnlockedManager();
    const effectsBus = fake.gains[EFFECTS_BUS];

    manager.playSfx('cheer');

    expect(fake.oscillators).toHaveLength(4);
    expect(fake.oscillators.every((oscillator) => oscillator.startedAt !== null)).toBe(true);
    expect(fake.gains.slice(2).every((gain) => gain.connectedTo.includes(effectsBus))).toBe(true);
  });

  it('does not throw without a context', () => {
    const manager = new AudioManager();
    expect(() => manager.playSfx('eruption')).not.toThrow();
  });

  it('does not throw or schedule while the context stays suspended', async () => {
    const fake = createFakeAudioContext({ resumeState: 'suspended' });
    const manager = new AudioManager({ createAudioContext: () => fake.context });
    await manager.unlock();

    expect(() => manager.playSfx('rumble')).not.toThrow();
    expect(fake.oscillators).toHaveLength(0);
  });
});

describe('music loop', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('schedules a bar, repeats it, and releases the timer and notes on stop', async () => {
    vi.useFakeTimers();
    const { fake, manager } = await createUnlockedManager();

    manager.startMusicLoop();
    const notesPerBar = fake.oscillators.length;
    expect(notesPerBar).toBeGreaterThan(0);
    expect(vi.getTimerCount()).toBe(1);

    vi.advanceTimersByTime(MUSIC_LOOP_SECONDS * 1000);
    expect(fake.oscillators).toHaveLength(notesPerBar * 2);

    manager.stopMusic();
    expect(vi.getTimerCount()).toBe(0);
    expect(fake.oscillators.every((oscillator) => oscillator.stopCalls >= 1)).toBe(true);

    const notesAfterStop = fake.oscillators.length;
    vi.advanceTimersByTime(MUSIC_LOOP_SECONDS * 3000);
    expect(fake.oscillators).toHaveLength(notesAfterStop);
  });

  it('waits for the splash unlock when started from a suspended context', async () => {
    const fake = createFakeAudioContext();
    const manager = new AudioManager({ createAudioContext: () => fake.context });

    manager.startMusicLoop();
    expect(fake.oscillators).toHaveLength(0);

    await manager.unlock();
    expect(fake.oscillators.length).toBeGreaterThan(0);
  });
});