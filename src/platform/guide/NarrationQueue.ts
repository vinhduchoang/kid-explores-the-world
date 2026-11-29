/**
 * The app's single narration queue (BR-11, BR-12, CK-13, CK-34): ordered
 * segments over an injected `SpeechPort`, authoritative cancellation through a
 * generation token, and music ducking that ends on every exit path. The queue
 * renders nothing: a missing voice only signals `onVoiceUnavailable`, so both
 * written languages stay on screen untouched.
 */

import type { GuideLine, LanguageCode, NarrationApi } from '../contract';
import { getWord } from '../content/lexicon';
import { selectVoice, type SpeechPort, type SpeechUtterance } from './speech';

/** One spoken piece: text plus the language whose voice should say it. */
export type Segment = { text: string; lang: LanguageCode };

/** The display/mother language mapping, read from settings at speak time. */
export type LanguagePair = { display: LanguageCode; mother: LanguageCode };

/** Extra context for one sequence; `label` becomes the replay sentence. */
export type SpeakOptions = { label?: string };

export type NarrationQueueOptions = {
  speech: SpeechPort;
  getLanguages(): LanguagePair;
  /** Injected helper builder; step 13 maps its display/mother roles to both language codes. */
  buildHelper?: (line: GuideLine) => Segment[];
  onDuckStart?: () => void;
  onDuckEnd?: () => void;
  /** Called once per language per session when no installed voice matches. */
  onVoiceUnavailable?: (language: LanguageCode) => void;
};

/** The queue surface: the contract narration API plus ordered segment speech. */
export type NarrationQueue = NarrationApi & {
  speakSegments(segments: readonly Segment[], options?: SpeakOptions): Promise<void>;
};

/** Per-instance state; the helpers below keep every function small. */
type Runtime = NarrationQueueOptions & {
  generation: number;
  ducking: boolean;
  warnedLanguages: Set<LanguageCode>;
  lastDisplay: string | null;
};

/** Starts ducking at most once per sequence. */
const beginDucking = (runtime: Runtime): void => {
  if (runtime.ducking) {
    return;
  }
  runtime.ducking = true;
  runtime.onDuckStart?.();
};

/** Ends ducking at most once; a no-op when nothing is ducked. */
const endDucking = (runtime: Runtime): void => {
  if (!runtime.ducking) {
    return;
  }
  runtime.ducking = false;
  runtime.onDuckEnd?.();
};

/** Makes earlier sequences stale, stops the port, and clears ducking. */
const cancel = (runtime: Runtime): void => {
  runtime.generation += 1;
  runtime.speech.cancel();
  endDucking(runtime);
};

/** Emits the one warning a language may raise in this session. */
const reportMissingVoice = (runtime: Runtime, language: LanguageCode): void => {
  if (runtime.warnedLanguages.has(language)) {
    return;
  }
  runtime.warnedLanguages.add(language);
  runtime.onVoiceUnavailable?.(language);
};

/**
 * Resolves what to speak for one segment, or `null` when its language must be
 * skipped. An empty voice list means "still loading", not "missing": the
 * browser picks a default voice and no warning is raised.
 */
const resolveUtterance = (runtime: Runtime, segment: Segment): SpeechUtterance | null => {
  if (segment.text.trim() === '') {
    return null;
  }
  const voices = runtime.speech.getVoices();
  if (voices.length === 0) {
    return { text: segment.text, lang: segment.lang };
  }

  const voice = selectVoice(voices, segment.lang);
  if (!voice) {
    reportMissingVoice(runtime, segment.lang);
    return null;
  }

  return { text: segment.text, lang: segment.lang, voice };
};

/** Speaks each segment until the sequence ends or the token goes stale. */
const speakSegmentsInOrder = async (
  runtime: Runtime,
  token: number,
  segments: readonly Segment[],
): Promise<void> => {
  for (const segment of segments) {
    if (token !== runtime.generation) {
      return;
    }
    const utterance = resolveUtterance(runtime, segment);
    if (utterance === null) {
      continue;
    }
    beginDucking(runtime);
    await runtime.speech.speak(utterance);
  }
};

/** Cancels the old sequence, then speaks the segments; ducking ends on every exit path. */
const speakSegments = async (
  runtime: Runtime,
  segments: readonly Segment[],
  options: SpeakOptions = {},
): Promise<void> => {
  cancel(runtime);
  const token = runtime.generation;
  if (options.label !== undefined) {
    runtime.lastDisplay = options.label;
  }

  try {
    await speakSegmentsInOrder(runtime, token, segments);
  } catch (error) {
    // Speech is best effort: a failed utterance must never interrupt play, and
    // both written languages stay visible (CK-44).
    if (import.meta.env.DEV) {
      console.warn('[narration] a segment failed; play continues.', error);
    }
  } finally {
    if (token === runtime.generation) {
      endDucking(runtime);
    }
  }
};

/** Speaks a line through the injected helper builder, or mother-only. */
const sayLine = async (runtime: Runtime, line: GuideLine): Promise<void> => {
  const languages = runtime.getLanguages();
  const segments = runtime.buildHelper
    ? runtime.buildHelper(line)
    : [{ text: line.mother, lang: languages.mother }];

  await speakSegments(runtime, segments, { label: line.display });
};

/** Speaks one word in both roles: display first, then mother. */
const sayWord = async (runtime: Runtime, wordId: string): Promise<void> => {
  const word = getWord(wordId);
  if (!word) {
    return;
  }

  const languages = runtime.getLanguages();
  await speakSegments(runtime, [
    { text: word.display, lang: languages.display },
    { text: word.mother, lang: languages.mother },
  ]);
};

/** Repeats the last full display sentence; silent before any line (CK-11). */
const replayLastDisplay = (runtime: Runtime): void => {
  if (runtime.lastDisplay === null) {
    return;
  }
  const languages = runtime.getLanguages();
  void speakSegments(runtime, [{ text: runtime.lastDisplay, lang: languages.display }]);
};

/** Creates the queue; the port, language getter, and helper builder are injected. */
export const createNarrationQueue = (options: NarrationQueueOptions): NarrationQueue => {
  const runtime: Runtime = {
    ...options,
    generation: 0,
    ducking: false,
    warnedLanguages: new Set<LanguageCode>(),
    lastDisplay: null,
  };

  return {
    speakSegments: (segments, speakOptions) => speakSegments(runtime, segments, speakOptions),
    sayLine: (line) => sayLine(runtime, line),
    sayWord: (wordId) => sayWord(runtime, wordId),
    replayLastDisplay: () => replayLastDisplay(runtime),
    cancel: () => cancel(runtime),
  };
};