import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { shellStore } from '../../shell/store';
import { resetPwaRegister, simulatePwaRegistered } from '../../test/pwaRegisterStub';
import type { StorageBackend } from '../storage/backend';
import { createDefaultSettings } from '../storage/defaults';
import { createSettingsStorage } from '../storage/namespace';
import { bindSettingsStorage, settingsStore } from '../storage/settingsStore';
import { usePwaUpdate } from './usePwaUpdate';

/**
 * The update-check timestamp is diagnostics metadata only (CK-25; design
 * §14.8). A failed settings write never breaks registration; these tests pin
 * the development-only evidence that makes the swallowed failure diagnosable,
 * and prove production stays silent while the session still keeps the value.
 */

const WARNING_MESSAGE = '[pwa] the update-check time could not be stored.';

/** A `settings:*` backend whose writes reject, like full or blocked storage. */
const createRejectingBackend = (failure: Error): StorageBackend => ({
  get: async () => undefined,
  set: async () => {
    throw failure;
  },
  remove: async () => undefined,
  keys: async () => [],
});

/** Binds rejecting settings storage and mounts the registration hook. */
const mountRegistrationWithFailingWrite = (failure: Error): void => {
  bindSettingsStorage(createSettingsStorage(createRejectingBackend(failure)));
  settingsStore.getState().hydrate(createDefaultSettings());
  renderHook(() => usePwaUpdate());
};

/** Fires the generated registration callback, then lets its write settle. */
const completeRegistration = async (): Promise<void> => {
  await act(async () => {
    simulatePwaRegistered();
  });
  // The rejection travels through the storage promise chain; one more turn
  // proves the catch handler ran before a silence assertion.
  await act(async () => {
    await Promise.resolve();
  });
};

beforeEach(() => {
  resetPwaRegister();
  shellStore.setState(shellStore.getInitialState(), true);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('update-check metadata logging in development', () => {
  it('warns with the caught error when the check time cannot be stored', async () => {
    const failure = new Error('settings storage is not writable');
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mountRegistrationWithFailingWrite(failure);

    await completeRegistration();

    await waitFor(() => expect(warning).toHaveBeenCalledTimes(1));
    expect(warning.mock.calls[0][0]).toBe(WARNING_MESSAGE);
    expect(warning.mock.calls[0][1]).toBe(failure);
  });
});

describe('update-check metadata logging in production', () => {
  it('stays silent when the check time cannot be stored while the session keeps it', async () => {
    vi.stubEnv('DEV', false);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mountRegistrationWithFailingWrite(new Error('settings storage is not writable'));

    await completeRegistration();

    expect(settingsStore.getState().lastUpdateCheckAt).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
    expect(warning).not.toHaveBeenCalled();
  });
});