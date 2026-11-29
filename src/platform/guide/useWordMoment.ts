import { useCallback, useRef, useState } from 'react';

import { getWord } from '../content/lexicon';

/**
 * The guide's single word-card controller (CK-15).
 *
 * `word()` stays pending until the card settles: `true` only when the child
 * finds the picture, `false` when the card is skipped or navigation cancels it.
 * A second request dismisses the first card instead of stranding its caller.
 */

/** One open word card plus the key that remounts it for a new moment. */
export type ActiveWord = { wordId: string; key: number };

export type WordMomentController = {
  activeWord: ActiveWord | null;
  word: (wordId: string) => Promise<boolean>;
  /** Settles the open card; called by the card itself. */
  settle: (found: boolean) => void;
  /** Dismisses the open card as not found; used on navigation and unmount. */
  close: () => void;
};

/** An unknown ID has no card, so play never dead-ends on bad content. */
const isKnownWord = (wordId: string): boolean => getWord(wordId) !== undefined;

export const useWordMoment = (): WordMomentController => {
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null);
  const resolver = useRef<((found: boolean) => void) | null>(null);
  const sequence = useRef(0);

  const settle = useCallback((found: boolean): void => {
    const resolve = resolver.current;
    resolver.current = null;
    setActiveWord(null);
    resolve?.(found);
  }, []);

  const close = useCallback((): void => {
    resolver.current?.(false);
    resolver.current = null;
    setActiveWord(null);
  }, []);

  const word = useCallback((wordId: string): Promise<boolean> => {
    if (!isKnownWord(wordId)) {
      return Promise.resolve(false);
    }

    resolver.current?.(false);
    sequence.current += 1;
    const key = sequence.current;
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setActiveWord({ wordId, key });
    });
  }, []);

  return { activeWord, word, settle, close };
};