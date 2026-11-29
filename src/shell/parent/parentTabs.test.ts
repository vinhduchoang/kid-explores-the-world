import { render } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';

import { ParentArea } from '../ParentArea';
import { ParentGate } from '../ParentGate';
import type { Navigation } from '../navigation';
import { NavigationContext } from '../navigation';
import ParentSlot, { ParentGateEntry } from '../screens/ParentSlot';
import { isParentTabId, PARENT_TABS, type ParentTabId } from './parentTabs';

/**
 * The five-tab parent contract is frozen (BR-4, BR-15, CK-18). These tests pin
 * the IDs, their order, the runtime guard, and the slot module that step 16
 * replaced: the default export must be the real `ParentArea` and the named
 * export the real `ParentGate`.
 */

/** An inert navigation for slot renders; ParentArea only calls it on close. */
const INERT_NAVIGATION: Navigation = {
  navigateToHub: () => undefined,
  navigateToGame: () => false,
  navigateToParentArea: () => false,
  exitParentArea: () => undefined,
  exitGame: () => undefined,
};

describe('frozen parent tabs', () => {
  it('is exactly five tabs in the supported order', () => {
    expect(PARENT_TABS).toEqual(['games', 'language', 'audio', 'progress', 'about']);
    expect(PARENT_TABS).toHaveLength(5);
  });

  it('accepts every declared tab and rejects an unknown ID', () => {
    for (const tab of PARENT_TABS) {
      expect(isParentTabId(tab)).toBe(true);
    }
    expect(isParentTabId('settings')).toBe(false);
    expect(isParentTabId('')).toBe(false);
  });

  it('the union rejects an unknown tab ID at compile time', () => {
    // @ts-expect-error — 'settings' is not one of the five frozen tab IDs.
    const invalid: ParentTabId = 'settings';
    expect(invalid).toBe('settings');
  });
});

describe('ParentSlot', () => {
  it('default-exports the real parent area and the named gate entry', () => {
    expect(ParentSlot).toBe(ParentArea);
    expect(ParentGateEntry).toBe(ParentGate);
  });

  it('renders the real parent area without any step-14 placeholder markers', () => {
    const view = render(
      createElement(
        NavigationContext.Provider,
        { value: INERT_NAVIGATION },
        createElement(ParentSlot, { catalogue: [], enabledGameIds: [] }),
      ),
    );

    expect(view.container.querySelector('[data-screen-placeholder]')).toBeNull();
    expect(view.getByTestId('parent-area')).toBeInTheDocument();
  });
});