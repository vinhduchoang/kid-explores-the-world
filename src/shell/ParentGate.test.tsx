import { act, fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { verifyPin } from './pin';
import { settingsStore } from '../platform/storage/settingsStore';
import { shellStore } from './store';
import {
  bindFreshSettings,
  enterPin,
  GATE_TIMERS,
  holdFor,
  renderGate,
  seedPin,
  waitForStore,
} from './__fixtures__/gateHarness';

/**
 * The parent gate end to end (BR-15, CK-17, CK-39): a short hold opens
 * nothing; a 3 s hold opens the pad; a wrong PIN keeps the gate and the parent
 * area closed; a correct PIN unlocks and navigates; first-run set/confirm
 * covers the mismatch restart and the stored credential.
 */

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...GATE_TIMERS] });
  bindFreshSettings();
  shellStore.setState({ ...shellStore.getInitialState(), screen: 'hub' });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('hold boundary', () => {
  it('a short hold (2 999 ms) opens nothing and the release resets the ring', () => {
    const view = renderGate();

    fireEvent.pointerDown(view.getByTestId('parent-gate-gear'));
    act(() => {
      vi.advanceTimersByTime(2_999);
    });
    fireEvent.pointerUp(view.getByTestId('parent-gate-gear'));

    expect(view.queryByTestId('pin-pad')).toBeNull();
    expect(view.getByTestId('parent-gate-hint')).toBeInTheDocument();
    expect(shellStore.getState().screen).toBe('hub');
    expect(shellStore.getState().parentUnlocked).toBe(false);
    expect(view.getByTestId('parent-gate-ring').style.background).not.toContain('360deg');
  });

  it('a full 3 000 ms hold opens the PIN pad', () => {
    const view = renderGate();

    holdFor(view, 3_000);

    expect(view.getByTestId('pin-pad')).toBeInTheDocument();
    expect(view.getByTestId('parent-gate-ring').style.background).toContain('360deg');
    // The store stays locked while the pad waits for the PIN.
    expect(shellStore.getState().parentUnlocked).toBe(false);
  });
});

describe('first-run setup', () => {
  it('sets and confirms a PIN; a matching confirm stores the credential and unlocks', async () => {
    const view = renderGate();
    holdFor(view, 3_000);

    expect(view.getByTestId('pin-pad')).toHaveAttribute('data-mode', 'set');

    enterPin(view, '1234');
    expect(view.getByTestId('pin-pad')).toHaveAttribute('data-mode', 'confirm');
    expect(shellStore.getState().screen).toBe('hub');

    enterPin(view, '1234');
    await waitForStore(() => shellStore.getState().screen === 'parent');

    expect(shellStore.getState().parentUnlocked).toBe(true);
    const credential = settingsStore.getState().settings.pin;
    expect(credential).toBeDefined();
    await expect(verifyPin('1234', credential!)).resolves.toBe(true);
    expect(JSON.stringify(credential)).not.toContain('1234');
    expect(view.queryByTestId('pin-pad')).toBeNull();
  });

  it('a confirm mismatch restarts setup without unlocking', () => {
    const view = renderGate();
    holdFor(view, 3_000);

    enterPin(view, '1234');
    enterPin(view, '9999');

    expect(view.getByTestId('pin-pad')).toHaveAttribute('data-mode', 'set');
    expect(view.getByTestId('pin-error')).toHaveTextContent('The PINs do not match');
    expect(settingsStore.getState().settings.pin).toBeUndefined();
    expect(shellStore.getState().screen).toBe('hub');
    expect(shellStore.getState().parentUnlocked).toBe(false);
  });

  it('closing the setup pad returns to the clubhouse with no credential', () => {
    const view = renderGate();
    holdFor(view, 3_000);

    fireEvent.click(view.getByTestId('pin-close'));

    expect(view.queryByTestId('pin-pad')).toBeNull();
    expect(shellStore.getState().screen).toBe('hub');
    expect(shellStore.getState().parentUnlocked).toBe(false);
    expect(settingsStore.getState().settings.pin).toBeUndefined();
  });
});

describe('verification', () => {
  it('a 3 s hold plus a wrong PIN keeps the gate closed', async () => {
    await seedPin('1234');
    const view = renderGate();
    holdFor(view, 3_000);

    expect(view.getByTestId('pin-pad')).toHaveAttribute('data-mode', 'verify');
    enterPin(view, '0000');

    // The observable failure is the pad closing while the store stays locked.
    await waitForStore(() => view.queryByTestId('pin-pad') === null);
    expect(shellStore.getState().parentUnlocked).toBe(false);
    expect(shellStore.getState().screen).toBe('hub');
    expect(view.getByTestId('parent-gate-hint')).toHaveTextContent('Incorrect PIN');
  });

  it('a 3 s hold plus the correct PIN unlocks and navigates', async () => {
    await seedPin('1234');
    const view = renderGate();
    holdFor(view, 3_000);

    enterPin(view, '1234');
    await waitForStore(() => shellStore.getState().screen === 'parent');

    expect(shellStore.getState().parentUnlocked).toBe(true);
    expect(view.queryByTestId('pin-pad')).toBeNull();
  });
});

describe('fail closed without crypto', () => {
  it('shows the unavailable message and never unlocks', () => {
    vi.stubGlobal('crypto', {});
    const view = renderGate();
    holdFor(view, 3_000);

    expect(view.getByTestId('pin-pad')).toHaveAttribute('data-mode', 'verify');
    expect(view.getByTestId('pin-pad')).toHaveTextContent('PIN is unavailable');
    expect(view.queryByTestId('pin-key-1')).toBeNull(); // no keypad: no entry path
    expect(shellStore.getState().parentUnlocked).toBe(false);

    fireEvent.click(view.getByTestId('pin-close'));
    expect(view.queryByTestId('pin-pad')).toBeNull();
    expect(shellStore.getState().screen).toBe('hub');
    expect(shellStore.getState().parentUnlocked).toBe(false);
  });
});