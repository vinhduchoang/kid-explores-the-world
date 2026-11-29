import { fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import { nappingTitle } from '../platform/content/ui-strings';
import { GameErrorBoundary } from './GameErrorBoundary';

/**
 * A render error inside the game screen must never reach the shell (CK-4):
 * the boundary swaps in the friendly napping screen with its own home route.
 */

let consoleError: MockInstance;

beforeEach(() => {
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const Bomb = (): null => {
  throw new Error('render failed');
};

describe('GameErrorBoundary', () => {
  it('renders its children while the game screen is healthy', () => {
    const view = render(
      <GameErrorBoundary onHome={vi.fn()}>
        <div data-testid="game-stage" />
      </GameErrorBoundary>,
    );

    expect(view.getByTestId('game-stage')).toBeInTheDocument();
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('replaces a render failure with the napping screen and a home route', () => {
    const onHome = vi.fn();
    const view = render(
      <GameErrorBoundary onHome={onHome}>
        <Bomb />
      </GameErrorBoundary>,
    );

    expect(view.getByTestId('game-napping')).toBeInTheDocument();
    expect(view.getByText(nappingTitle.display)).toBeInTheDocument();
    expect(view.getByText(nappingTitle.mother)).toBeInTheDocument();
    expect(
      view.getByTestId('game-napping').querySelector('img')?.getAttribute('src'),
    ).toContain('pip.svg');

    fireEvent.click(view.getByTestId('game-home-napping'));

    expect(onHome).toHaveBeenCalledTimes(1);
    expect(consoleError).toHaveBeenCalled();
  });
});