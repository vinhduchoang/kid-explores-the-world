import { useEffect, useRef, useState, type JSX } from 'react';

import type { NarrationApi, WordEntry, WordExposure } from '../contract';
import { WORD_ENTRIES, getWord } from '../content/lexicon';
import { selectFindItChoices } from './findItChoices';
import { WordCardFace } from './WordCardFace';

/**
 * The word-moment card (BR-13, CK-15).
 *
 * One picture with the display word large and the mother word beneath; tapping
 * the card plays both pronunciations; a 2-3 picture find-it check follows. A
 * wrong picture shakes and re-says the word but never removes progress and
 * never closes the card. The correct picture records `found` (which is what
 * enters the Word Garden), cheers, and closes. Skip is always available and
 * never records `found`, so there is no dead end.
 */

/** The narration a word moment uses; cancellation stops a pronunciation on skip. */
export type WordCardNarration = Pick<NarrationApi, 'sayWord' | 'cancel'>;

/** The one profile action a word moment needs: append an exposure event. */
export type WordMomentStore = {
  recordExposure: (wordId: string, type: WordExposure['type'], at?: number) => Promise<void>;
};

export type WordCardProps = {
  wordId: string;
  narration: WordCardNarration;
  profile: WordMomentStore;
  /** Picture pool for the find-it check; defaults to the shared lexicon. */
  lexicon?: readonly WordEntry[];
  /** Settles the moment; true only after the correct picture is found. */
  onResolve: (found: boolean) => void;
  /** Plays the success cheer just before a successful card closes. */
  onCelebrate?: () => void;
};

/** Runs a best-effort side effect; speech or storage failure never blocks play. */
const runQuietly = (action: () => Promise<unknown>): void => {
  void action().catch((error: unknown) => {
    // Production stays silent; development keeps the evidence for a failed write or pronunciation.
    if (import.meta.env.DEV) {
      console.warn('[guide] A best-effort word-card action failed; play continues.', error);
    }
  });
};

/**
 * Records the one `heard` exposure per opening.
 *
 * The ref guard also absorbs StrictMode's double effect run, which must not
 * count as two encounters (CK-15 requires heard, tapped, found to be distinct).
 */
const useHeardExposure = (
  word: WordEntry | undefined,
  wordId: string,
  profile: WordMomentStore,
): void => {
  const heardFor = useRef<string | null>(null);

  useEffect(() => {
    if (!word || heardFor.current === wordId) {
      return;
    }
    heardFor.current = wordId;
    runQuietly(() => profile.recordExposure(wordId, 'heard'));
  }, [profile, word, wordId]);
};

type WordMomentActions = {
  wrongChoiceId: string | null;
  shakeKey: number;
  handleTap: () => void;
  handleChoice: (choiceId: string) => void;
  handleSkip: () => void;
};

/** The card's decision logic: tap, wrong choice, correct choice, and skip. */
const useWordMomentActions = ({
  wordId,
  narration,
  profile,
  onResolve,
  onCelebrate,
}: Pick<
  WordCardProps,
  'wordId' | 'narration' | 'profile' | 'onResolve' | 'onCelebrate'
>): WordMomentActions => {
  const [wrongChoiceId, setWrongChoiceId] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const settleFound = async (): Promise<void> => {
    try {
      await profile.recordExposure(wordId, 'found');
    } catch (error: unknown) {
      // The exposure already landed in memory; a failed write keeps the success.
      if (import.meta.env.DEV) {
        console.warn('[guide] A found exposure could not be saved; the card still succeeds.', error);
      }
    }
    onCelebrate?.();
    onResolve(true);
  };

  const handleTap = (): void => {
    runQuietly(() => narration.sayWord(wordId));
    runQuietly(() => profile.recordExposure(wordId, 'tapped'));
  };

  const handleChoice = (choiceId: string): void => {
    if (choiceId !== wordId) {
      setWrongChoiceId(choiceId);
      setShakeKey((previous) => previous + 1);
      runQuietly(() => narration.sayWord(wordId));
      return;
    }
    void settleFound();
  };

  const handleSkip = (): void => {
    narration.cancel();
    onResolve(false);
  };

  return { wrongChoiceId, shakeKey, handleTap, handleChoice, handleSkip };
};

export const WordCard = ({
  wordId,
  narration,
  profile,
  lexicon = WORD_ENTRIES,
  onResolve,
  onCelebrate,
}: WordCardProps): JSX.Element | null => {
  const word = getWord(wordId);
  const [imageFailed, setImageFailed] = useState(false);
  const actions = useWordMomentActions({ wordId, narration, profile, onResolve, onCelebrate });

  useHeardExposure(word, wordId, profile);

  if (!word) {
    return null;
  }

  return (
    <WordCardFace
      word={word}
      imageFailed={imageFailed}
      choices={selectFindItChoices(wordId, lexicon)}
      wrongChoiceId={actions.wrongChoiceId}
      shakeKey={actions.shakeKey}
      onImageError={() => setImageFailed(true)}
      onTap={actions.handleTap}
      onChoose={actions.handleChoice}
      onSkip={actions.handleSkip}
    />
  );
};