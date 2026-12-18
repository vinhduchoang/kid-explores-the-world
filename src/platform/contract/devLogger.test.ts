import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDevLogger } from './devLogger';

/**
 * The shared DEV-only logger (log-before-swallowing; CK-24).
 *
 * Vitest runs in development mode, so a swallowed error must reach the console
 * with the caller's tag, the message, and the error preserved.
 */

describe('createDevLogger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('prefixes the message with the tag and preserves the error', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = new Error('storage down');

    createDevLogger('volcano-rescue')('a save failed.', error);

    expect(warn).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith('[volcano-rescue] a save failed.', error);
  });

  it('binds each game to its own tag', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    createDevLogger('shadow-puppet')('a line could not play.', undefined);

    expect(warn).toHaveBeenCalledWith('[shadow-puppet] a line could not play.', undefined);
  });

  it('keeps a one-argument warning in its exact one-argument form', () => {
    // Some swallowed-failure tests pin the exact argument list, so a warning
    // logged without an error must not gain a trailing `undefined` argument.
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    createDevLogger('volcano-rescue')('story save is unreadable; starting fresh.');

    expect(warn.mock.calls).toHaveLength(1);
    expect(warn).toHaveBeenCalledWith('[volcano-rescue] story save is unreadable; starting fresh.');
  });
});