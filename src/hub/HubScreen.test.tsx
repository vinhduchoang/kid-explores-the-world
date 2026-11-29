import { act, render, screen, waitFor } from '@testing-library/react';
import { StrictMode, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { AudioProvider } from '../platform/audio/AudioProvider';
import type { GameManifest } from '../platform/contract';
import { hubWelcome } from '../platform/content/ui-strings';
import { createNarrationStub } from '../platform/guide/__fixtures__/guideUiFixtures';
import { NarrationProvider } from '../platform/guide/NarrationProvider';
import { NavigationContext, type Navigation } from '../shell/navigation';
import { createClubhouseGame, type ClubhouseGameOptions } from './ClubhouseGame';
import { HubScreen } from './HubScreen';

/**
 * Hub lifecycle over a scene double: one Phaser game per mount (also under
 * StrictMode), destroyed with its canvas on unmount, a welcome spoken once, and
 * a station tap that narrates the bilingual title before launching the game.
 * Phaser itself stays out of jsdom; the canvas behaviour is covered by E2E.
 */

vi.mock('./ClubhouseGame', () => ({
  createClubhouseGame: vi.fn(),
}));

const VOLCANO: GameManifest = {
  id: 'volcano',
  title: { display: 'Volcano Lab', mother: 'Phòng thí nghiệm núi lửa' },
  blurb: { display: 'Make it erupt', mother: 'Làm núi lửa phun trào' },
  icon: '/assets/games/volcano/icon.svg',
  accent: '#26547c',
  version: 1,
  targetWordIds: ['lava', 'rock', 'hot', 'magma', 'volcano', 'boom'],
};

type HubGame = Awaited<ReturnType<typeof createClubhouseGame>>;

type CreatedGame = {
  options: ClubhouseGameOptions;
  destroy: Mock<(removeCanvas?: boolean) => void>;
};

const createdGames: CreatedGame[] = [];

/**
 * Only the lifecycle surface HubScreen uses is implemented; the cast is the
 * explicit seam between the test double and Phaser's full Game type.
 */
const buildFakeGame = (options: ClubhouseGameOptions): HubGame => {
  const canvas = document.createElement('canvas');
  options.host.appendChild(canvas);
  const destroyListeners = new Set<() => void>();
  const destroy = vi.fn((removeCanvas?: boolean) => {
    if (removeCanvas) {
      canvas.remove();
    }
    for (const listener of destroyListeners) {
      listener();
    }
    destroyListeners.clear();
  });

  createdGames.push({ options, destroy });

  return {
    events: {
      once: (event: string, callback: () => void) => {
        if (event === 'destroy') {
          destroyListeners.add(callback);
        }
      },
    },
    destroy,
  } as unknown as HubGame;
};

beforeEach(() => {
  createdGames.length = 0;
  vi.mocked(createClubhouseGame).mockReset();
  vi.mocked(createClubhouseGame).mockImplementation((options) => buildFakeGame(options));
});

const wrapProviders = (queue: ReturnType<typeof createNarrationStub>, navigation: Navigation): ReactNode => (
  <AudioProvider musicVolume={0.5} effectsVolume={0.7} screen="hub">
    <NarrationProvider queue={queue}>
      <NavigationContext.Provider value={navigation}>
        <HubScreen catalogue={[VOLCANO]} enabledGameIds={['volcano']} />
      </NavigationContext.Provider>
    </NarrationProvider>
  </AudioProvider>
);

type HubHarness = {
  queue: ReturnType<typeof createNarrationStub>;
  navigateToGame: Mock<(gameId: string) => boolean>;
  host: HTMLElement;
  unmount: () => void;
};

const renderHub = (strict = false): HubHarness => {
  const queue = createNarrationStub();
  const navigateToGame = vi.fn((_gameId: string) => true);
  const navigation: Navigation = {
    navigateToHub: vi.fn(),
    navigateToGame,
    navigateToParentArea: vi.fn(() => false),
    exitParentArea: vi.fn(),
    exitGame: vi.fn(),
  };

  const tree = wrapProviders(queue, navigation);
  const view = render(strict ? <StrictMode>{tree}</StrictMode> : tree);

  return {
    queue,
    navigateToGame,
    host: screen.getByTestId('hub-canvas'),
    unmount: view.unmount,
  };
};

const waitForSingleGame = async (): Promise<void> => {
  await waitFor(() => expect(createClubhouseGame).toHaveBeenCalledTimes(1));
};

describe('HubScreen Phaser lifecycle', () => {
  it('creates exactly one game and one canvas for the enabled catalogue', async () => {
    const hub = renderHub();
    await waitForSingleGame();

    expect(hub.host.querySelectorAll('canvas')).toHaveLength(1);
    expect(createClubhouseGame).toHaveBeenCalledWith(
      expect.objectContaining({ enabledGames: [VOLCANO] }),
    );
  });

  it('still creates only one game under StrictMode double-mount', async () => {
    const hub = renderHub(true);
    await waitForSingleGame();

    expect(hub.host.querySelectorAll('canvas')).toHaveLength(1);
  });

  it('destroys the game and removes its canvas on unmount', async () => {
    const hub = renderHub();
    await waitForSingleGame();
    expect(hub.host.querySelector('canvas')).not.toBeNull();

    hub.unmount();

    expect(createdGames[0].destroy).toHaveBeenCalledWith(true);
    expect(hub.host.querySelector('canvas')).toBeNull();
  });

  it('speaks the welcome line once, even under StrictMode', async () => {
    const hub = renderHub(true);

    await waitFor(() => expect(hub.queue.sayLine).toHaveBeenCalledTimes(1));
    expect(hub.queue.sayLine).toHaveBeenCalledWith(hubWelcome);
  });

  it('narrates the bilingual title before launching the tapped game', async () => {
    const hub = renderHub();
    await waitForSingleGame();
    hub.queue.sayLine.mockClear();

    act(() => createdGames[0].options.onStationTap('volcano'));

    await waitFor(() => expect(hub.navigateToGame).toHaveBeenCalledWith('volcano'));
    expect(hub.queue.sayLine).toHaveBeenCalledWith(VOLCANO.title);
    expect(hub.queue.sayLine.mock.invocationCallOrder[0]).toBeLessThan(
      hub.navigateToGame.mock.invocationCallOrder[0],
    );
  });

  it('still launches the game when the title narration fails', async () => {
    const hub = renderHub();
    await waitForSingleGame();
    hub.queue.sayLine.mockRejectedValueOnce(new Error('voice unavailable'));

    act(() => createdGames[0].options.onStationTap('volcano'));

    await waitFor(() => expect(hub.navigateToGame).toHaveBeenCalledWith('volcano'));
  });
});