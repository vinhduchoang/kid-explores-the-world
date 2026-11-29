import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  readErrorBuffer,
  resetErrorBuffer,
} from '../platform/diagnostics/localDiagnostics';
import { createModuleHarness } from './__fixtures__/gameHostFixtures';
import { renderGameScreenWithModule } from './__fixtures__/gameScreenFixtures';

/**
 * The About last-error buffer's game feeder (CK-57; design §14.9): `host.fail`
 * — both a rejected mount and an in-game failure — records the error message
 * into the bounded local buffer, so the parent Area's Diagnostics section can
 * show what happened without any payload leaving the device.
 */

beforeEach(() => {
  resetErrorBuffer();
});

describe('host.fail feeds the diagnostics buffer', () => {
  it('records a rejected mount as a game error', async () => {
    const harness = createModuleHarness(async () => {
      throw new Error('fixture mount exploded');
    });
    const { view } = renderGameScreenWithModule(harness);

    await waitFor(() => expect(view.getByTestId('game-napping')).toBeInTheDocument());

    const entries = readErrorBuffer();
    expect(entries.some((entry) => entry.source === 'game')).toBe(true);
    expect(entries.map((entry) => entry.message)).toContain('fixture mount exploded');
  });

  it('records an in-game host.fail call without capturing the payload', async () => {
    const harness = createModuleHarness(async (host) => {
      const secretError = new Error('lava stage blew up') as Error & { pin: string };
      secretError.pin = 'needle-5678';
      host.fail(secretError);
    });
    const { view } = renderGameScreenWithModule(harness);

    await waitFor(() => expect(view.getByTestId('game-napping')).toBeInTheDocument());

    const entries = readErrorBuffer();
    expect(entries.some((entry) => entry.message === 'lava stage blew up')).toBe(true);
    // The buffer keeps the message only: no secret field survives.
    expect(JSON.stringify(entries)).not.toContain('needle');
  });

  it('keeps only the bounded message shape for every recorded entry', async () => {
    const harness = createModuleHarness(async () => {
      throw new Error('second fixture failure');
    });
    const { view } = renderGameScreenWithModule(harness);

    await waitFor(() => expect(view.getByTestId('game-napping')).toBeInTheDocument());

    for (const entry of readErrorBuffer()) {
      expect(Object.keys(entry).toSorted()).toEqual(['at', 'message', 'source']);
    }
  });
});