import { fileURLToPath } from 'node:url';

import type { Page } from '@playwright/test';

/**
 * Deterministic Web Speech fake shared by every spec (step 20; CK-13, CK-34).
 *
 * CI has no reliable OS voices, so the fake installs a fixed en-US/vi-VN voice
 * list before any app script runs, resolves every utterance synchronously, and
 * records what was spoken. The page-side fake lives in `speechFake.js` because
 * Playwright injects a path script as plain browser JavaScript; this module is
 * the Node-side setup that hands it the options and registers it. One helper
 * means every spec observes the same voices and the same harness; no spec may
 * ship its own speech stub.
 */

/** How the fake voice list is narrowed for a spec. */
export type SpeechStubOptions = {
  /** Installs no voice for this primary language, forcing the one warning line. */
  withoutVoiceLanguage?: 'en' | 'vi';
};

/** One utterance the fake platform was asked to speak. */
export type SpokenUtterance = {
  text: string;
  lang: string;
  voiceName: string | null;
};

declare global {
  interface Window {
    /** Ordered record of every fake utterance spoken on this page load. */
    __sciencePupsSpeech?: SpokenUtterance[];
    /** Options handed to the fake by the most recent `stubSpeech` call. */
    __sciencePupsSpeechOptions?: SpeechStubOptions;
  }
}

/**
 * Absolute path to the page-side fake; a path script is not transpiled, which
 * is why that file must stay plain browser JavaScript.
 */
const SPEECH_FAKE_PATH = fileURLToPath(new URL('./speechFake.js', import.meta.url));

/**
 * Installs the fake `speechSynthesis` and `SpeechSynthesisUtterance` for every
 * navigation of this page. Call it before `page.goto`.
 *
 * The options travel through a tiny first init script because a path script
 * cannot receive arguments; Playwright evaluates init scripts in registration
 * order, so the fake always finds them.
 */
export const stubSpeech = async (
  page: Page,
  options: SpeechStubOptions = {},
): Promise<void> => {
  await page.addInitScript((settings) => {
    window.__sciencePupsSpeechOptions = settings;
  }, options);
  await page.addInitScript({ path: SPEECH_FAKE_PATH });
};

/** Returns everything the fake platform was asked to speak on this page load. */
export const getSpokenUtterances = async (page: Page): Promise<SpokenUtterance[]> =>
  page.evaluate(() => window.__sciencePupsSpeech ?? []);