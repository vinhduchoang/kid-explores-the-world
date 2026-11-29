import { fireEvent, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createMemoryBackend } from '../../platform/storage/backend';
import { createDefaultSettings } from '../../platform/storage/defaults';
import { createSettingsStorage } from '../../platform/storage/namespace';
import { bindSettingsStorage, settingsStore } from '../../platform/storage/settingsStore';
import { PinSetupForm } from './PinSetupForm';

/**
 * The inline new-PIN flow (CK-56): a set step, then a confirm step; a short or
 * mismatching second entry restarts setup without saving; a matching pair is
 * hashed through the same credential path as the gate and persisted under
 * `settings:*`, after which the parent has a working PIN again.
 */

const enter = (view: ReturnType<typeof render>, pin: string): void => {
  fireEvent.change(view.getByTestId('backup-pin-input'), { target: { value: pin } });
};

const submit = (view: ReturnType<typeof render>): void => {
  fireEvent.click(view.getByTestId('backup-pin-submit'));
};

beforeEach(() => {
  bindSettingsStorage(createSettingsStorage(createMemoryBackend()));
  settingsStore.getState().hydrate(createDefaultSettings());
});

describe('the set-then-confirm flow', () => {
  it('saves a hashed credential only after a matching confirmation', async () => {
    const onSaved = vi.fn();
    const view = render(<PinSetupForm onSaved={onSaved} />);

    expect(view.getByTestId('backup-pin-required')).toHaveTextContent('removed the PIN');
    expect(view.getByTestId('backup-pin-error')).toBeEmptyDOMElement();

    enter(view, '2468');
    submit(view);
    expect(view.getByText('Enter the PIN again')).toBeInTheDocument();
    expect(settingsStore.getState().settings.pin).toBeUndefined();

    enter(view, '2468');
    submit(view);

    await waitFor(() => expect(settingsStore.getState().settings.pin).toBeDefined());
    const credential = settingsStore.getState().settings.pin;
    expect(credential).toMatchObject({ v: 1, alg: 'PBKDF2-SHA256', iterations: 210_000 });
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it('restarts setup on a mismatching confirmation, storing nothing', () => {
    const view = render(<PinSetupForm onSaved={vi.fn()} />);

    enter(view, '1357');
    submit(view);
    enter(view, '2468');
    submit(view);

    expect(view.getByTestId('backup-pin-error')).toHaveTextContent('do not match');
    expect(view.getByText('Set a 4-digit PIN')).toBeInTheDocument();
    expect(settingsStore.getState().settings.pin).toBeUndefined();
  });

  it('refuses a short entry instead of treating it as a PIN', () => {
    const view = render(<PinSetupForm onSaved={vi.fn()} />);

    enter(view, '12');
    submit(view);

    expect(view.getByTestId('backup-pin-error')).toHaveTextContent('exactly 4 digits');
    expect(settingsStore.getState().settings.pin).toBeUndefined();
  });

  it('strips non-digits so a PIN can never contain letters', () => {
    const view = render(<PinSetupForm onSaved={vi.fn()} />);

    fireEvent.change(view.getByTestId('backup-pin-input'), { target: { value: '12a4' } });

    expect(view.getByTestId('backup-pin-input')).toHaveValue('124');
  });
});