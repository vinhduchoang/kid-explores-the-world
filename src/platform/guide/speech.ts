/**
 * The public speech surface for narration (BR-11, BR-12, CK-13, CK-34).
 *
 * Consumers import from this module only. The port contract, voice selection,
 * and the browser adapter live in focused sibling modules; this module is the
 * app's single public speech entry point and owns the iOS warm-up.
 */

import type { SpeechPort } from './speechPort';

export type { SpeechFailureCode, SpeechPort, SpeechUtterance } from './speechPort';
export { SpeechFailure } from './speechPort';
export { selectVoice } from './voiceSelection';
export { createBrowserSpeechPort } from './browserSpeechPort';

/** Ports already unlocked, so the silent utterance is spoken exactly once each. */
const warmedPorts = new WeakSet<SpeechPort>();

/**
 * Speaks one silent utterance from the splash tap, which is what iOS Safari
 * requires before later speech is allowed. Best effort: a failure is logged in
 * development and never interrupts the tap.
 */
export const warmUp = (speech: SpeechPort): void => {
  if (warmedPorts.has(speech)) {
    return;
  }
  warmedPorts.add(speech);
  void speech.speak({ text: ' ', lang: 'en' }).catch((error: unknown) => {
    if (import.meta.env.DEV) {
      console.warn('[speech] the warm-up utterance failed; later speech may stay locked.', error);
    }
  });
};