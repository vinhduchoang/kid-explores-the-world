import { render } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

import type { GuideApi, GuideLine, TargetRect, WordEntry } from '../../contract';
import { createMemoryBackend } from '../../storage/backend';
import { createProfileStorage, createSettingsStorage } from '../../storage/namespace';
import { createProfileStore, type ProfileStoreApi } from '../../storage/profileStore';
import { GuideOverlay } from '../GuideOverlay';
import { GuideProvider, useGuide } from '../GuideProvider';
import { createNarrationQueue, type NarrationQueue } from '../NarrationQueue';
import { NarrationProvider } from '../NarrationProvider';
import type { SpeechPort, SpeechUtterance } from '../speech';
import type { WordMomentStore } from '../WordCard';

/**
 * Shared fixtures for the guide UI test files.
 *
 * The providers, the overlay, and the word card all need the same narration
 * stub, speech fake, and isolated profile store; keeping them here stops those
 * three test files from drifting apart.
 */

export const TARGET: TargetRect = { x: 40, y: 60, width: 120, height: 96 };
export const DRAG_DESTINATION: TargetRect = { x: 400, y: 60, width: 120, height: 96 };

export const GUIDE_LINE: GuideLine = {
  display: 'Drag the hot rock.',
  mother: 'Kéo hòn đá nóng.',
  keyWords: ['hot', 'rock'],
};

/** Fake installed voices, one per supported language. */
const voice = (lang: string, name: string): SpeechSynthesisVoice => ({
  default: false,
  lang,
  localService: true,
  name,
  voiceURI: name,
});

export const ENGLISH_VOICE = voice('en-US', 'Samantha');
export const VIETNAMESE_VOICE = voice('vi-VN', 'Linh');

export type FakeSpeech = { port: SpeechPort; utterances: SpeechUtterance[] };

/** A speech port that records utterances and resolves each one immediately. */
export const createFakeSpeech = (
  voices: readonly SpeechSynthesisVoice[] = [ENGLISH_VOICE, VIETNAMESE_VOICE],
): FakeSpeech => {
  const utterances: SpeechUtterance[] = [];
  return {
    utterances,
    port: {
      getVoices: () => [...voices],
      onVoicesChanged: () => () => undefined,
      speak: (utterance) => {
        utterances.push(utterance);
        return Promise.resolve();
      },
      cancel: () => undefined,
    },
  };
};

/** The real queue over the fake speech port, speaking the default en/vi pair. */
export const createRealQueue = (speech: FakeSpeech): NarrationQueue =>
  createNarrationQueue({
    speech: speech.port,
    getLanguages: () => ({ display: 'en', mother: 'vi' }),
  });

export type NarrationStub = NarrationQueue & {
  sayLine: Mock<NarrationQueue['sayLine']>;
  sayWord: Mock<NarrationQueue['sayWord']>;
  replayLastDisplay: Mock<NarrationQueue['replayLastDisplay']>;
  cancel: Mock<NarrationQueue['cancel']>;
  speakSegments: Mock<NarrationQueue['speakSegments']>;
};

/** A narration queue whose every method is an observable spy. */
export const createNarrationStub = (): NarrationStub => ({
  sayLine: vi.fn<NarrationQueue['sayLine']>(async () => undefined),
  sayWord: vi.fn<NarrationQueue['sayWord']>(async () => undefined),
  replayLastDisplay: vi.fn<NarrationQueue['replayLastDisplay']>(),
  cancel: vi.fn<NarrationQueue['cancel']>(),
  speakSegments: vi.fn<NarrationQueue['speakSegments']>(async () => undefined),
});

export type WordCardHarness = { store: ProfileStoreApi; profile: WordMomentStore };

/** An isolated profile store plus the one word-moment action the card needs. */
export const createWordCardHarness = (): WordCardHarness => {
  const backend = createMemoryBackend();
  const store = createProfileStore({
    profileStorage: createProfileStorage(backend),
    settingsStorage: createSettingsStorage(backend),
  });
  return {
    store,
    profile: {
      recordExposure: (wordId, type, at) => store.getState().recordExposure(wordId, type, at),
    },
  };
};

export type GuideTreeHarness = {
  guide: GuideApi;
  queue: NarrationStub;
  unmount: () => void;
};

/**
 * Renders the real provider composition used by the shell: narration, guide,
 * the shared overlay, and a probe that captures the guide API.
 */
export const renderGuideTree = (
  options: {
    queue?: NarrationStub;
    profile?: WordMomentStore;
    lexicon?: readonly WordEntry[];
  } = {},
): GuideTreeHarness => {
  const queue = options.queue ?? createNarrationStub();
  let guide: GuideApi | undefined;

  const Probe = (): null => {
    guide = useGuide();
    return null;
  };

  const { unmount } = render(
    <NarrationProvider queue={queue}>
      <GuideProvider profile={options.profile} lexicon={options.lexicon}>
        <Probe />
        <GuideOverlay />
      </GuideProvider>
    </NarrationProvider>,
  );

  if (!guide) {
    throw new Error('The guide provider did not mount.');
  }

  return { guide, queue, unmount };
};