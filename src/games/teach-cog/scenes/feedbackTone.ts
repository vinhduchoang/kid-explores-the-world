/**
 * Two tiny synthesized feedback tones for the drag and the correction.
 *
 * The extension contract intentionally exposes no audio capability, so a game
 * cannot use the platform `AudioManager` without importing shell internals.
 * This adapter therefore synthesizes two very short original tones inline with
 * the Web Audio API: no files, no samples, no network, and silence (never an
 * exception) when audio is unavailable.
 */

/** One short pitch glide; kept inline so there is no second effect table. */
type Tone = { from: number; to: number; seconds: number };

/** The drop is a soft upward blip; the correction is a longer happy rise. */
const DROP_TONE: Tone = { from: 520, to: 780, seconds: 0.16 };
const LEARN_TONE: Tone = { from: 660, to: 990, seconds: 0.28 };

/** Maximum gain; deliberately quiet for a young child. */
const PEAK_GAIN = 0.08;

let audioContext: AudioContext | null = null;
let audioUnavailable = false;

/** Creates the context on the first gesture, or remembers that it cannot. */
const getAudioContext = (): AudioContext | null => {
  if (audioContext !== null) {
    return audioContext;
  }
  if (audioUnavailable || typeof AudioContext === 'undefined') {
    audioUnavailable = true;
    return null;
  }

  try {
    audioContext = new AudioContext();
    return audioContext;
  } catch (error) {
    audioUnavailable = true;
    if (import.meta.env.DEV) {
      console.warn('[teach-cog] an audio context could not be created; tones are off.', error);
    }
    return null;
  }
};

/** Plays one tone; every browser failure is swallowed so play never stops. */
const playTone = (tone: Tone): void => {
  try {
    const context = getAudioContext();
    if (context === null) {
      return;
    }
    if (context.state === 'suspended') {
      // A suspended context is resumed best-effort: if it stays locked the
      // tone is silent until the next gesture, so play must never stop.
      void context.resume().catch((error: unknown) => {
        if (import.meta.env.DEV) {
          console.warn('[teach-cog] the audio context could not resume.', error);
        }
      });
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const end = context.currentTime + tone.seconds;
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(tone.from, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(tone.to, end);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(PEAK_GAIN, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(end);
  } catch (error) {
    // Audio is feedback, never a requirement: a blocked context stays silent
    // for the child, while development keeps the evidence (log-before-swallowing).
    if (import.meta.env.DEV) {
      console.warn('[teach-cog] a feedback tone could not play; play continues.', error);
    }
  }
};

/** A soft blip for a toy that reached its bin. */
export const playDropTone = (): void => {
  playTone(DROP_TONE);
};

/** A slightly longer rise when Cog learns from the correction. */
export const playLearnTone = (): void => {
  playTone(LEARN_TONE);
};