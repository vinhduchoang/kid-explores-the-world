import { useCallback, useEffect, useMemo, type JSX, type ReactNode } from 'react';

import type { GuideApi, GuidePrompt, GuideStep, WordEntry } from '../contract';
import { profileStore } from '../storage/profileStore';
import { GuideContext, GuideOverlayContext } from './guideContexts';
import type { GuideScheduler } from './GuideEngine';
import { useNarration } from './NarrationProvider';
import { useGuideOverlayController } from './useGuideOverlayController';
import { useWordMoment } from './useWordMoment';
import { WordCard, type WordMomentStore } from './WordCard';

/**
 * React access to the one guide engine (CK-14, CK-15).
 *
 * The provider creates the engine once, exposes the game-facing `GuideApi`, and
 * publishes the visual state the shell-level `GuideOverlay` reads: bubble line,
 * pulse, ghost hand, and cheer. It also owns the single word-card controller,
 * so `guide.word()` resolves only after the child finds or dismisses the card.
 */

export type { GuideGhostState, GuideOverlayState, GuidePulseState, GuideTarget } from './guideOverlayState';
export { useGuide, useGuideOverlay } from './guideContexts';

export type GuideProviderProps = {
  children: ReactNode;
  /** Test seam: the word-bank action; defaults to the app-wide profile store. */
  profile?: WordMomentStore;
  /** Test seam: the find-it picture pool; defaults to the shared lexicon. */
  lexicon?: readonly WordEntry[];
  /** Test seam: the escalation clock; defaults to the browser timers. */
  scheduler?: GuideScheduler;
};

/** Live view of the app-wide profile store, scoped to the one action the card needs. */
const appWordMomentStore: WordMomentStore = {
  recordExposure: (wordId, type, at) => profileStore.getState().recordExposure(wordId, type, at),
};

/** The engine's only clock; tests inject fake timers through the global timers. */
const browserScheduler: GuideScheduler = {
  setTimeout: (callback, delayMs) => globalThis.setTimeout(callback, delayMs),
  clearTimeout: (timer) => globalThis.clearTimeout(timer),
};

export const GuideProvider = ({
  children,
  profile = appWordMomentStore,
  lexicon,
  scheduler = browserScheduler,
}: GuideProviderProps): JSX.Element => {
  const narration = useNarration();
  const controller = useGuideOverlayController(narration, scheduler);
  const wordMoment = useWordMoment();
  const { engine, rememberPrompt, reset } = controller;
  const { close } = wordMoment;

  // Navigation calls `cancelAll`; unmount can only stop timers, speech, and a
  // pending word moment, because its state is already gone.
  useEffect(
    () => () => {
      engine.cancelAll();
      narration.cancel();
      close();
    },
    [engine, narration, close],
  );

  const prompt = useCallback(
    (guidePrompt: GuidePrompt): GuideStep => {
      rememberPrompt(guidePrompt);
      return engine.prompt(guidePrompt);
    },
    [engine, rememberPrompt],
  );

  const cancelAll = useCallback((): void => {
    engine.cancelAll();
    narration.cancel();
    close();
    reset();
  }, [engine, narration, close, reset]);

  const guide = useMemo<GuideApi>(
    () => ({
      prompt,
      say: (line) => engine.say(line),
      celebrate: () => engine.celebrate(),
      word: wordMoment.word,
      cancelAll,
    }),
    [prompt, engine, wordMoment.word, cancelAll],
  );

  return (
    <GuideContext.Provider value={guide}>
      <GuideOverlayContext.Provider value={controller.model}>
        {children}
        {wordMoment.activeWord ? (
          <WordCard
            key={wordMoment.activeWord.key}
            wordId={wordMoment.activeWord.wordId}
            narration={narration}
            profile={profile}
            lexicon={lexicon}
            onCelebrate={() => engine.celebrate()}
            onResolve={wordMoment.settle}
          />
        ) : null}
      </GuideOverlayContext.Provider>
    </GuideContext.Provider>
  );
};