import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import { gameLoading, nappingTitle } from '../platform/content/ui-strings';
import type { GameTestAdapter } from '../platform/contract';
import { registerHostTestProvider } from '../platform/testing/bridgeRegistry';
import {
  createDeferred,
  createModuleHarness,
  createTestRegistry,
  dispatchWindowError,
} from './__fixtures__/gameHostFixtures';
import {
  renderGameScreen,
  renderGameScreenWithModule,
} from './__fixtures__/gameScreenFixtures';
import { GameScreen } from './GameScreen';
import GameSlot from './screens/GameSlot';
import { DEFAULT_SHELL_SLOTS } from './Shell';

/**
 * The game screen renders the load, play, and napping states, hands the game
 * exactly the contract capabilities, and always offers a route home (CK-2,
 * CK-4, CK-24). Test adapters arrive only through the E2E bridge registry.
 */

const ADAPTER: GameTestAdapter = {
  state: () => ({ step: 'heat' }),
  targetRect: () => null,
  complete: () => undefined,
};

const CONTRACT_HOST_KEYS = [
  'assetUrl',
  'exit',
  'fail',
  'guide',
  'narration',
  'progress',
  'root',
  'storage',
  'test',
];

const UNPLAYABLE_GAMES: Array<[string, string, string[]]> = [
  ['disabled', 'fixtures-valid', []],
  ['unknown', 'missing', ['missing']],
];

let consoleError: MockInstance;

beforeEach(() => {
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  registerHostTestProvider(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('game screen states', () => {
  it('shows the bilingual loading state while the game mounts', async () => {
    const deferred = createDeferred<void>();
    renderGameScreenWithModule(createModuleHarness(() => deferred.promise));

    const loading = screen.getByTestId('game-loading');
    expect(loading).toHaveTextContent(gameLoading.display);
    expect(loading).toHaveTextContent(gameLoading.mother);

    await act(async () => deferred.resolve(undefined));
    await waitFor(() => expect(screen.queryByTestId('game-loading')).toBeNull());
  });

  it('keeps a fixed home button available while the game plays', async () => {
    const moduleHarness = createModuleHarness();
    const { navigation } = renderGameScreenWithModule(moduleHarness);
    await waitFor(() => expect(moduleHarness.hosts).toHaveLength(1));

    fireEvent.click(screen.getByTestId('game-home'));

    expect(navigation.navigateToHub).toHaveBeenCalledTimes(1);
  });

  it('shows the napping screen with a working home button when mount fails', async () => {
    renderGameScreenWithModule(
      createModuleHarness(() => Promise.reject(new Error('mount failed'))),
    );

    await waitFor(() => expect(screen.getByTestId('game-napping')).toBeInTheDocument());
    expect(screen.getByText(nappingTitle.display)).toBeInTheDocument();
    expect(screen.getByText(nappingTitle.mother)).toBeInTheDocument();
    expect(screen.getByTestId('game-napping').querySelector('img')).not.toBeNull();
  });

  it('returns home from the napping screen after a mount failure', async () => {
    const { navigation } = renderGameScreenWithModule(
      createModuleHarness(() => Promise.reject(new Error('mount failed'))),
    );
    await waitFor(() => expect(screen.getByTestId('game-napping')).toBeInTheDocument());

    fireEvent.click(screen.getByTestId('game-home-napping'));

    expect(navigation.navigateToHub).toHaveBeenCalledTimes(1);
  });

  it('shows the napping screen after a runtime error, then returns home', async () => {
    const moduleHarness = createModuleHarness();
    const { navigation } = renderGameScreenWithModule(moduleHarness);
    await waitFor(() => expect(moduleHarness.hosts).toHaveLength(1));

    act(() => {
      dispatchWindowError(new Error('runtime'));
    });

    await waitFor(() => expect(screen.getByTestId('game-napping')).toBeInTheDocument());
    fireEvent.click(screen.getByTestId('game-home-napping'));
    expect(navigation.navigateToHub).toHaveBeenCalledTimes(1);
  });
});

describe('unplayable games', () => {
  it.each(UNPLAYABLE_GAMES)(
    'returns to the hub for a %s game without loading its code',
    async (_label, gameId, enabledGameIds) => {
      const moduleHarness = createModuleHarness();
      const loader = vi.fn(async () => moduleHarness.module);
      const { navigation } = renderGameScreen({
        gameId,
        enabledGameIds,
        registry: createTestRegistry(loader),
      });

      await waitFor(() => expect(navigation.navigateToHub).toHaveBeenCalled());
      expect(loader).not.toHaveBeenCalled();
      expect(screen.queryByTestId('game-napping')).toBeNull();
    },
  );
});

describe('host capability surface', () => {
  it('hands the game exactly the contract capabilities', async () => {
    const moduleHarness = createModuleHarness();
    renderGameScreenWithModule(moduleHarness);
    await waitFor(() => expect(moduleHarness.hosts).toHaveLength(1));

    const host = moduleHarness.hosts[0];
    expect(Object.keys(host).toSorted()).toEqual([...CONTRACT_HOST_KEYS].toSorted());
    expect(Object.keys(host.narration).toSorted()).toEqual([
      'cancel',
      'replayLastDisplay',
      'sayLine',
      'sayWord',
    ]);
    expect(Object.keys(host.guide).toSorted()).toEqual([
      'cancelAll',
      'celebrate',
      'prompt',
      'say',
      'word',
    ]);
    expect(Object.keys(host.progress).toSorted()).toEqual(['awardStar', 'getStars']);
    expect(host.assetUrl('icon.svg')).toBe('/assets/games/fixtures-valid/icon.svg');
  });

  it('leaves the test adapter undefined outside the E2E build', async () => {
    vi.stubEnv('VITE_E2E', '0');
    registerHostTestProvider(() => ADAPTER);
    const moduleHarness = createModuleHarness();
    renderGameScreenWithModule(moduleHarness);

    await waitFor(() => expect(moduleHarness.hosts).toHaveLength(1));
    expect(moduleHarness.hosts[0].test).toBeUndefined();
    expect('test' in moduleHarness.hosts[0]).toBe(true);
  });

  it('passes the registered bridge adapter inside the E2E build', async () => {
    vi.stubEnv('VITE_E2E', '1');
    registerHostTestProvider(() => ADAPTER);
    const moduleHarness = createModuleHarness();
    renderGameScreenWithModule(moduleHarness);

    await waitFor(() => expect(moduleHarness.hosts).toHaveLength(1));
    expect(moduleHarness.hosts[0].test).toBe(ADAPTER);
    expect(consoleError).not.toHaveBeenCalled();
  });
});

describe('slot wiring', () => {
  it('replaces the game slot placeholder with the real game screen', () => {
    expect(GameSlot).toBe(GameScreen);
    expect(DEFAULT_SHELL_SLOTS.game).toBe(GameScreen);
  });
});