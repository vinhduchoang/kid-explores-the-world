import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createMemoryBackend } from '../storage/backend';
import { createDefaultSettings } from '../storage/defaults';
import { createSettingsStorage } from '../storage/namespace';
import { createSettingsStore } from '../storage/settingsStore';
import type { SettingsStoreApi } from '../storage/settingsStore';
import { ENGLISH_VOICE, GUIDE_LINE, createFakeSpeech } from './__fixtures__/guideUiFixtures';
import {
  NarrationProvider,
  useNarration,
  type NarrationContextValue,
  type NarrationProviderProps,
} from './NarrationProvider';

/** Renders the provider and captures the context value it exposes. */
const renderNarration = (props: Partial<NarrationProviderProps> = {}): NarrationContextValue => {
  let value: NarrationContextValue | undefined;

  const Probe = (): null => {
    value = useNarration();
    return null;
  };

  render(
    <NarrationProvider {...props}>
      <Probe />
    </NarrationProvider>,
  );

  if (!value) {
    throw new Error('The narration provider did not mount.');
  }
  return value;
};

/** An isolated settings store with the default en/vi pair hydrated. */
const createSettingsHarness = (): SettingsStoreApi => {
  const store = createSettingsStore(createSettingsStorage(createMemoryBackend()));
  store.getState().hydrate(createDefaultSettings());
  return store;
};

const spoken = (speech: ReturnType<typeof createFakeSpeech>) =>
  speech.utterances.map(({ text, lang }) => ({ text, lang }));

describe('NarrationProvider', () => {
  it('speaks the mother sentence then display key words in their role languages', async () => {
    const speech = createFakeSpeech();
    const narration = renderNarration({ speech: speech.port });

    await narration.sayLine(GUIDE_LINE);

    expect(spoken(speech)).toEqual([
      { text: GUIDE_LINE.mother, lang: 'vi' },
      { text: 'hot, rock', lang: 'en' },
    ]);
  });

  it('maps the helper roles to the languages currently filling each role', async () => {
    const settings = createSettingsHarness();
    settings.getState().hydrate({
      ...createDefaultSettings(),
      displayLanguage: 'vi',
      motherLanguage: 'en',
    });
    const speech = createFakeSpeech();
    const narration = renderNarration({ speech: speech.port, settings });

    await narration.sayLine(GUIDE_LINE);

    expect(spoken(speech)).toEqual([
      { text: GUIDE_LINE.mother, lang: 'en' },
      { text: 'hot, rock', lang: 'vi' },
    ]);
  });

  it('ducks music around a spoken sequence through the injected audio hooks', async () => {
    const speech = createFakeSpeech();
    const duck = vi.fn();
    const unduck = vi.fn();
    const narration = renderNarration({ speech: speech.port, audio: { duck, unduck } });

    await narration.sayLine(GUIDE_LINE);

    expect(duck).toHaveBeenCalledTimes(1);
    expect(unduck).toHaveBeenCalledTimes(1);
    expect(duck.mock.invocationCallOrder[0]).toBeLessThan(
      unduck.mock.invocationCallOrder[0] ?? Infinity,
    );
  });

  it('sets the one voice warning on the settings store when a language voice is missing', async () => {
    const settings = createSettingsHarness();
    const setVoiceWarning = vi.spyOn(settings.getState(), 'setVoiceWarning');
    const speech = createFakeSpeech([ENGLISH_VOICE]);
    const narration = renderNarration({ speech: speech.port, settings });

    await narration.sayLine(GUIDE_LINE);
    await narration.sayLine(GUIDE_LINE);

    expect(setVoiceWarning).toHaveBeenCalledTimes(1);
    expect(setVoiceWarning).toHaveBeenCalledWith('vi');
    expect(settings.getState().voiceWarning).toBe('vi');
    // The available language keeps speaking on every line, and the screens still
    // render both texts, so a missing voice never blanks a line (CK-13).
    expect(spoken(speech)).toEqual([
      { text: 'hot, rock', lang: 'en' },
      { text: 'hot, rock', lang: 'en' },
    ]);
  });

  it('warms up the exposed speech port once for the splash tap', async () => {
    const speech = createFakeSpeech();
    const narration = renderNarration({ speech: speech.port });

    narration.warmUp();
    narration.warmUp();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(narration.speech).toBe(speech.port);
    expect(speech.utterances).toHaveLength(1);
    expect(speech.utterances[0]?.text.trim()).toBe('');
  });
});