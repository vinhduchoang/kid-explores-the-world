/**
 * Page-side Web Speech fake for the E2E suite (step 20; CK-13, CK-34).
 *
 * CI has no reliable OS voices, so this script installs a fixed en-US/vi-VN
 * voice list before any app script runs, resolves every utterance
 * synchronously, and records what was spoken on `window.__sciencePupsSpeech`.
 *
 * It is registered with `page.addInitScript({ path })`, so it must stay plain
 * browser JavaScript: no imports, no TypeScript syntax, no Node APIs. The
 * Node-side `stubSpeech` helper passes its options through
 * `window.__sciencePupsSpeechOptions` immediately before this script runs.
 */

/**
 * The fake voice list; every spec observes these same two voices.
 *
 * The list is a function rather than a top-level constant so re-registering
 * this init script on the same page re-executes it without a lexical
 * redeclaration error.
 */
function fakeVoices() {
  return [
    { name: 'Test English', lang: 'en-US', voiceURI: 'test-en-US', localService: true, default: true },
    { name: 'Test Vietnamese', lang: 'vi-VN', voiceURI: 'test-vi-VN', localService: true, default: false },
  ];
}

/**
 * Narrows the fake voice list for a spec.
 *
 * @param {{ withoutVoiceLanguage?: 'en' | 'vi' }} settings
 * @returns {Array<Record<string, unknown>>} the voices the platform should report
 */
function selectFakeVoices(settings) {
  return fakeVoices().filter(
    (voice) =>
      settings.withoutVoiceLanguage === undefined ||
      !voice.lang.toLowerCase().startsWith(settings.withoutVoiceLanguage),
  );
}

/**
 * Builds the minimum utterance surface `browserSpeechPort` uses.
 *
 * The class is created inside a function so every install gets fresh listener
 * state without emitting anything TypeScript-specific into the browser.
 */
function createFakeUtteranceClass() {
  return class FakeUtterance {
    text;
    lang = 'en';
    rate = 1;
    pitch = 1;
    volume = 1;
    voice = null;
    listeners = new Map();

    constructor(text = '') {
      this.text = text;
    }

    addEventListener(type, listener) {
      const listeners = this.listeners.get(type) ?? [];
      listeners.push(listener);
      this.listeners.set(type, listeners);
    }

    removeEventListener(type, listener) {
      const remaining = (this.listeners.get(type) ?? []).filter((entry) => entry !== listener);
      this.listeners.set(type, remaining);
    }

    emit(type) {
      for (const listener of this.listeners.get(type) ?? []) {
        listener(new Event(type));
      }
    }
  };
}

/**
 * Builds the fake `speechSynthesis`, recording every utterance it speaks.
 *
 * @param {Array<Record<string, unknown>>} voices
 * @param {Array<{ text: string, lang: string, voiceName: string | null }>} spoken
 */
function createFakeSynthesis(voices, spoken) {
  const voiceChangeListeners = [];
  const synthesis = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices: () => voices,
    speak: (utterance) => {
      spoken.push({
        text: utterance.text,
        lang: utterance.lang,
        voiceName: utterance.voice?.name ?? null,
      });
      window.__sciencePupsSpeech = spoken;
      synthesis.speaking = true;
      setTimeout(() => {
        utterance.emit('start');
        utterance.emit('end');
        synthesis.speaking = false;
      }, 0);
    },
    cancel: () => {
      synthesis.speaking = false;
    },
    pause: () => undefined,
    resume: () => undefined,
    addEventListener: (type, listener) => {
      if (type === 'voiceschanged') {
        voiceChangeListeners.push(listener);
      }
    },
    removeEventListener: (type, listener) => {
      if (type !== 'voiceschanged') {
        return;
      }
      const index = voiceChangeListeners.indexOf(listener);
      if (index >= 0) {
        voiceChangeListeners.splice(index, 1);
      }
    },
    dispatchEvent: () => true,
  };
  return synthesis;
}

/**
 * Defines a page global, falling back to assignment when the platform property
 * refuses redefinition.
 *
 * A fallback assignment that is itself refused fails the spec loudly instead of
 * silently leaving production speech in place.
 */
function definePageProperty(target, name, value) {
  try {
    Object.defineProperty(target, name, { configurable: true, value });
  } catch (error) {
    console.warn(
      `[e2e] the speech stub could not redefine "${name}"; falling back to assignment.`,
      error,
    );
    target[name] = value;
  }
}

// Install once per document, after the options script registered by
// `stubSpeech` has run.
(() => {
  const settings = window.__sciencePupsSpeechOptions ?? {};
  const spoken = [];
  window.__sciencePupsSpeech = spoken;

  const FakeUtterance = createFakeUtteranceClass();
  definePageProperty(
    window,
    'speechSynthesis',
    createFakeSynthesis(selectFakeVoices(settings), spoken),
  );
  definePageProperty(window, 'SpeechSynthesisUtterance', FakeUtterance);
})();