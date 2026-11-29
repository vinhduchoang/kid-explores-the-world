import { act, fireEvent, render, waitFor, type RenderResult } from '@testing-library/react';
import { expect, vi } from 'vitest';

import { createMemoryBackend } from '../../platform/storage/backend';
import { createDefaultSettings } from '../../platform/storage/defaults';
import { createSettingsStorage } from '../../platform/storage/namespace';
import { bindSettingsStorage, settingsStore } from '../../platform/storage/settingsStore';
import { createNavigation, NavigationContext } from '../navigation';
import { hashPin } from '../pin';
import { ParentGate } from '../ParentGate';
import { shellStore } from '../store';

/**
 * Shared parent-gate test harness (BR-15, CK-17).
 *
 * Fake timers drive the 3 000 ms hold; the PBKDF2 promise settles on real
 * event-loop turns, so `waitForStore` switches to real timers for its short
 * poll and restores the fake clock (restarting it at zero) afterwards — safe
 * because no gate timer is pending once the hold has opened the pad.
 */

export const GATE_TIMERS = [
  'setTimeout',
  'clearTimeout',
  'performance',
  'requestAnimationFrame',
  'cancelAnimationFrame',
] as const;

/**
 * Waits on real timers until `predicate` holds, then restores the fake clock.
 *
 * The gate's failure path commits its state update on a promise turn after the
 * event handler returns, so Testing Library's act-aware polling is required:
 * a bare timer loop would never see the commit until the enclosing act exits.
 */
export const waitForStore = async (predicate: () => boolean): Promise<void> => {
  vi.useRealTimers();
  try {
    // Two seconds matches the old poll budget and leaves slow CI room to settle.
    await waitFor(() => expect(predicate()).toBe(true), { timeout: 2_000 });
  } finally {
    vi.useFakeTimers({ toFake: [...GATE_TIMERS] });
  }
};

/** Hydrates a pre-hashed PIN (test-only iteration count) so verify is fast. */
export const seedPin = async (pin: string): Promise<void> => {
  settingsStore.getState().hydrate({
    ...createDefaultSettings(),
    pin: await hashPin(pin, { iterations: 1_000 }),
  });
};

/** Binds a fresh `settings:*` memory backend and default settings. */
export const bindFreshSettings = (): void => {
  bindSettingsStorage(createSettingsStorage(createMemoryBackend()));
  settingsStore.getState().hydrate(createDefaultSettings());
};

/** Renders the gate with a real navigation over the app-wide shell store. */
export const renderGate = (): RenderResult => {
  const navigation = createNavigation({
    store: shellStore,
    narration: { cancel: vi.fn() },
    guide: { cancelAll: vi.fn() },
    audio: { startMusicLoop: vi.fn(), stopMusic: vi.fn() },
  });

  return render(
    <NavigationContext.Provider value={navigation}>
      <ParentGate />
    </NavigationContext.Provider>,
  );
};

/** Presses the gear and advances the fake clock by the hold time. */
export const holdFor = (view: RenderResult, milliseconds: number): RenderResult => {
  fireEvent.pointerDown(view.getByTestId('parent-gate-gear'));
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
  return view;
};

/** Taps the keypad digits of a four-digit PIN in order. */
export const enterPin = (view: RenderResult, pin: string): void => {
  for (const digit of pin) {
    fireEvent.click(view.getByTestId(`pin-key-${digit}`));
  }
};