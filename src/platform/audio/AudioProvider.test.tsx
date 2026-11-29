import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createFakeAudioContext } from './__fixtures__/fakeAudioContext';
import { AudioManager } from './AudioManager';
import { AudioProvider, useAudio } from './AudioProvider';

/** A manager whose context never exists, so provider effects only touch spies. */
const createManager = (): AudioManager => {
  const fake = createFakeAudioContext();
  return new AudioManager({ createAudioContext: () => fake.context });
};

describe('AudioProvider', () => {
  it('pushes the prop volumes into the manager', () => {
    const manager = createManager();
    const setMusicVolume = vi.spyOn(manager, 'setMusicVolume');
    const setEffectsVolume = vi.spyOn(manager, 'setEffectsVolume');

    render(
      <AudioProvider manager={manager} musicVolume={0.25} effectsVolume={0.8} screen="hub">
        <span>clubhouse</span>
      </AudioProvider>,
    );

    expect(setMusicVolume).toHaveBeenCalledWith(0.25);
    expect(setEffectsVolume).toHaveBeenCalledWith(0.8);
    expect(screen.getByText('clubhouse')).toBeInTheDocument();
  });

  it('starts the loop on hub entry and stops it on every other screen', () => {
    const manager = createManager();
    const startMusicLoop = vi.spyOn(manager, 'startMusicLoop');
    const stopMusic = vi.spyOn(manager, 'stopMusic');
    const props = { manager, musicVolume: 0.5, effectsVolume: 0.7 };

    const { rerender } = render(
      <AudioProvider {...props} screen="splash">
        <span />
      </AudioProvider>,
    );
    expect(stopMusic).toHaveBeenCalled();

    rerender(
      <AudioProvider {...props} screen="hub">
        <span />
      </AudioProvider>,
    );
    expect(startMusicLoop).toHaveBeenCalledTimes(1);

    rerender(
      <AudioProvider {...props} screen="game">
        <span />
      </AudioProvider>,
    );
    expect(stopMusic.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it('stops the loop when it unmounts', () => {
    const manager = createManager();
    const stopMusic = vi.spyOn(manager, 'stopMusic');
    const { unmount } = render(
      <AudioProvider manager={manager} musicVolume={0.5} effectsVolume={0.7} screen="hub">
        <span />
      </AudioProvider>,
    );
    stopMusic.mockClear();

    unmount();

    expect(stopMusic).toHaveBeenCalledTimes(1);
  });

  it('exposes the same manager to children through useAudio', () => {
    const manager = createManager();

    const Probe = () => {
      const audio = useAudio();
      return <span>{audio.manager === manager ? 'wired' : 'broken'}</span>;
    };
    render(
      <AudioProvider manager={manager} musicVolume={0.5} effectsVolume={0.7} screen="hub">
        <Probe />
      </AudioProvider>,
    );

    expect(screen.getByText('wired')).toBeInTheDocument();
  });

  it('imports neither the settings nor the profile store', () => {
    const source = readFileSync(join(process.cwd(), 'src/platform/audio/AudioProvider.tsx'), 'utf8');

    expect(source).not.toMatch(/settingsStore|profileStore|useSettingsStore|useProfileStore/);
    expect(source).not.toMatch(/from ['"][^'"]*storage[^'"]*['"]/);
  });
});