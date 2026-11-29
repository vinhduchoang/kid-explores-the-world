import { afterEach, describe, expect, it, vi } from 'vitest';

import { createFakePort, createQueue, segment } from './__fixtures__/narrationFixtures';

/**
 * Speech is best effort: a failed segment never interrupts play and ducking
 * still ends (CK-44). These tests pin the development-only evidence that makes
 * the swallowed failure diagnosable, and prove production stays silent.
 */

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('narration failure logging in development', () => {
  it('warns with the caught error when a segment fails', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fake = createFakePort();
    const duckEnd = vi.fn();
    const queue = createQueue(fake, { onDuckEnd: duckEnd });
    fake.failNext();

    await queue.speakSegments([segment('bad', 'en')]);

    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe('[narration] a segment failed; play continues.');
    expect(warning.mock.calls[0][1]).toBe(fake.failure);
    expect(duckEnd).toHaveBeenCalledTimes(1);
  });
});

describe('narration failure logging in production', () => {
  it('stays silent when a segment fails while the queue keeps its fallback', async () => {
    vi.stubEnv('DEV', false);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fake = createFakePort();
    const duckEnd = vi.fn();
    const queue = createQueue(fake, { onDuckEnd: duckEnd });
    fake.failNext();

    await expect(queue.speakSegments([segment('bad', 'en')])).resolves.toBeUndefined();

    expect(warning).not.toHaveBeenCalled();
    expect(duckEnd).toHaveBeenCalledTimes(1);
  });
});