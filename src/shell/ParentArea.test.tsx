import { fireEvent, render, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PwaUpdateProvider } from '../platform/pwa/PwaUpdateProvider';
import { createNavigation, NavigationContext } from './navigation';
import { SYNTHETIC_CATALOGUE } from './parent/__fixtures__/syntheticCatalogue';
import { ParentArea } from './ParentArea';
import { shellStore } from './store';

/**
 * The five-tab parent area (BR-15, CK-18): exactly five tabs in the frozen
 * order, each opening its panel; switching to About keeps the shared chrome;
 * closing re-locks the gate and returns to the hub through the real navigation
 * and screen machine.
 */

const renderArea = (): ReturnType<typeof render> => {
  const navigation = createNavigation({
    store: shellStore,
    narration: { cancel: vi.fn() },
    guide: { cancelAll: vi.fn() },
    audio: { startMusicLoop: vi.fn(), stopMusic: vi.fn() },
  });

  return render(
    <PwaUpdateProvider>
      <NavigationContext.Provider value={navigation}>
        <ParentArea catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={['volcano', 'teach-cog']} />
      </NavigationContext.Provider>
    </PwaUpdateProvider>,
  );
};

const tabIds = (view: ReturnType<typeof render>): string[] =>
  Array.from(view.container.querySelectorAll('[role="tab"]')).map(
    (node) => node.getAttribute('data-testid') ?? '',
  );

beforeEach(() => {
  shellStore.setState({ ...shellStore.getInitialState(), screen: 'parent', parentUnlocked: true });
});

describe('the frozen five-tab order', () => {
  it('renders exactly five tabs in the frozen contract order', () => {
    const view = renderArea();

    expect(tabIds(view)).toEqual([
      'parent-tab-games',
      'parent-tab-language',
      'parent-tab-audio',
      'parent-tab-progress',
      'parent-tab-about',
    ]);
  });

  it('opens Games first with its rows and the close button beside the title', () => {
    const view = renderArea();

    expect(view.getByTestId('parent-panel-games')).toBeInTheDocument();
    expect(view.getByTestId('game-toggle-row-volcano')).toBeInTheDocument();
    expect(view.getByTestId('parent-area-close')).toBeInTheDocument();
  });
});

describe('tab switching', () => {
  it('switching to About keeps the parent chrome and shows the section frame', () => {
    const view = renderArea();

    fireEvent.click(view.getByTestId('parent-tab-about'));

    expect(view.getByTestId('parent-panel-about')).toBeInTheDocument();
    expect(within(view.getByTestId('parent-panel-about')).getByTestId('about-tab')).toBeInTheDocument();
    // The chrome survives the switch: close, title, and every tab remain.
    expect(view.getByTestId('parent-area-close')).toBeInTheDocument();
    expect(tabIds(view)).toHaveLength(5);
  });

  it.each([
    ['games', 'game-toggle-row-volcano'],
    ['language', 'language-display-select'],
    ['audio', 'audio-music-volume'],
    ['progress', 'progress-reset-all'],
    ['about', 'about-section-version'],
  ] as const)('the %s tab still opens its own panel', (tabId, markerTestId) => {
    const view = renderArea();

    fireEvent.click(view.getByTestId(`parent-tab-${tabId}`));

    expect(view.getByTestId(`parent-panel-${tabId}`)).toBeInTheDocument();
    expect(view.getByTestId(markerTestId)).toBeInTheDocument();
  });
});

describe('close behaviour', () => {
  it('closing re-locks the area and returns to the clubhouse', () => {
    const view = renderArea();
    fireEvent.click(view.getByTestId('parent-tab-about'));

    fireEvent.click(view.getByTestId('parent-area-close'));

    expect(shellStore.getState().screen).toBe('hub');
    expect(shellStore.getState().parentUnlocked).toBe(false);
  });
});