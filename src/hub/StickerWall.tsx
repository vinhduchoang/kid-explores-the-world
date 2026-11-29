import { useState, type JSX } from 'react';

import type { GameManifest } from '../platform/contract';
import { BilingualText } from '../platform/content/BilingualText';
import { stickerWall, stickerWallEmpty } from '../platform/content/ui-strings';
import { layoutCelebrationPieces } from '../platform/guide/celebration';
import { MAX_STARS_PER_GAME } from '../platform/storage/profileStore';
import { HubDialog } from './HubDialog';

import './stickerWall.css';

/**
 * The sticker-wall celebration overlay (CK-24).
 *
 * Earned stars map one-to-one to the three sticker designs. The tap rule is
 * fixed by the step, not left to taste:
 * - 0 stars total: one gentle bilingual `stickerWallEmpty` line, no confetti,
 *   and no cheer effect.
 * - 1-3 stars: exactly one celebration per tap, restarted rather than stacked.
 * Repeating taps is always allowed; there is no fail state and no penalty.
 */

export type StickerWallProps = {
  /** Enabled games in catalogue order; one sticker row each. */
  games: readonly GameManifest[];
  /** Stars per game ID; values outside 0..3 are clamped. */
  stars: Readonly<Record<string, number>>;
  /** Played once per celebration; the hub passes the shared cheer effect. */
  playCheer: () => void;
  onClose: () => void;
};

const STAR_ART = [
  '/assets/hub/sticker-star-1.svg',
  '/assets/hub/sticker-star-2.svg',
  '/assets/hub/sticker-star-3.svg',
] as const;

/**
 * Fixed confetti layout keeps every celebration render reproducible.
 *
 * The palette and the piece formula live in the shared celebration module, so
 * the sticker wall cannot drift from the guide overlay's cheer. These numbers
 * are this surface's tuned density: 18 pieces, 37% spread, 5% first offset,
 * and six delay steps.
 */
const CELEBRATION_PIECES = layoutCelebrationPieces({
  count: 18,
  spread: 37,
  offset: 5,
  delaySteps: 6,
});

/** A game's sticker count, clamped to the contract's 0..3 range. */
const visibleStars = (stars: Readonly<Record<string, number>>, gameId: string): number => {
  const count = stars[gameId] ?? 0;
  if (!Number.isFinite(count)) {
    return 0;
  }
  return Math.min(MAX_STARS_PER_GAME, Math.max(0, Math.floor(count)));
};

const totalStars = (
  games: readonly GameManifest[],
  stars: Readonly<Record<string, number>>,
): number => games.reduce((total, game) => total + visibleStars(stars, game.id), 0);

/** One sticker per earned star; a zero-star row simply shows none. */
const StarStickers = ({
  gameId,
  count,
}: {
  gameId: string;
  count: number;
}): JSX.Element => (
  <>
    {STAR_ART.slice(0, count).map((src, index) => (
      <img
        key={src}
        className="sticker-wall__star"
        data-testid={`sticker-${gameId}-star-${index + 1}`}
        src={src}
        alt=""
        aria-hidden="true"
      />
    ))}
  </>
);

/** Confetti is decoration: it never intercepts a tap and never blocks close. */
const Celebration = ({ celebrationKey }: { celebrationKey: number }): JSX.Element | null => {
  if (celebrationKey === 0) {
    return null;
  }

  return (
    <div
      key={celebrationKey}
      className="sticker-wall__confetti"
      data-testid="sticker-wall-confetti"
      data-celebration={celebrationKey}
      aria-hidden="true"
    >
      {CELEBRATION_PIECES.map((piece, index) => (
        <span
          key={index}
          className="sticker-wall__confetti-piece"
          style={{ left: piece.left, animationDelay: piece.delay, background: piece.color }}
        />
      ))}
    </div>
  );
};

export const StickerWall = ({
  games,
  stars,
  playCheer,
  onClose,
}: StickerWallProps): JSX.Element => {
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [emptyShown, setEmptyShown] = useState(false);
  const earnedStars = totalStars(games, stars);

  const handleTap = (): void => {
    if (earnedStars === 0) {
      // Re-rendering the same line keeps it exactly one line on repeated taps.
      setEmptyShown(true);
      return;
    }
    setCelebrationKey((key) => key + 1);
    playCheer();
  };

  return (
    <HubDialog title={stickerWall} testId="sticker-wall" onClose={onClose}>
      <button
        type="button"
        className="sticker-wall__board touch-target"
        data-testid="sticker-wall-board"
        onClick={handleTap}
      >
        <span className="sticker-wall__rows">
          {games.map((game) => {
            const count = visibleStars(stars, game.id);
            return (
              <span
                key={game.id}
                className="sticker-wall__row"
                data-testid={`sticker-row-${game.id}`}
                data-stars={count}
              >
                <img className="sticker-wall__game-icon" src={game.icon} alt="" />
                <BilingualText
                  text={game.title}
                  size="caption"
                  as="span"
                  className="sticker-wall__game-title"
                />
                <span className="sticker-wall__stars">
                  <StarStickers gameId={game.id} count={count} />
                </span>
              </span>
            );
          })}
        </span>
      </button>

      {emptyShown && earnedStars === 0 ? (
        <div className="sticker-wall__empty" data-testid="sticker-wall-empty">
          <BilingualText text={stickerWallEmpty} size="body" />
        </div>
      ) : null}

      <Celebration celebrationKey={earnedStars === 0 ? 0 : celebrationKey} />
    </HubDialog>
  );
};