import { act, render, waitFor } from '@testing-library/react';
import { useRef, type JSX } from 'react';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import type { GameManifest } from '../platform/contract';
import { readErrorBuffer, resetErrorBuffer } from '../platform/diagnostics/localDiagnostics';
import { createClubhouseGame, type ClubhouseGameOptions } from './ClubhouseGame';
import { useClubhouseGame } from './useClubhouseGame';

/**
 * Clubhouse game transitions (CK-2, CK-24, CK-33): Phaser removes its canvas
 * after emitting `destroy`, and a lazy creation can settle after cleanup. The
 * host must never hold two canvases, a late creation must be destroyed, and a
 * failed start must stay observable.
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

const TEACH_COG: GameManifest = {
  ...VOLCANO,
  id: 'teach-cog',
  title: { display: 'Teach Cog', mother: 'Dạy Cog' },
};

/** One stable catalogue identity, so only the callback prop changes. */
const ONE_GAME = [VOLCANO];

type HubGame = Awaited<ReturnType<typeof createClubhouseGame>>;

type CreatedGame = {
  options: ClubhouseGameOptions;
  destroy: Mock<(removeCanvas?: boolean) => void>;
};

const createdGames: CreatedGame[] = [];

/**
 * A game double whose canvas survives `destroy` when requested, modelling the
 * real ordering where Phaser emits its event before removing the canvas.
 */
const buildFakeGame = (
  options: ClubhouseGameOptions,
  { removeCanvas }: { removeCanvas: boolean },
): HubGame => {
  const canvas = document.createElement('canvas');
  options.host.appendChild(canvas);
  const destroyListeners = new Set<() => void>();
  const destroy = vi.fn((shouldRemoveCanvas?: boolean) => {
    if (shouldRemoveCanvas && removeCanvas) {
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

/** A creation the test can hold pending while the component changes or exits. */
const holdNextCreation = (): (() => Promise<void>) => {
  let captured: ClubhouseGameOptions | null = null;
  // The executor runs synchronously, so `resolve` is assigned before return.
  let resolve!: (game: HubGame) => void;
  const pending = new Promise<HubGame>((settle) => {
    resolve = settle;
  });
  vi.mocked(createClubhouseGame).mockImplementationOnce((options) => {
    captured = options;
    return pending as unknown as ReturnType<typeof createClubhouseGame>;
  });
  return async () => {
    resolve(buildFakeGame(captured as ClubhouseGameOptions, { removeCanvas: true }));
    await pending;
  };
};

const Harness = ({
  games,
  onTap,
}: {
  games: readonly GameManifest[];
  onTap: (gameId: string) => void;
}): JSX.Element => {
  const hostRef = useRef<HTMLDivElement>(null);
  useClubhouseGame(hostRef, games, onTap);
  return <div data-testid="host" ref={hostRef} />;
};

beforeEach(() => {
  createdGames.length = 0;
  resetErrorBuffer();
  vi.mocked(createClubhouseGame).mockReset();
  vi.mocked(createClubhouseGame).mockImplementation((options) =>
    buildFakeGame(options, { removeCanvas: true }),
  );
});

describe('clubhouse game transitions', () => {
  it('keeps one canvas when the station set changes and teardown removes it late', async () => {
    vi.mocked(createClubhouseGame).mockImplementation((options) =>
      buildFakeGame(options, { removeCanvas: false }),
    );
    const { getByTestId, rerender } = render(<Harness games={[VOLCANO]} onTap={vi.fn()} />);
    const host = getByTestId('host');
    await waitFor(() => expect(createdGames).toHaveLength(1));

    rerender(<Harness games={[VOLCANO, TEACH_COG]} onTap={vi.fn()} />);

    await waitFor(() => expect(createdGames).toHaveLength(2));
    expect(host.querySelectorAll('canvas')).toHaveLength(1);
    expect(createdGames[0].destroy).toHaveBeenCalledWith(true);
  });

  it('routes a station tap to the latest handler without rebuilding the game', async () => {
    const firstHandler = vi.fn();
    const secondHandler = vi.fn();
    const { rerender } = render(<Harness games={ONE_GAME} onTap={firstHandler} />);
    await waitFor(() => expect(createdGames).toHaveLength(1));

    rerender(<Harness games={ONE_GAME} onTap={secondHandler} />);
    expect(createClubhouseGame).toHaveBeenCalledTimes(1);

    act(() => createdGames[0].options.onStationTap('volcano'));

    expect(secondHandler).toHaveBeenCalledWith('volcano');
    expect(firstHandler).not.toHaveBeenCalled();
    expect(createClubhouseGame).toHaveBeenCalledTimes(1);
  });

  it('destroys a creation that resolves after the station set changes and leaves one canvas', async () => {
    const release = holdNextCreation();
    const { getByTestId, rerender } = render(<Harness games={[VOLCANO]} onTap={vi.fn()} />);
    const host = getByTestId('host');
    await waitFor(() => expect(createClubhouseGame).toHaveBeenCalledTimes(1));

    // The station set changes while the first creation is still in flight; its
    // cleanup only marks it cancelled, and the destroy happens when it settles.
    rerender(<Harness games={[VOLCANO, TEACH_COG]} onTap={vi.fn()} />);
    expect(createdGames).toHaveLength(0);

    await act(release);

    await waitFor(() => expect(createdGames).toHaveLength(2));
    expect(createdGames[0].destroy).toHaveBeenCalledWith(true);
    expect(host.querySelectorAll('canvas')).toHaveLength(1);
  });

  it('destroys a creation that resolves after unmount instead of leaking its canvas', async () => {
    const release = holdNextCreation();
    const { getByTestId, unmount } = render(<Harness games={ONE_GAME} onTap={vi.fn()} />);
    const host = getByTestId('host');
    await waitFor(() => expect(createClubhouseGame).toHaveBeenCalledTimes(1));

    unmount();
    await act(release);

    await waitFor(() => expect(createdGames[0].destroy).toHaveBeenCalledWith(true));
    expect(host.querySelectorAll('canvas')).toHaveLength(0);
  });

  it('records a failed start in diagnostics and leaves the hub canvas-free', async () => {
    vi.mocked(createClubhouseGame).mockImplementationOnce(() => {
      throw new Error('WebGL unavailable');
    });

    const { getByTestId } = render(<Harness games={ONE_GAME} onTap={vi.fn()} />);
    const host = getByTestId('host');

    await waitFor(() => expect(readErrorBuffer()).toHaveLength(1));
    expect(readErrorBuffer()[0]).toMatchObject({ source: 'game', message: 'WebGL unavailable' });
    expect(host.querySelectorAll('canvas')).toHaveLength(0);
  });
});