import { Component, type ErrorInfo, type ReactNode } from 'react';

import { BilingualText } from '../platform/content/BilingualText';
import { homeButton, nappingBody, nappingTitle } from '../platform/content/ui-strings';
import { shellStore } from './store';

/**
 * The top-level render fallback for the whole shell (CK-44).
 *
 * A render error in any screen must not leave the child on a blank page. The
 * boundary shows the friendly bilingual napping copy with a 96 px home control,
 * resets to the splash screen, and re-renders. Games keep their own finer
 * `GameErrorBoundary` inside the game screen (step 17).
 */

type ShellErrorBoundaryProps = { children: ReactNode };
type ShellErrorBoundaryState = { failed: boolean };

export class ShellErrorBoundary extends Component<
  ShellErrorBoundaryProps,
  ShellErrorBoundaryState
> {
  state: ShellErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ShellErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[shell] a screen render failed; showing the fallback.', error, info);
    }
  }

  private goHome = (): void => {
    shellStore.getState().goSplash();
    this.setState({ failed: false });
  };

  render(): ReactNode {
    if (!this.state.failed) {
      return this.props.children;
    }

    return (
      <div className="shell-fallback" data-testid="shell-fallback">
        <BilingualText text={nappingTitle} size="title" />
        <BilingualText text={nappingBody} />
        <button
          type="button"
          className="shell-fallback__home touch-target"
          onClick={this.goHome}
        >
          <BilingualText text={homeButton} as="span" />
        </button>
      </div>
    );
  }
}