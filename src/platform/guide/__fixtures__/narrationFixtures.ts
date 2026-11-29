import type { LanguageCode } from '../../contract';
import {
  createNarrationQueue,
  type NarrationQueueOptions,
  type Segment,
} from '../NarrationQueue';
import type { SpeechPort, SpeechUtterance } from '../speech';

/**
 * Shared fixtures for the narration queue and speech adapter tests.
 *
 * Both suites need the same installed voices, fake port, and queue harness;
 * keeping them here stops the two files from drifting apart.
 */

/** Builds one installed voice for a language. */
export const voice = (lang: string, name: string, localService = true): SpeechSynthesisVoice => ({
  default: false,
  lang,
  localService,
  name,
  voiceURI: name,
});

export const ENGLISH = voice('en-US', 'Samantha');
export const VIETNAMESE = voice('vi-VN', 'Linh');

/** A speech port whose utterances resolve at once unless switched to manual mode. */
export const createFakePort = (voices: SpeechSynthesisVoice[] = [ENGLISH, VIETNAMESE]) => {
  const utterances: SpeechUtterance[] = [];
  const events: string[] = [];
  const pending: Array<() => void> = [];
  const failure = new Error('speech failed');
  let manual = false;
  let failing = false;

  const port: SpeechPort = {
    getVoices: () => voices,
    onVoicesChanged: () => () => undefined,
    speak: (utterance) => {
      utterances.push(utterance);
      events.push(`speak:${utterance.text}`);
      if (failing) {
        failing = false;
        return Promise.reject(failure);
      }
      return new Promise<void>((resolve) => {
        if (manual) {
          pending.push(resolve);
        } else {
          resolve();
        }
      });
    },
    cancel: () => pending.splice(0).forEach((resolve) => resolve()),
  };

  return {
    port,
    utterances,
    events,
    failure,
    manual: () => {
      manual = true;
    },
    complete: () => pending.splice(0).forEach((resolve) => resolve()),
    failNext: () => {
      failing = true;
    },
  };
};

export type FakePort = ReturnType<typeof createFakePort>;

export const LANGUAGES = { display: 'en', mother: 'vi' } as const;

/** Builds the real queue over a fake port, speaking the default en/vi pair. */
export const createQueue = (
  fake: FakePort,
  overrides: Partial<Omit<NarrationQueueOptions, 'speech'>> = {},
) => createNarrationQueue({ speech: fake.port, getLanguages: () => LANGUAGES, ...overrides });

/** Lets the queue's microtasks settle before asserting a fire-and-forget speech. */
export const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

export const segment = (text: string, lang: LanguageCode): Segment => ({ text, lang });

export const spoken = (fake: FakePort): Array<{ text: string; lang: string }> =>
  fake.utterances.map(({ text, lang }) => ({ text, lang }));