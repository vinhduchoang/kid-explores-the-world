import type { JSX } from 'react';

import './wordCard.css';

import type { WordEntry } from '../contract';
import { BilingualText } from '../content/BilingualText';
import { findItPrompt, wordCardSkip } from '../content/ui-strings';

/**
 * The visual word-moment card: picture, bilingual word, picture choices, skip.
 *
 * It is presentational only; `WordCard` owns the exposure recording and the
 * success/skip decisions, so every button here just reports what was tapped.
 */

/** One wrong picture remounts with the shake key, so the wobble plays again. */
const FindItChoices = ({
  choices,
  wrongChoiceId,
  shakeKey,
  onChoose,
}: {
  choices: readonly WordEntry[];
  wrongChoiceId: string | null;
  shakeKey: number;
  onChoose: (choiceId: string) => void;
}): JSX.Element => (
  <div className="word-card__choices" role="group" aria-label={findItPrompt.display}>
    {choices.map((choice) => {
      const isWrong = choice.id === wrongChoiceId;
      return (
        <button
          key={isWrong ? `${choice.id}-${shakeKey}` : choice.id}
          type="button"
          className={`word-card__choice${isWrong ? ' word-card__choice--wrong' : ''}`}
          data-testid={`word-choice-${choice.id}`}
          data-word-id={choice.id}
          aria-label={choice.display}
          onClick={() => onChoose(choice.id)}
        >
          <img src={choice.image} alt="" />
        </button>
      );
    })}
  </div>
);

export type WordCardFaceProps = {
  word: WordEntry;
  /** When true, a neutral tile replaces the picture and the words stay visible. */
  imageFailed: boolean;
  choices: readonly WordEntry[];
  wrongChoiceId: string | null;
  shakeKey: number;
  onImageError: () => void;
  onTap: () => void;
  onChoose: (choiceId: string) => void;
  onSkip: () => void;
};

export const WordCardFace = ({
  word,
  imageFailed,
  choices,
  wrongChoiceId,
  shakeKey,
  onImageError,
  onTap,
  onChoose,
  onSkip,
}: WordCardFaceProps): JSX.Element => (
  <div className="word-card-backdrop" data-testid="word-card">
    <section
      className="word-card"
      role="dialog"
      aria-modal="true"
      aria-label={`${word.display}. ${word.mother}`}
    >
      <button type="button" className="word-card__tap" data-testid="word-card-tap" onClick={onTap}>
        {imageFailed ? (
          <span
            className="word-card__picture word-card__placeholder"
            data-testid="word-card-placeholder"
            aria-hidden="true"
          />
        ) : (
          <img
            className="word-card__picture"
            data-testid="word-card-image"
            src={word.image}
            alt=""
            onError={onImageError}
          />
        )}
        <BilingualText text={word} size="word" />
      </button>

      <div className="word-card__find">
        <BilingualText text={findItPrompt} size="caption" />
        <FindItChoices
          choices={choices}
          wrongChoiceId={wrongChoiceId}
          shakeKey={shakeKey}
          onChoose={onChoose}
        />
      </div>

      <button
        type="button"
        className="word-card__skip touch-target"
        data-testid="word-card-skip"
        onClick={onSkip}
      >
        <BilingualText text={wordCardSkip} size="caption" />
      </button>
    </section>
  </div>
);