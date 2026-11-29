/**
 * Stateless voice selection for narration (BR-12, CK-13).
 *
 * The best installed voice is picked per language at speak time; the choice is
 * never persisted, so a changed device or voice list is picked up immediately.
 */

/** macOS novelty voices make sound effects, not readable narration. */
const NOVELTY_VOICE_NAMES = new Set([
  'albert', 'bad news', 'bahh', 'bells', 'boing', 'bubbles', 'cellos', 'good news',
  'jester', 'jester 2', 'organ', 'superstar', 'trinoids', 'whisper', 'wobble', 'zarvox',
]);

/** Android reports tags like `vi_VN`; BCP-47 uses a hyphen. */
const normalizeTag = (tag: string): string => tag.trim().replace(/_/g, '-').toLowerCase();

/** The language part of a tag, e.g. `vi` for `vi-VN`. */
const primarySubtag = (tag: string): string => normalizeTag(tag).split('-')[0] ?? '';

/** eSpeak and novelty voices are installed but unsuitable for narration. */
const isReadableVoice = (voice: SpeechSynthesisVoice): boolean => {
  const descriptor = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  return !descriptor.includes('espeak') && !NOVELTY_VOICE_NAMES.has(voice.name.toLowerCase());
};

/** Prefers an on-device voice, then any candidate; empty input yields undefined. */
const preferLocal = (voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined =>
  voices.find((voice) => voice.localService) ?? voices.at(0);

/**
 * Picks the best installed voice for a language: exact locale first
 * (`vi-VN`), then any voice for the same primary language (`vi`), preferring
 * an on-device voice within each tier. Selection is stateless, so no choice is
 * ever persisted (BR-12, CK-13).
 */
export const selectVoice = (
  voices: readonly SpeechSynthesisVoice[],
  lang: string,
): SpeechSynthesisVoice | undefined => {
  const requested = normalizeTag(lang);
  const readable = voices.filter(isReadableVoice);

  const exact = readable.filter((voice) => normalizeTag(voice.lang) === requested);
  if (exact.length > 0) {
    return preferLocal(exact);
  }

  const language = primarySubtag(requested);
  if (language === '') {
    return undefined;
  }

  return preferLocal(readable.filter((voice) => primarySubtag(voice.lang) === language));
};