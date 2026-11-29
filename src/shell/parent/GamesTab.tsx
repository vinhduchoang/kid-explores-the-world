import type { JSX } from 'react';

import type { GameManifest } from '../../platform/contract';
import { BilingualText } from '../../platform/content/BilingualText';
import { getWord } from '../../platform/content/lexicon';
import { gamesTargetWords, toggleOff, toggleOn } from '../../platform/content/ui-strings';
import { UpdateAvailableBanner } from '../../platform/pwa/UpdateAvailableBanner';
import { profileStore } from '../../platform/storage/profileStore';

/**
 * The Games tab (BR-4, BR-5; CK-18): one toggle row per catalogue game.
 *
 * The catalogue arrives as an injected prop, so this tab never imports
 * `src/games/` or names a game folder — new games appear here by discovery
 * alone. Toggling calls the shared `profileStore.toggleGame`, which applies
 * immediately without touching the game's `game:<id>:*` data.
 *
 * Step 21 owns the optional update mount: a waiting update appears as a
 * non-interactive banner. Applying is possible only from About, so nothing in
 * this tab can reload the app.
 */

export type GamesTabProps = {
  /** Every discovered game, in stable catalogue order. */
  catalogue: readonly GameManifest[];
  /** The parent's enabled IDs; each row reflects exactly this membership. */
  enabledGameIds: readonly string[];
};

/** The declared target words of one game, each as its shared lexicon pair. */
const TargetWordPreview = ({
  gameId,
  wordIds,
}: {
  gameId: string;
  wordIds: readonly string[];
}): JSX.Element => (
  <div className="games-tab__target-words" data-testid={`game-target-words-${gameId}`}>
    <BilingualText text={gamesTargetWords} size="caption" />
    {wordIds.map((wordId) => {
      const word = getWord(wordId);
      if (!word) {
        return null;
      }
      return (
        <span
          key={wordId}
          className="games-tab__word"
          data-testid={`game-word-${gameId}-${wordId}`}
        >
          <BilingualText text={word} size="caption" as="span" />
        </span>
      );
    })}
  </div>
);

export const GamesTab = ({ catalogue, enabledGameIds }: GamesTabProps): JSX.Element => {
  const enabled = new Set(enabledGameIds);

  return (
    <div className="games-tab" data-testid="games-tab">
      <UpdateAvailableBanner />
      {catalogue.map((game) => {
        const isEnabled = enabled.has(game.id);
        return (
          <section
            key={game.id}
            className="games-tab__game"
            data-testid={`game-toggle-row-${game.id}`}
          >
            <BilingualText text={game.title} size="body" />
            <button
              type="button"
              role="switch"
              aria-checked={isEnabled}
              className="games-tab__toggle"
              data-testid={`game-toggle-${game.id}`}
              onClick={() => void profileStore.getState().toggleGame(game.id)}
            >
              <BilingualText text={isEnabled ? toggleOn : toggleOff} size="caption" />
            </button>
            <TargetWordPreview gameId={game.id} wordIds={game.targetWordIds} />
          </section>
        );
      })}
    </div>
  );
};