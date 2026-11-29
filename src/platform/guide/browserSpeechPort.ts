/**
 * The browser speech adapter: `window.speechSynthesis` behind the `SpeechPort`
 * boundary, including late voice loading, normal-cancel handling, and typed
 * failure mapping. This is the app's only runtime browser speech API surface.
 */

import {
  SpeechFailure,
  type SpeechFailureCode,
  type SpeechPort,
  type SpeechUtterance,
} from './speechPort';

/** How often the port re-checks an empty voice list while the platform loads it. */
const VOICE_POLL_INTERVAL_MS = 250;

/** Two seconds of polling covers the first-call race without a long-lived timer. */
const VOICE_POLL_ATTEMPTS = 8;

/**
 * Watches one synthesis object's voice list: an empty list starts a short
 * poll, and `voiceschanged` (or a successful poll) notifies every subscriber.
 */
const createVoiceWatcher = (synthesis: SpeechSynthesis): ((listener: () => void) => () => void) => {
  const listeners = new Set<() => void>();
  let pollTimer: ReturnType<typeof setTimeout> | undefined;
  let pollAttempts = 0;

  const notify = (): void => {
    for (const listener of listeners) {
      listener();
    }
  };

  const stopPolling = (): void => {
    if (pollTimer === undefined) {
      return;
    }
    clearTimeout(pollTimer);
    pollTimer = undefined;
  };

  const pollForVoices = (): void => {
    if (synthesis.getVoices().length > 0) {
      stopPolling();
      notify();
      return;
    }
    if (pollAttempts >= VOICE_POLL_ATTEMPTS) {
      stopPolling();
      return;
    }
    pollAttempts += 1;
    pollTimer = setTimeout(pollForVoices, VOICE_POLL_INTERVAL_MS);
  };

  synthesis.addEventListener('voiceschanged', notify);

  if (synthesis.getVoices().length === 0) {
    pollForVoices();
  }

  return (listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
};

/** Maps platform error strings to the app's typed failure codes. */
const toFailureCode = (reason: string): SpeechFailureCode => {
  switch (reason) {
    case 'not-allowed':
    case 'language-unavailable':
    case 'voice-unavailable':
    case 'synthesis-failed':
      return reason;
    default:
      return 'synthesis-failed';
  }
};

/** Speaks one utterance through the platform, settling on end or cancel. */
const speakWithSynthesis = (
  synthesis: SpeechSynthesis,
  utterance: SpeechUtterance,
): Promise<void> =>
  new Promise<void>((resolve, reject) => {
    const spoken = new SpeechSynthesisUtterance(utterance.text);
    spoken.lang = utterance.lang;
    if (utterance.voice) {
      spoken.voice = utterance.voice;
    }

    spoken.addEventListener('end', () => resolve());
    spoken.addEventListener('error', (event) => {
      // Browsers report an explicit cancel as an error event; it is normal.
      if (event.error === 'canceled' || event.error === 'interrupted') {
        resolve();
        return;
      }
      reject(new SpeechFailure(toFailureCode(event.error), `Speech failed: ${event.error}`));
    });

    try {
      synthesis.speak(spoken);
    } catch (error) {
      reject(new SpeechFailure('synthesis-failed', `Speech failed: ${String(error)}`));
    }
  });

/** A silent port for platforms without speech synthesis; narration never crashes. */
const createSilentSpeechPort = (): SpeechPort => ({
  getVoices: () => [],
  onVoicesChanged: () => () => undefined,
  speak: () => Promise.resolve(),
  cancel: () => undefined,
});

/** Speaks through `window.speechSynthesis`, polling briefly for late voices. */
export const createBrowserSpeechPort = (): SpeechPort => {
  const synthesis: SpeechSynthesis | undefined =
    typeof window === 'undefined' ? undefined : window.speechSynthesis;

  if (!synthesis) {
    return createSilentSpeechPort();
  }

  return {
    getVoices: () => synthesis.getVoices(),
    onVoicesChanged: createVoiceWatcher(synthesis),
    speak: (utterance) => speakWithSynthesis(synthesis, utterance),
    cancel: () => synthesis.cancel(),
  };
};