import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * Feedback tones must never stop play, but a swallowed audio failure still
 * needs development evidence (log-before-swallowing). These tests drive a
 * failing Web Audio context through the real module and pin both the warning
 * and the production silence.
 */

const FAILURE = new Error('audio context closed');

/** A context that constructs but cannot create a node, as a closed one behaves. */
class ClosedAudioContext {
  readonly currentTime = 0;
  readonly state = 'running';
  readonly destination = {};

  createOscillator(): never {
    throw FAILURE;
  }
}

/** A constructor that behaves like a browser refusing to start Web Audio. */
const UnavailableAudioContext = function (): never {
  throw FAILURE;
};

/** Loads a fresh module instance so the cached context never leaks between tests. */
const loadFeedbackTone = async () => {
  vi.resetModules();
  return import('./feedbackTone');
};

const silenceWarnings = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('feedback tone failure logging in development', () => {
  it('warns with the caught error when a tone cannot be played', async () => {
    vi.stubGlobal('AudioContext', ClosedAudioContext);
    const warning = silenceWarnings();
    const { playDropTone } = await loadFeedbackTone();

    expect(() => playDropTone()).not.toThrow();

    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[teach-cog] a feedback tone could not play; play continues.',
    );
    expect(warning.mock.calls[0][1]).toBe(FAILURE);
  });

  it('warns with the caught error when the audio context cannot be created', async () => {
    vi.stubGlobal('AudioContext', UnavailableAudioContext);
    const warning = silenceWarnings();
    const { playLearnTone } = await loadFeedbackTone();

    expect(() => playLearnTone()).not.toThrow();

    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[teach-cog] an audio context could not be created; tones are off.',
    );
    expect(warning.mock.calls[0][1]).toBe(FAILURE);
  });
});

describe('feedback tone failure logging in production', () => {
  it('stays silent when a tone cannot be played', async () => {
    vi.stubEnv('DEV', false);
    vi.stubGlobal('AudioContext', ClosedAudioContext);
    const warning = silenceWarnings();
    const { playDropTone } = await loadFeedbackTone();

    expect(() => playDropTone()).not.toThrow();

    expect(warning).not.toHaveBeenCalled();
  });

  it('stays silent when the audio context cannot be created', async () => {
    vi.stubEnv('DEV', false);
    vi.stubGlobal('AudioContext', UnavailableAudioContext);
    const warning = silenceWarnings();
    const { playLearnTone } = await loadFeedbackTone();

    expect(() => playLearnTone()).not.toThrow();

    expect(warning).not.toHaveBeenCalled();
  });
});