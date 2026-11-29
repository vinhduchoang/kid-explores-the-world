import { beforeEach, describe, expect, it } from 'vitest';

import {
  installDiagnosticsListeners,
  MAX_ERROR_ENTRIES,
  MAX_ERROR_MESSAGE_LENGTH,
  readErrorBuffer,
  recordDiagnosticError,
  resetErrorBuffer,
} from './localDiagnostics';

/**
 * The diagnostics error buffer (CK-57; design §14.9): a bounded, message-only
 * store fed by the window listeners. Entries carry only a timestamp, source,
 * and clipped message — never payloads, content, or PIN material — and
 * everything stays on the device.
 */

beforeEach(() => {
  resetErrorBuffer();
});

describe('the bounded error buffer', () => {
  it('keeps only the newest ten entries, newest first', () => {
    for (let index = 1; index <= 12; index += 1) {
      recordDiagnosticError(new Error(`boom ${index}`), 'game');
    }

    const entries = readErrorBuffer();
    expect(entries).toHaveLength(MAX_ERROR_ENTRIES);
    expect(entries[0].message).toBe('boom 12');
    expect(entries.at(-1)?.message).toBe('boom 3');
  });

  it('collapses a duplicate message recorded within the same second', () => {
    recordDiagnosticError(new Error('same failure'), 'game', 5_000);
    recordDiagnosticError(new Error('same failure'), 'window-error', 5_100);

    expect(readErrorBuffer()).toHaveLength(1);
  });

  it('keeps the same message when it recurs after the window', () => {
    recordDiagnosticError(new Error('recurrent'), 'game', 5_000);
    recordDiagnosticError(new Error('recurrent'), 'game', 7_001);

    expect(readErrorBuffer()).toHaveLength(2);
  });

  it('clips oversized messages to the boundary', () => {
    recordDiagnosticError(new Error('x'.repeat(500)), 'game');

    const [entry] = readErrorBuffer();
    expect(entry?.message).toHaveLength(MAX_ERROR_MESSAGE_LENGTH + 1);
    expect(entry?.message.endsWith('…')).toBe(true);
  });
});

describe('privacy of the buffer', () => {
  it('stores exactly at, source, and message — never a payload', () => {
    const secretError = new Error('read failed') as Error & {
      pin?: Record<string, unknown>;
      progress?: Record<string, unknown>;
    };
    secretError.pin = { hash: 'needle-pin-secret' };
    secretError.progress = { stars: 'needle-progress-secret' };

    recordDiagnosticError(secretError, 'game', 42);

    expect(readErrorBuffer()).toEqual([{ at: 42, source: 'game', message: 'read failed' }]);
  });

  it('discards secret fields carried by window and rejection events', () => {
    installDiagnosticsListeners();
    const secret = new Error('window blew up') as Error & { pin: string };
    secret.pin = 'needle-1234';
    window.dispatchEvent(new ErrorEvent('error', { error: secret, message: secret.message }));

    const entries = readErrorBuffer();
    expect(entries.map((entry) => entry.message)).toEqual(['window blew up']);
    expect(JSON.stringify(entries)).not.toContain('needle');
  });
});

describe('window listeners', () => {
  it('installs once, records both event kinds, and removes on cleanup', () => {
    const cleanup = installDiagnosticsListeners();

    window.dispatchEvent(new ErrorEvent('error', { message: 'sync failure' }));
    window.dispatchEvent(
      Object.assign(new Event('unhandledrejection'), { reason: new Error('async failure') }),
    );

    expect(readErrorBuffer().map((entry) => entry.message)).toEqual([
      'async failure',
      'sync failure',
    ]);
    expect(readErrorBuffer().map((entry) => entry.source)).toEqual([
      'unhandledrejection',
      'window-error',
    ]);

    cleanup();
    const countAfterCleanup = readErrorBuffer().length;
    window.dispatchEvent(new ErrorEvent('error', { message: 'after cleanup' }));
    expect(readErrorBuffer()).toHaveLength(countAfterCleanup);
  });

  it('accepts a second install after cleanup, listening again', () => {
    const cleanup = installDiagnosticsListeners();
    cleanup();
    resetErrorBuffer();
    installDiagnosticsListeners();

    window.dispatchEvent(new ErrorEvent('error', { message: 'second session' }));

    expect(readErrorBuffer().map((entry) => entry.message)).toEqual(['second session']);
    installDiagnosticsListeners()();
  });
});