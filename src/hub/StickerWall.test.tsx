import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { GameManifest } from '../platform/contract';
import { stickerWallEmpty } from '../platform/content/ui-strings';
import { StickerWall } from './StickerWall';

/**
 * The sticker wall has one fixed tap rule:
 * - 0 stars: exactly one gentle bilingual empty line, no confetti, no cheer.
 * - 1-3 stars: exactly one celebration (confetti + cheer) per tap.
 * Repeated taps never create a fail state.
 */

const manifest = (id: string, display: string): GameManifest => ({
  id,
  title: { display, mother: `Trò chơi ${display}` },
  blurb: { display: 'A tiny science game', mother: 'Một trò khoa học nhỏ' },
  icon: `/assets/games/${id}/icon.svg`,
  accent: '#26547c',
  version: 1,
  targetWordIds: ['magma', 'hot', 'volcano', 'lava', 'boom', 'rock'],
});

const VOLCANO = manifest('volcano', 'Volcano Lab');

const renderWall = (
  overrides: { stars?: Record<string, number>; games?: readonly GameManifest[] } = {},
): {
  playCheer: ReturnType<typeof vi.fn>;
  onClose: ReturnType<typeof vi.fn>;
} => {
  const playCheer = vi.fn();
  const onClose = vi.fn();
  render(
    <StickerWall
      games={overrides.games ?? [VOLCANO]}
      stars={overrides.stars ?? {}}
      playCheer={playCheer}
      onClose={onClose}
    />,
  );
  return { playCheer, onClose };
};

describe('StickerWall star mapping', () => {
  it.each([0, 1, 2, 3])('maps %i earned star(s) to stickers', (count) => {
    renderWall({ stars: { volcano: count } });

    expect(screen.queryAllByTestId(/^sticker-volcano-star-/)).toHaveLength(count);
    expect(screen.getByTestId('sticker-row-volcano')).toHaveAttribute(
      'data-stars',
      String(count),
    );
  });

  it('uses the three sticker designs in order', () => {
    renderWall({ stars: { volcano: 3 } });

    expect(screen.getByTestId('sticker-volcano-star-1')).toHaveAttribute(
      'src',
      '/assets/hub/sticker-star-1.svg',
    );
    expect(screen.getByTestId('sticker-volcano-star-2')).toHaveAttribute(
      'src',
      '/assets/hub/sticker-star-2.svg',
    );
    expect(screen.getByTestId('sticker-volcano-star-3')).toHaveAttribute(
      'src',
      '/assets/hub/sticker-star-3.svg',
    );
  });

  it('clamps values outside the contract range', () => {
    renderWall({ stars: { volcano: 9 } });

    expect(screen.getAllByTestId(/^sticker-volcano-star-/)).toHaveLength(3);
  });
});

describe('StickerWall zero stars', () => {
  it('shows exactly one gentle empty line on tap and never cheers', () => {
    const { playCheer } = renderWall({ stars: {} });

    fireEvent.click(screen.getByTestId('sticker-wall-board'));

    expect(screen.getAllByTestId('sticker-wall-empty')).toHaveLength(1);
    expect(screen.getByText(stickerWallEmpty.display)).toBeInTheDocument();
    expect(screen.getByText(stickerWallEmpty.mother)).toBeInTheDocument();
    expect(playCheer).not.toHaveBeenCalled();
    expect(screen.queryByTestId('sticker-wall-confetti')).toBeNull();
  });

  it('never accumulates empty lines or fails on repeated taps', () => {
    const { playCheer, onClose } = renderWall({ stars: {} });
    const board = screen.getByTestId('sticker-wall-board');

    fireEvent.click(board);
    fireEvent.click(board);
    fireEvent.click(board);

    expect(screen.getAllByTestId('sticker-wall-empty')).toHaveLength(1);
    expect(playCheer).not.toHaveBeenCalled();
    expect(screen.queryByTestId('sticker-wall-confetti')).toBeNull();

    // The overlay stays closable, so a tap is never a dead end.
    fireEvent.click(screen.getByTestId('sticker-wall-close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('StickerWall celebrations', () => {
  it.each([1, 2, 3])('plays exactly one celebration per tap with %i star(s)', (count) => {
    const { playCheer } = renderWall({ stars: { volcano: count } });
    const board = screen.getByTestId('sticker-wall-board');

    fireEvent.click(board);

    expect(playCheer).toHaveBeenCalledTimes(1);
    expect(screen.getAllByTestId('sticker-wall-confetti')).toHaveLength(1);
    expect(screen.queryByTestId('sticker-wall-empty')).toBeNull();

    fireEvent.click(board);

    expect(playCheer).toHaveBeenCalledTimes(2);
    // One celebration element at a time; the second tap restarts it.
    expect(screen.getAllByTestId('sticker-wall-confetti')).toHaveLength(1);
    expect(screen.getByTestId('sticker-wall-confetti')).toHaveAttribute(
      'data-celebration',
      '2',
    );
  });

  it('celebrates when any enabled game has stars', () => {
    const teachCog = manifest('teach-cog', 'Teach Cog');
    const { playCheer } = renderWall({
      games: [VOLCANO, teachCog],
      stars: { volcano: 0, 'teach-cog': 1 },
    });

    fireEvent.click(screen.getByTestId('sticker-wall-board'));

    expect(playCheer).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('sticker-wall-confetti')).toBeInTheDocument();
  });

  it('renders the fixed 18-piece confetti layout unchanged', () => {
    renderWall({ stars: { volcano: 1 } });
    fireEvent.click(screen.getByTestId('sticker-wall-board'));

    const pieces = screen
      .getByTestId('sticker-wall-confetti')
      .querySelectorAll<HTMLElement>('.sticker-wall__confetti-piece');

    // The shared layout must reproduce the sticker wall's tuned density.
    expect(pieces).toHaveLength(18);
    expect(pieces[0]).toHaveStyle({ left: '5%', animationDelay: '0s', backgroundColor: '#ffd166' });
    expect(pieces[17]).toHaveStyle({
      left: '34%',
      animationDelay: '0.3s',
      backgroundColor: '#06d6a0',
    });
  });
});