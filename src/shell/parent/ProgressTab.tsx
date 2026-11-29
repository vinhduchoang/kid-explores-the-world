import type { JSX } from 'react';

import type { GameManifest } from '../../platform/contract';
import { BilingualText } from '../../platform/content/BilingualText';
import {
  progressKeepsWords,
  progressResetAll,
  progressResetGame,
  progressStars,
} from '../../platform/content/ui-strings';
import {
  MAX_STARS_PER_GAME,
  profileStore,
  useProfileStore,
} from '../../platform/storage/profileStore';

/**
 * The Progress tab (BR-4, CK-18; Gap #8): per-game stars with reset one and
 * reset all. Resetting clears stars only — `resetStars` writes the `stars`
 * record and never touches the word-bank history, so exposures and the Word
 * Garden survive both reset paths.
 */

export type ProgressTabProps = {
  /** Every discovered game, in stable catalogue order. */
  catalogue: readonly GameManifest[];
};

export const ProgressTab = ({ catalogue }: ProgressTabProps): JSX.Element => {
  const stars = useProfileStore((state) => state.profile.stars);

  return (
    <div className="progress-tab" data-testid="progress-tab">
      {catalogue.map((game) => {
        const count = stars[game.id] ?? 0;
        return (
          <section
            key={game.id}
            className="progress-tab__game"
            data-testid={`progress-row-${game.id}`}
          >
            <BilingualText text={game.title} size="body" />
            <BilingualText text={progressStars} size="caption" as="span" />
            <span className="progress-tab__stars" data-testid={`progress-stars-${game.id}`}>
              {count} / {MAX_STARS_PER_GAME}
            </span>
            <button
              type="button"
              className="progress-tab__reset"
              data-testid={`progress-reset-${game.id}`}
              onClick={() => void profileStore.getState().resetStars(game.id)}
            >
              <BilingualText text={progressResetGame} size="caption" />
            </button>
          </section>
        );
      })}

      <button
        type="button"
        className="progress-tab__reset-all"
        data-testid="progress-reset-all"
        onClick={() => void profileStore.getState().resetStars()}
      >
        <BilingualText text={progressResetAll} size="caption" />
      </button>

      <div className="progress-tab__note" data-testid="progress-keeps-words">
        <BilingualText text={progressKeepsWords} size="caption" />
      </div>
    </div>
  );
};