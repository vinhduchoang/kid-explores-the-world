import { render, type RenderResult } from '@testing-library/react';
import type { JSX, ReactNode } from 'react';

import type { GameTestAdapter, StorageApi } from '../../platform/contract';
import { NarrationProvider } from '../../platform/guide/NarrationProvider';
import {
  createNarrationStub,
  type NarrationStub,
} from '../../platform/guide/__fixtures__/guideUiFixtures';
import { GuideProvider } from '../../platform/guide/GuideProvider';
import type { Registry } from '../../platform/registry/registry';
import { createMemoryBackend } from '../../platform/storage/backend';
import { createGameStorage } from '../../platform/storage/namespace';
import { GameScreen, type GameScreenProps } from '../GameScreen';
import type { GameStars } from '../gameHost';
import { NavigationContext } from '../navigation';
import { shellStore } from '../store';
import {
  createNavigationStub,
  createTestRegistry,
  type ModuleHarness,
  type NavigationStub,
} from './gameHostFixtures';

/**
 * Renders the real game screen inside the shell providers it consumes.
 *
 * The screen reads `currentGameId` from the shell store and the guide and
 * narration from their providers, so the harness sets the store and composes
 * the same provider order as `AppProviders` without touching audio.
 */

export type GameScreenRenderOptions = {
  gameId: string | null;
  enabledGameIds?: readonly string[];
  /** Test seam forwarded to the screen; production uses the shell registry. */
  registry?: Registry;
  createStorage?: (gameId: string) => Promise<StorageApi>;
  stars?: GameStars;
  hostTest?: (gameId: string) => GameTestAdapter | undefined;
  navigation?: NavigationStub;
};

export type GameScreenHarness = {
  view: RenderResult;
  navigation: NavigationStub;
  queue: NarrationStub;
};

/** A hermetic `game:<id>:` scope for tests that do not inject their own. */
const memoryGameStorage = (() => {
  const backend = createMemoryBackend();
  return (gameId: string): Promise<StorageApi> =>
    Promise.resolve(createGameStorage(backend, gameId));
})();

const GameScreenProviders = ({
  children,
  navigation,
  queue,
}: {
  children: ReactNode;
  navigation: NavigationStub;
  queue: NarrationStub;
}): JSX.Element => (
  <NarrationProvider queue={queue}>
    <GuideProvider>
      <NavigationContext.Provider value={navigation}>{children}</NavigationContext.Provider>
    </GuideProvider>
  </NarrationProvider>
);

export const renderGameScreen = (options: GameScreenRenderOptions): GameScreenHarness => {
  shellStore.setState({
    ...shellStore.getInitialState(),
    screen: 'game',
    currentGameId: options.gameId,
  });

  const navigation = options.navigation ?? createNavigationStub();
  const queue = createNarrationStub();
  const screenProps: GameScreenProps = {
    catalogue: [],
    enabledGameIds: options.enabledGameIds ?? [],
    registry: options.registry,
    createStorage: options.createStorage ?? memoryGameStorage,
    stars: options.stars,
    hostTest: options.hostTest,
  };

  const view = render(
    <GameScreenProviders navigation={navigation} queue={queue}>
      <GameScreen {...screenProps} />
    </GameScreenProviders>,
  );

  return { view, navigation, queue };
};

export type GameModuleScreenHarness = GameScreenHarness & {
  moduleHarness: ModuleHarness;
};

/**
 * Renders the screen over one observable game module and its test registry.
 *
 * `enabledGameIds` defaults to the mounted ID; pass an empty list (or a
 * different ID) to exercise the unplayable-game route.
 */
export const renderGameScreenWithModule = (
  moduleHarness: ModuleHarness,
  options: Omit<GameScreenRenderOptions, 'registry'> = { gameId: 'fixtures-valid' },
): GameModuleScreenHarness => {
  const gameId = options.gameId ?? 'fixtures-valid';
  const harness = renderGameScreen({
    ...options,
    gameId,
    enabledGameIds: options.enabledGameIds ?? (gameId === null ? [] : [gameId]),
    registry: createTestRegistry(async () => moduleHarness.module),
  });
  return { ...harness, moduleHarness };
};