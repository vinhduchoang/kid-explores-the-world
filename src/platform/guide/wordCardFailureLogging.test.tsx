import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { WordExposure } from '../contract';
import { createFakeSpeech, createRealQueue } from './__fixtures__/guideUiFixtures';
import { WordCard } from './WordCard';

/**
 * A failed exposure write never blocks a word moment (CK-44, CK-15). These
 * tests pin the development-only evidence that makes the swallowed storage
 * failure diagnosable, and prove production stays silent while the card still
 * closes as found.
 */

const WORD_ID = 'magma';

/** Renders a card whose `found` write rejects with a storage error. */
const renderFailingCard = () => {
  const failure = new Error('quota');
  const profile = {
    recordExposure: vi.fn((_wordId: string, type: WordExposure['type']) =>
      type === 'found' ? Promise.reject(failure) : Promise.resolve(),
    ),
  };
  const onResolve = vi.fn<(found: boolean) => void>();

  render(
    <WordCard
      wordId={WORD_ID}
      narration={createRealQueue(createFakeSpeech())}
      profile={profile}
      onResolve={onResolve}
    />,
  );

  return { failure, onResolve };
};

/** Finds the correct picture and waits for the card to resolve. */
const chooseCorrectPicture = async (onResolve: ReturnType<typeof vi.fn>): Promise<void> => {
  fireEvent.click(screen.getByTestId(`word-choice-${WORD_ID}`));
  await waitFor(() => expect(onResolve).toHaveBeenCalledWith(true));
};

/** The message every swallowed best-effort card action logs in development. */
const QUIET_FAILURE_MESSAGE = '[guide] A best-effort word-card action failed; play continues.';

/** A profile whose heard and tapped writes reject with distinct errors. */
const createFailingExposureStore = (heardFailure: Error, tappedFailure: Error) => ({
  recordExposure: vi.fn((_wordId: string, type: WordExposure['type']) => {
    if (type === 'heard') {
      return Promise.reject(heardFailure);
    }
    if (type === 'tapped') {
      return Promise.reject(tappedFailure);
    }
    return Promise.resolve();
  }),
});

/** A narration whose pronunciations reject, exercising the fire-and-forget path. */
const createFailingNarration = (speechFailure: Error) => ({
  sayWord: vi.fn(() => Promise.reject(speechFailure)),
  cancel: vi.fn(),
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('word card failure logging in development', () => {
  it('warns with the caught error when a found exposure cannot be saved', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { failure, onResolve } = renderFailingCard();

    await chooseCorrectPicture(onResolve);

    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[guide] A found exposure could not be saved; the card still succeeds.',
    );
    expect(warning.mock.calls[0][1]).toBe(failure);
  });
});

describe('word card failure logging in production', () => {
  it('stays silent when a found exposure cannot be saved while the card still succeeds', async () => {
    vi.stubEnv('DEV', false);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { onResolve } = renderFailingCard();

    await chooseCorrectPicture(onResolve);

    expect(warning).not.toHaveBeenCalled();
  });
});

describe('word card best-effort action logging in development', () => {
  it('warns with the caught error when heard, tapped, or sayWord fails', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const heardFailure = new Error('heard write failed');
    const tappedFailure = new Error('tapped write failed');
    const speechFailure = new Error('speech failed');

    render(
      <WordCard
        wordId={WORD_ID}
        narration={createFailingNarration(speechFailure)}
        profile={createFailingExposureStore(heardFailure, tappedFailure)}
        onResolve={vi.fn()}
      />,
    );

    await waitFor(() => expect(warning).toHaveBeenCalledTimes(1));
    expect(warning.mock.calls[0][0]).toBe(QUIET_FAILURE_MESSAGE);
    expect(warning.mock.calls[0][1]).toBe(heardFailure);

    fireEvent.click(screen.getByTestId('word-card-tap'));

    await waitFor(() => expect(warning).toHaveBeenCalledTimes(3));
    const warnedErrors = warning.mock.calls.map((call) => call[1]);
    expect(warnedErrors).toEqual(expect.arrayContaining([speechFailure, tappedFailure]));
    expect(warning.mock.calls.every((call) => call[0] === QUIET_FAILURE_MESSAGE)).toBe(true);
  });
});

describe('word card best-effort action logging in production', () => {
  it('stays silent when heard, tapped, or sayWord fails while the moment continues', async () => {
    vi.stubEnv('DEV', false);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onResolve = vi.fn<(found: boolean) => void>();

    render(
      <WordCard
        wordId={WORD_ID}
        narration={createFailingNarration(new Error('speech failed'))}
        profile={createFailingExposureStore(new Error('heard failed'), new Error('tapped failed'))}
        onResolve={onResolve}
      />,
    );

    fireEvent.click(screen.getByTestId('word-card-tap'));
    fireEvent.click(screen.getByTestId(`word-choice-${WORD_ID}`));

    await waitFor(() => expect(onResolve).toHaveBeenCalledWith(true));
    expect(warning).not.toHaveBeenCalled();
  });
});