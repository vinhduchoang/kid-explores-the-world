import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type JSX,
  type ReactNode,
} from 'react';

import type { GuideLine, LanguageCode, NarrationApi } from '../contract';
import { WORD_BANK } from '../content/lexicon';
import { settingsStore, type SettingsStoreApi } from '../storage/settingsStore';
import { buildHelperLine, type HelperSegment } from './helperLine';
import {
  createNarrationQueue,
  type LanguagePair,
  type NarrationQueue,
  type Segment,
} from './NarrationQueue';
import { createBrowserSpeechPort, warmUp, type SpeechPort } from './speech';

/**
 * React access to the one narration queue (BR-11, BR-12, CK-13, CK-34).
 *
 * The provider wires the queue to the browser speech port, reads the two
 * language settings at speak time, maps helper roles to those languages, ducks
 * music through the injected audio hooks, and forwards a missing-voice event to
 * the settings store so the Language tab can show its one warning line.
 */

/** The music hooks narration needs; `AppProviders` passes `useAudio()` values. */
export type NarrationDucking = {
  duck: () => void;
  unduck: () => void;
};

/** Everything any screen can reach through `useNarration()`. */
export type NarrationContextValue = NarrationApi & {
  /** The app's speech port, so the splash tap can warm it before the first line. */
  speech: SpeechPort;
  /** Speaks one silent utterance from the splash tap (iOS audio unlock). */
  warmUp: () => void;
};

export type NarrationProviderProps = {
  children: ReactNode;
  /** Test seam: a prebuilt queue; the provider then only exposes it. */
  queue?: NarrationQueue;
  /** Test seam: the speech port; defaults to the browser adapter. */
  speech?: SpeechPort;
  /** Test seam: the settings store; defaults to the app-wide store. */
  settings?: SettingsStoreApi;
  /** Ducking hooks; omitted outside an audio provider, which stays silent-safe. */
  audio?: NarrationDucking;
};

const NarrationContext = createContext<NarrationContextValue | null>(null);

/** The display/mother roles exactly as the settings store currently defines them. */
const readLanguages = (settings: SettingsStoreApi): LanguagePair => {
  const { displayLanguage, motherLanguage } = settings.getState().settings;
  return { display: displayLanguage, mother: motherLanguage };
};

/** The language code currently filling one helper role. */
const roleLanguage = (role: HelperSegment['lang'], languages: LanguagePair): LanguageCode =>
  role === 'display' ? languages.display : languages.mother;

/** Turns the helper sentence into queue segments with concrete language codes. */
const buildHelperSegments = (line: GuideLine, settings: SettingsStoreApi): Segment[] => {
  const languages = readLanguages(settings);
  return buildHelperLine(line, WORD_BANK).segments.map((segment) => ({
    text: segment.text,
    lang: roleLanguage(segment.lang, languages),
  }));
};

/**
 * Owns one narration queue per provider mount. The queue is created once, so a
 * re-render never duplicates speech; unmount cancels any queued utterance.
 */
export const NarrationProvider = ({
  children,
  queue,
  speech,
  settings = settingsStore,
  audio,
}: NarrationProviderProps): JSX.Element => {
  const [speechPort] = useState<SpeechPort>(() => speech ?? createBrowserSpeechPort());
  const [queueInstance] = useState<NarrationQueue>(
    () =>
      queue ??
      createNarrationQueue({
        speech: speechPort,
        getLanguages: () => readLanguages(settings),
        buildHelper: (line) => buildHelperSegments(line, settings),
        onDuckStart: () => audio?.duck(),
        onDuckEnd: () => audio?.unduck(),
        onVoiceUnavailable: (language) => settings.getState().setVoiceWarning(language),
      }),
  );

  useEffect(() => () => queueInstance.cancel(), [queueInstance]);

  const value = useMemo<NarrationContextValue>(
    () => ({
      sayLine: queueInstance.sayLine,
      sayWord: queueInstance.sayWord,
      replayLastDisplay: queueInstance.replayLastDisplay,
      cancel: queueInstance.cancel,
      speech: speechPort,
      warmUp: () => warmUp(speechPort),
    }),
    [queueInstance, speechPort],
  );

  return <NarrationContext.Provider value={value}>{children}</NarrationContext.Provider>;
};

/** Reads the narration context; a missing provider is a wiring bug, not a kid state. */
export const useNarration = (): NarrationContextValue => {
  const value = useContext(NarrationContext);
  if (!value) {
    throw new Error('useNarration must be used inside NarrationProvider.');
  }
  return value;
};