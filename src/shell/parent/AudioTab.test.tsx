import { fireEvent, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { createMemoryBackend } from '../../platform/storage/backend';
import { createDefaultSettings } from '../../platform/storage/defaults';
import { createSettingsStorage } from '../../platform/storage/namespace';
import { bindSettingsStorage, settingsStore } from '../../platform/storage/settingsStore';
import { AudioTab } from './AudioTab';

/**
 * The Audio tab (CK-18): one slider each for music and effects, persisted
 * through the settings namespace immediately on change.
 */

const bindSettings = (): void => {
  bindSettingsStorage(createSettingsStorage(createMemoryBackend()));
  settingsStore.getState().hydrate(createDefaultSettings());
};

beforeEach(bindSettings);

describe('volume controls', () => {
  it('renders exactly two sliders with the stored volumes', () => {
    const view = render(<AudioTab />);

    expect(view.container.querySelectorAll('input[type="range"]')).toHaveLength(2);
    expect(view.getByTestId('audio-music-volume')).toHaveValue('0.5');
    expect(view.getByTestId('audio-effects-volume')).toHaveValue('0.7');
  });

  it('persists music volume immediately on change', async () => {
    const backend = createMemoryBackend();
    bindSettingsStorage(createSettingsStorage(backend));
    settingsStore.getState().hydrate(createDefaultSettings());
    const view = render(<AudioTab />);

    fireEvent.change(view.getByTestId('audio-music-volume'), { target: { value: '0.25' } });

    await waitFor(() => expect(settingsStore.getState().settings.musicVolume).toBe(0.25));
    await expect(backend.get('settings:musicVolume')).resolves.toBe(0.25);
  });

  it('persists effects volume immediately on change', async () => {
    const backend = createMemoryBackend();
    bindSettingsStorage(createSettingsStorage(backend));
    settingsStore.getState().hydrate(createDefaultSettings());
    const view = render(<AudioTab />);

    fireEvent.change(view.getByTestId('audio-effects-volume'), { target: { value: '0.9' } });

    await waitFor(() => expect(settingsStore.getState().settings.effectsVolume).toBe(0.9));
    await expect(backend.get('settings:effectsVolume')).resolves.toBe(0.9);
  });
});