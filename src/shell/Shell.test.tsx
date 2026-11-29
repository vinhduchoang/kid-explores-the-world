import { act, render, screen } from '@testing-library/react';
import type { JSX } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AudioProvider } from '../platform/audio/AudioProvider';
import type { GameManifest, Screen } from '../platform/contract';
import { GuideProvider } from '../platform/guide/GuideProvider';
import { NarrationProvider } from '../platform/guide/NarrationProvider';
import GameSlot from './screens/GameSlot';
import HubSlot from './screens/HubSlot';
import ParentSlot, { ParentGateEntry } from './screens/ParentSlot';
import {
  DEFAULT_SHELL_SLOTS,
  Shell,
  ShellView,
  type ScreenSlotProps,
  type ShellSlots,
} from './Shell';
import { ShellErrorBoundary } from './ShellFallback';
import { shellStore } from './store';

/**
 * The shell renders each screen through its slot inside `data-screen-root`,
 * mounts one shared guide overlay everywhere, and shows the parent gear only
 * in the clubhouse (CK-24, CK-34, CK-39). Slot identity is asserted through
 * injected marker components, so these tests survive steps 15/16/17 replacing
 * the placeholder modules.
 */

const MANIFEST: GameManifest = {
  id: 'volcano',
  title: { display: 'Volcano Lab', mother: 'Phòng thí nghiệm núi lửa' },
  blurb: { display: 'Make it erupt', mother: 'Làm núi lửa phun trào' },
  icon: '/assets/games/volcano/icon.svg',
  accent: '#26547c',
  version: 1,
  targetWordIds: ['lava', 'rock', 'hot', 'magma', 'volcano', 'boom'],
};

const markerSlot =
  (name: string) =>
  ({ enabledGameIds }: ScreenSlotProps) => (
    <div data-testid={`slot-${name}`} data-enabled={enabledGameIds.join(' ')} />
  );

const SLOTS: ShellSlots = {
  hub: markerSlot('hub'),
  game: markerSlot('game'),
  parent: markerSlot('parent'),
  parentGate: () => <div data-testid="slot-parent-gate" />,
};

/** A component that always throws, to prove the top-level boundary catches it. */
const Bomb = (): JSX.Element => {
  throw new Error('render failed');
};

const renderView = (currentScreen: Screen) =>
  render(
    <ShellView
      screen={currentScreen}
      catalogue={[MANIFEST]}
      enabledGameIds={['volcano']}
      splash={<div data-testid="slot-splash" />}
      guideOverlay={<div data-testid="overlay-marker" />}
      slots={SLOTS}
    />,
  );

/**
 * The real shell over marker screens: steps 15/16/17 replace the real slots
 * (the real game screen, for example, correctly leaves an unknown game for the
 * hub), so overlay and screen-root wiring are tested through the slot seam.
 */
const renderShell = () =>
  render(
    <AudioProvider musicVolume={0.5} effectsVolume={0.7} screen="splash">
      <NarrationProvider>
        <GuideProvider>
          <Shell slots={SLOTS} />
        </GuideProvider>
      </NarrationProvider>
    </AudioProvider>,
  );

const SCREEN_TO_SLOT: Array<[Screen, string]> = [
  ['splash', 'slot-splash'],
  ['hub', 'slot-hub'],
  ['game', 'slot-game'],
  ['parent', 'slot-parent'],
];

beforeEach(() => {
  shellStore.setState(shellStore.getInitialState(), true);
});

describe('ShellView screen mapping', () => {
  it.each(SCREEN_TO_SLOT)('renders the %s screen through its slot', (currentScreen, slot) => {
    const view = renderView(currentScreen);

    expect(view.container.querySelector(`[data-screen-root="${currentScreen}"]`)).not.toBeNull();
    expect(view.getByTestId(slot)).toBeInTheDocument();
  });

  it('passes the enabled game IDs to the active slot', () => {
    const view = renderView('hub');

    expect(view.getByTestId('slot-hub')).toHaveAttribute('data-enabled', 'volcano');
  });

  it.each(SCREEN_TO_SLOT)('mounts exactly one shared overlay on %s', (currentScreen) => {
    const view = renderView(currentScreen);

    expect(view.getAllByTestId('overlay-marker')).toHaveLength(1);
    // The overlay lives outside the screen area, so it survives screen swaps.
    expect(view.getByTestId('overlay-marker').closest('[data-screen-root]')).toBeNull();
  });

  it('renders the parent gear only in the clubhouse', () => {
    const hub = renderView('hub');
    expect(hub.container.querySelector('[data-testid="slot-parent-gate"]')).not.toBeNull();
    hub.unmount();

    for (const currentScreen of ['splash', 'game', 'parent'] as const) {
      const view = renderView(currentScreen);
      expect(view.container.querySelector('[data-testid="slot-parent-gate"]')).toBeNull();
      view.unmount();
    }
  });
});

describe('default slot wiring', () => {
  it('uses the three slot modules and the hub gear entry', () => {
    expect(DEFAULT_SHELL_SLOTS).toEqual({
      hub: HubSlot,
      game: GameSlot,
      parent: ParentSlot,
      parentGate: ParentGateEntry,
    });
  });
});

describe('top-level fallback', () => {
  it('shows the bilingual fallback with a home control instead of a blank screen', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const view = render(
      <ShellErrorBoundary>
        <Bomb />
      </ShellErrorBoundary>,
    );

    expect(view.getByTestId('shell-fallback')).toBeInTheDocument();
    expect(view.getByRole('button')).toBeInTheDocument();
    consoleError.mockRestore();
  });
});

describe('Shell integration', () => {
  it('starts on the splash with one shared guide overlay', () => {
    const view = renderShell();

    expect(view.container.querySelector('[data-screen-root="splash"]')).not.toBeNull();
    expect(screen.getAllByTestId('guide-overlay')).toHaveLength(1);
    expect(screen.getByTestId('splash-screen')).toBeInTheDocument();
  });

  it('keeps exactly one guide overlay across every screen state', () => {
    const view = renderShell();

    act(() => shellStore.getState().goHub());
    expect(view.container.querySelector('[data-screen-root="hub"]')).not.toBeNull();
    expect(screen.getAllByTestId('guide-overlay')).toHaveLength(1);

    act(() => shellStore.setState({ screen: 'game', currentGameId: 'volcano' }));
    expect(view.container.querySelector('[data-screen-root="game"]')).not.toBeNull();
    expect(screen.getAllByTestId('guide-overlay')).toHaveLength(1);

    act(() => {
      shellStore.getState().unlockParentArea();
      shellStore.getState().goParentArea();
    });
    expect(view.container.querySelector('[data-screen-root="parent"]')).not.toBeNull();
    expect(screen.getAllByTestId('guide-overlay')).toHaveLength(1);
  });
});