import { useCallback, useEffect, useMemo, useState, type JSX } from 'react';

import { BilingualText } from '../platform/content/BilingualText';
import { gameLoading, homeButton } from '../platform/content/ui-strings';
import type { GameTestAdapter, StorageApi } from '../platform/contract';
import { useGuide } from '../platform/guide/GuideProvider';
import { useNarration } from '../platform/guide/NarrationProvider';
import type { Registry } from '../platform/registry/registry';
import { GameErrorBoundary, NappingScreen } from './GameErrorBoundary';
import {
  createShellGameHostServices,
  publicAssetUrl,
  type GameStars,
} from './gameHost';
import { useNavigation } from './navigation';
import type { ScreenSlotProps } from './Shell';
import { shellRegistry, useShellStore } from './store';
import { useGameMount, type GameMountStatus } from './useGameMount';

import './gameScreen.css';

/**
 * The game screen slot body (CK-2, CK-4, CK-24).
 *
 * It reads the shell's `currentGameId`, hosts the lazily loaded game in its own
 * container, and renders the loading, napping, and fixed-home states. An
 * unknown or disabled ID returns to the clubhouse before any game code loads.
 * The optional seams exist so tests can inject a registry and stores without a
 * real game folder.
 */

export type GameScreenProps = ScreenSlotProps & {
  /** Test seam: the extension registry; defaults to the shell registry. */
  registry?: Registry;
  /** Test seam: the scoped storage factory; defaults to the shared backend. */
  createStorage?: (gameId: string) => Promise<StorageApi>;
  /** Test seam: star accessors; defaults to the app-wide profile store. */
  stars?: GameStars;
  /** Test seam: E2E adapter accessor; defaults to the bridge registry seam. */
  hostTest?: (gameId: string) => GameTestAdapter | undefined;
};

/** The game's own mount point; the lifecycle appends one container here. */
const GameStage = ({
  setStage,
}: {
  setStage: (stage: HTMLDivElement | null) => void;
}): JSX.Element => <div className="game-stage" ref={setStage} />;

/** The bilingual loading state shown until the game's mount resolves. */
const GameLoading = (): JSX.Element => (
  <div className="game-loading" role="status" aria-live="polite" data-testid="game-loading">
    <img
      className="game-loading__star"
      src={publicAssetUrl('assets/hub/sticker-star-1.svg')}
      alt=""
    />
    <BilingualText text={gameLoading} size="title" />
  </div>
);

/** The fixed corner house button that is always available while playing. */
const HomeCorner = ({ onHome }: { onHome: () => void }): JSX.Element => (
  <button
    type="button"
    className="game-home touch-target"
    data-testid="game-home"
    onClick={onHome}
  >
    <img className="game-home__icon" src={publicAssetUrl('assets/hub/home.svg')} alt="" />
    <BilingualText text={homeButton} size="caption" as="span" />
  </button>
);

/** The presentational screen; the hosting state arrives as props. */
type GameScreenViewProps = {
  gameId: string | null;
  status: GameMountStatus;
  isPlayable: boolean;
  setStage: (stage: HTMLDivElement | null) => void;
  onHome: () => void;
};

const GameScreenView = ({
  gameId,
  status,
  isPlayable,
  setStage,
  onHome,
}: GameScreenViewProps): JSX.Element => (
  <div className="game-screen" data-game-id={gameId ?? undefined} data-game-status={status}>
    <GameStage setStage={setStage} />
    {status === 'loading' && isPlayable ? <GameLoading /> : null}
    {status === 'napping' ? <NappingScreen onHome={onHome} /> : null}
    {isPlayable && status !== 'napping' ? <HomeCorner onHome={onHome} /> : null}
  </div>
);

export const GameScreen = ({
  enabledGameIds,
  registry = shellRegistry,
  createStorage,
  stars,
  hostTest,
}: GameScreenProps): JSX.Element => {
  const currentGameId = useShellStore((state) => state.currentGameId);
  const navigation = useNavigation();
  const narration = useNarration();
  const guide = useGuide();
  const [stage, setStage] = useState<HTMLDivElement | null>(null);

  const playableGameId =
    currentGameId !== null && enabledGameIds.includes(currentGameId) ? currentGameId : null;

  const goHome = useCallback((): void => navigation.navigateToHub(), [navigation.navigateToHub]);

  // An unknown or disabled game is never hosted: go home before its code loads.
  useEffect(() => {
    if (playableGameId === null) {
      navigation.navigateToHub();
    }
  }, [playableGameId, navigation.navigateToHub]);

  const services = useMemo(
    () =>
      createShellGameHostServices({
        registry,
        narration,
        guide,
        exit: navigation.navigateToHub,
        createStorage,
        stars,
        hostTest,
      }),
    [registry, narration, guide, navigation.navigateToHub, createStorage, stars, hostTest],
  );

  const status = useGameMount({ gameId: playableGameId, enabledGameIds, stage, services });

  return (
    <GameErrorBoundary key={currentGameId ?? 'no-game'} onHome={goHome}>
      <GameScreenView
        gameId={currentGameId}
        status={status}
        isPlayable={playableGameId !== null}
        setStage={setStage}
        onHome={goHome}
      />
    </GameErrorBoundary>
  );
};

export default GameScreen;