import { StrictMode } from 'react';

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  createFakeSpeech,
  createRealQueue,
  createWordCardHarness,
} from './__fixtures__/guideUiFixtures';
import { WordCard, type WordCardProps } from './WordCard';

const WORD_ID = 'magma';

/** Renders the card over an isolated profile store and a real narration queue. */
const renderCard = (overrides: Partial<WordCardProps> = {}) => {
  const harness = createWordCardHarness();
  const speech = createFakeSpeech();
  const onResolve = vi.fn<(found: boolean) => void>();
  const onCelebrate = vi.fn<() => void>();

  render(
    <WordCard
      wordId={WORD_ID}
      narration={createRealQueue(speech)}
      profile={harness.profile}
      onResolve={onResolve}
      onCelebrate={onCelebrate}
      {...overrides}
    />,
  );

  return { ...harness, speech, onResolve, onCelebrate };
};

const spoken = (speech: ReturnType<typeof createFakeSpeech>) =>
  speech.utterances.map(({ text, lang }) => ({ text, lang }));

describe('WordCard', () => {
  it('records exactly one heard exposure when it opens, even under StrictMode', () => {
    const harness = createWordCardHarness();

    render(
      <StrictMode>
        <WordCard
          wordId={WORD_ID}
          narration={createRealQueue(createFakeSpeech())}
          profile={harness.profile}
          onResolve={vi.fn()}
        />
      </StrictMode>,
    );

    expect(harness.store.getState().getExposureCounts(WORD_ID)).toEqual({
      heard: 1,
      tapped: 0,
      found: 0,
    });
  });

  it('plays one display and one mother pronunciation and records tapped on a card tap', async () => {
    const { speech, store } = renderCard();

    await userEvent.click(screen.getByTestId('word-card-tap'));
    await waitFor(() => expect(speech.utterances).toHaveLength(2));

    expect(spoken(speech)).toEqual([
      { text: 'magma', lang: 'en' },
      { text: 'mắc-ma', lang: 'vi' },
    ]);
    expect(store.getState().getExposureCounts(WORD_ID)).toEqual({
      heard: 1,
      tapped: 1,
      found: 0,
    });
  });

  it('offers 2-3 unique pictures and keeps the card open after a wrong choice', async () => {
    const { speech, store, onResolve } = renderCard();

    const choices = screen.getAllByTestId(/^word-choice-/);
    expect(choices.length).toBeGreaterThanOrEqual(2);
    expect(choices.length).toBeLessThanOrEqual(3);
    expect(new Set(choices.map((choice) => choice.getAttribute('data-word-id'))).size).toBe(
      choices.length,
    );
    const imageSources = choices.map((choice) => choice.querySelector('img')?.getAttribute('src'));
    expect(new Set(imageSources).size).toBe(choices.length);
    expect(screen.getByTestId(`word-choice-${WORD_ID}`)).toBeInTheDocument();

    const wrong = choices.find((choice) => choice.getAttribute('data-word-id') !== WORD_ID);
    expect(wrong).toBeDefined();
    await userEvent.click(wrong as HTMLElement);

    expect(screen.getByTestId('word-card')).toBeInTheDocument();
    expect(screen.getByTestId(`word-choice-${wrong?.getAttribute('data-word-id')}`)).toHaveClass(
      'word-card__choice--wrong',
    );
    expect(store.getState().getExposureCounts(WORD_ID).found).toBe(0);
    expect(onResolve).not.toHaveBeenCalled();
    // The gentle re-prompt re-says both pronunciations of the target word.
    await waitFor(() => expect(speech.utterances).toHaveLength(2));
  });

  it('records found, enters the garden, and resolves true on the correct choice', async () => {
    const { store, onResolve, onCelebrate } = renderCard();

    await userEvent.click(screen.getByTestId('word-card-tap'));
    await userEvent.click(screen.getByTestId(`word-choice-${WORD_ID}`));
    await waitFor(() => expect(onResolve).toHaveBeenCalledWith(true));

    expect(store.getState().getExposureCounts(WORD_ID)).toEqual({
      heard: 1,
      tapped: 1,
      found: 1,
    });
    expect(store.getState().getGarden()).toContain(WORD_ID);
    expect(onCelebrate).toHaveBeenCalledTimes(1);
  });

  it('closes on skip without recording found', async () => {
    const { store, onResolve } = renderCard();

    await userEvent.click(screen.getByTestId('word-card-skip'));

    expect(onResolve).toHaveBeenCalledWith(false);
    expect(store.getState().getExposureCounts(WORD_ID).found).toBe(0);
    expect(store.getState().getGarden()).not.toContain(WORD_ID);
  });

  it('still closes as found when recording the exposure fails', async () => {
    const failingStore = { recordExposure: vi.fn().mockRejectedValue(new Error('quota')) };
    const onResolve = vi.fn<(found: boolean) => void>();
    const onCelebrate = vi.fn<() => void>();

    render(
      <WordCard
        wordId={WORD_ID}
        narration={createRealQueue(createFakeSpeech())}
        profile={failingStore}
        onResolve={onResolve}
        onCelebrate={onCelebrate}
      />,
    );

    await userEvent.click(screen.getByTestId(`word-choice-${WORD_ID}`));

    await waitFor(() => expect(onResolve).toHaveBeenCalledWith(true));
    expect(onCelebrate).toHaveBeenCalledTimes(1);
  });

  it('keeps both words visible when the picture fails to load', () => {
    renderCard();

    fireEvent.error(screen.getByTestId('word-card-image'));

    expect(screen.getByTestId('word-card-placeholder')).toBeInTheDocument();
    const cardFace = within(screen.getByTestId('word-card-tap'));
    expect(cardFace.getByTestId('bilingual-display')).toHaveTextContent('magma');
    expect(cardFace.getByTestId('bilingual-mother')).toHaveTextContent('mắc-ma');
  });
});