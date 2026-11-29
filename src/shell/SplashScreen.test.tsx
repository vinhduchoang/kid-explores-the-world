import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { splashTapToPlay } from '../platform/content/ui-strings';
import { SplashScreen } from './SplashScreen';

/**
 * The splash tap is the one gesture that unlocks browser audio and speech
 * (CK-34). It must run both unlocks once and enter the hub exactly once, even
 * under a rapid double tap or a blocked audio context.
 */

type SplashProps = Parameters<typeof SplashScreen>[0];

const renderSplash = (overrides: Partial<SplashProps> = {}) => {
  const props: SplashProps = {
    unlockAudio: vi.fn(async () => undefined),
    warmUpVoice: vi.fn(),
    onStart: vi.fn(),
    ...overrides,
  };
  render(<SplashScreen {...props} />);
  return props;
};

describe('SplashScreen', () => {
  it('shows the bilingual tap pair with display text above mother text', () => {
    renderSplash();

    expect(screen.getByTestId('bilingual-display')).toHaveTextContent(splashTapToPlay.display);
    expect(screen.getByTestId('bilingual-mother')).toHaveTextContent(splashTapToPlay.mother);
  });

  it('starts on keyboard Enter as well as a pointer tap', async () => {
    const user = userEvent.setup();
    const props = renderSplash();

    await user.tab();
    expect(screen.getByTestId('splash-screen')).toHaveFocus();
    await user.keyboard('{Enter}');

    await waitFor(() => expect(props.onStart).toHaveBeenCalledTimes(1));
    expect(props.unlockAudio).toHaveBeenCalledTimes(1);
  });

  it('warms up voice, unlocks audio, then enters the hub', async () => {
    const order: string[] = [];
    const props = renderSplash({
      warmUpVoice: vi.fn(() => order.push('warm-up')),
      unlockAudio: vi.fn(async () => {
        order.push('unlock');
      }),
      onStart: vi.fn(() => order.push('start')),
    });

    fireEvent.click(screen.getByTestId('splash-screen'));

    await waitFor(() => expect(props.onStart).toHaveBeenCalledTimes(1));
    expect(order).toEqual(['warm-up', 'unlock', 'start']);
  });

  it('does not double-navigate when tapped again while the unlock is pending', async () => {
    let settleUnlock!: () => void;
    const props = renderSplash({
      unlockAudio: vi.fn(
        () =>
          new Promise<void>((resolve) => {
            settleUnlock = resolve;
          }),
      ),
    });

    fireEvent.click(screen.getByTestId('splash-screen'));
    fireEvent.click(screen.getByTestId('splash-screen'));

    expect(props.unlockAudio).toHaveBeenCalledTimes(1);
    expect(props.onStart).not.toHaveBeenCalled();

    settleUnlock();
    await waitFor(() => expect(props.onStart).toHaveBeenCalledTimes(1));
  });

  it('does not double-navigate after the first tap already started the hub', async () => {
    const props = renderSplash();

    fireEvent.click(screen.getByTestId('splash-screen'));
    await waitFor(() => expect(props.onStart).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByTestId('splash-screen'));
    await Promise.resolve();

    expect(props.onStart).toHaveBeenCalledTimes(1);
  });

  it('still enters the hub when the audio context is blocked', async () => {
    const props = renderSplash({
      unlockAudio: vi.fn(async () => {
        throw new Error('autoplay blocked');
      }),
    });

    fireEvent.click(screen.getByTestId('splash-screen'));

    await waitFor(() => expect(props.onStart).toHaveBeenCalledTimes(1));
    expect(props.warmUpVoice).toHaveBeenCalledTimes(1);
  });
});