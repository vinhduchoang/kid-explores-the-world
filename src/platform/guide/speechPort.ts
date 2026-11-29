/**
 * The injectable speech boundary shared by the narration queue and its browser
 * adapter. The queue speaks only through `SpeechPort`, so it stays free of
 * browser APIs and its tests inject a fake (BR-11, BR-12, CK-13, CK-34).
 */

/** One utterance handed to the port, already resolved to a voice when one exists. */
export type SpeechUtterance = {
  text: string;
  /** BCP-47 tag the utterance is spoken in. */
  lang: string;
  voice?: SpeechSynthesisVoice;
};

/** The injectable speech boundary; the only surface the narration queue uses. */
export type SpeechPort = {
  /** Installed voices, possibly still empty while the platform loads them. */
  getVoices(): SpeechSynthesisVoice[];
  /** Subscribes to late voice loading; returns an unsubscribe function. */
  onVoicesChanged(listener: () => void): () => void;
  /** Speaks one utterance; resolves on its end or a normal cancellation. */
  speak(utterance: SpeechUtterance): Promise<void>;
  cancel(): void;
};

/** Recoverable speech failures, as typed codes instead of platform strings. */
export type SpeechFailureCode =
  | 'not-allowed'
  | 'language-unavailable'
  | 'voice-unavailable'
  | 'synthesis-failed';

/** A speech attempt that failed for a known platform reason. */
export class SpeechFailure extends Error {
  readonly code: SpeechFailureCode;

  constructor(code: SpeechFailureCode, message: string) {
    super(message);
    this.name = 'SpeechFailure';
    this.code = code;
  }
}