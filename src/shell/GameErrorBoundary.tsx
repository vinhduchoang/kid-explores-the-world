import { Component, type ErrorInfo, type JSX, type ReactNode } from 'react';

import { BilingualText } from '../platform/content/BilingualText';
import { homeButton, nappingBody, nappingTitle } from '../platform/content/ui-strings';
import { publicAssetUrl } from './gameHost';

/**
 * The friendly failure screen for one game (CK-4, CK-44).
 *
 * It always shows both languages, a friendly pup, and one 96 px home control;
 * it never offers a retry that could fail again, and it never reaches shell
 * state beyond the navigation callback it is given.
 */

export type NappingScreenProps = {
  /** Returns the child to the clubhouse. */
  onHome: () => void;
};

export const NappingScreen = ({ onHome }: NappingScreenProps): JSX.Element => (
  <div className="game-napping" data-testid="game-napping" role="alert">
    <img
      className="game-napping__image"
      src={publicAssetUrl('assets/hub/pip.svg')}
      alt=""
    />
    <BilingualText text={nappingTitle} size="title" />
    <BilingualText text={nappingBody} />
    <button
      type="button"
      className="game-napping__home touch-target"
      data-testid="game-home-napping"
      onClick={onHome}
    >
      <BilingualText text={homeButton} as="span" />
    </button>
  </div>
);

export type GameErrorBoundaryProps = {
  children: ReactNode;
  /** Leaves the broken game for the clubhouse. */
  onHome: () => void;
};

type GameErrorBoundaryState = { failed: boolean };

/**
 * Catches render-time errors inside the game screen.
 *
 * Mount, event, and Phaser-loop failures never reach a React boundary, so the
 * mount lifecycle owns those paths; this boundary covers the remaining case -
 * a component inside the screen throwing during render.
 */
export class GameErrorBoundary extends Component<
  GameErrorBoundaryProps,
  GameErrorBoundaryState
> {
  state: GameErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): GameErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[game] a game render failed; showing the napping screen.', error, info);
    }
  }

  render(): ReactNode {
    if (this.state.failed) {
      return <NappingScreen onHome={this.props.onHome} />;
    }

    return this.props.children;
  }
}