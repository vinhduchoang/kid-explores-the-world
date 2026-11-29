import { StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { splashTapToPlay } from '../platform/content/ui-strings';
import { AppProviders } from './AppProviders';
import { createBootOnce } from './boot';
import { Shell } from './Shell';
import { shellStore } from './store';

/**
 * Provider composition and boot-once behavior (CK-8, CK-34): the splash
 * renders inside the audio → narration → guide stack, and React StrictMode's
 * double effect still runs the boot exactly once.
 */

beforeEach(() => {
  shellStore.setState(shellStore.getInitialState(), true);
});

describe('AppProviders', () => {
  it('renders the splash and runs the injected boot once under StrictMode', async () => {
    const boot = vi.fn(async () => undefined);

    render(
      <StrictMode>
        <AppProviders boot={boot}>
          <Shell />
        </AppProviders>
      </StrictMode>,
    );

    expect(await screen.findByText(splashTapToPlay.display)).toBeInTheDocument();
    expect(shellStore.getState().screen).toBe('splash');
    expect(boot).toHaveBeenCalledTimes(1);
  });

  it('createBootOnce memoizes concurrent and repeated calls', async () => {
    const run = vi.fn(async () => undefined);
    const once = createBootOnce(run);

    await Promise.all([once(), once()]);
    await once();

    expect(run).toHaveBeenCalledTimes(1);
  });
});