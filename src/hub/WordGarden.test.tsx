import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { NarrationApi } from '../platform/contract';
import { wordGardenEmpty } from '../platform/content/ui-strings';
import {
  createFakeSpeech,
  createRealQueue,
} from '../platform/guide/__fixtures__/guideUiFixtures';
import { createProfileStoreHarness } from '../platform/storage/profileStoreFixtures';
import { WordGarden } from './WordGarden';

/**
 * The Word Garden derives cards only from `found` exposures, appears without a
 * reload when a card is earned, and speaks both pronunciations on a card tap.
 */

const silentWordNarration = (): Pick<NarrationApi, 'sayWord'> => ({
  sayWord: vi.fn(async () => undefined),
});

const record = async (
  store: ReturnType<typeof createProfileStoreHarness>['store'],
  wordId: string,
  type: 'heard' | 'tapped' | 'found',
): Promise<void> => {
  await act(async () => {
    await store.getState().recordExposure(wordId, type);
  });
};

describe('WordGarden', () => {
  it('starts empty with the bilingual collect-words line and a visual placeholder', () => {
    const { store } = createProfileStoreHarness();

    render(<WordGarden profile={store} narration={silentWordNarration()} onClose={vi.fn()} />);

    expect(screen.getByTestId('word-garden-empty')).toBeInTheDocument();
    expect(screen.getByText(wordGardenEmpty.display)).toBeInTheDocument();
    expect(screen.getByText(wordGardenEmpty.mother)).toBeInTheDocument();
  });

  it('shows only found cards, in first-found order', async () => {
    const { store } = createProfileStoreHarness();

    await record(store, 'lava', 'found');
    await record(store, 'rock', 'heard');
    await record(store, 'volcano', 'found');

    render(<WordGarden profile={store} narration={silentWordNarration()} onClose={vi.fn()} />);

    const cards = screen.getAllByTestId(/^garden-card-/);
    expect(cards.map((card) => card.getAttribute('data-testid'))).toEqual([
      'garden-card-lava',
      'garden-card-volcano',
    ]);
    expect(screen.queryByTestId('garden-card-rock')).toBeNull();
  });

  it('adds a newly found card without a reload and keeps heard words out', async () => {
    const { store } = createProfileStoreHarness();

    render(<WordGarden profile={store} narration={silentWordNarration()} onClose={vi.fn()} />);
    expect(screen.getByTestId('word-garden-empty')).toBeInTheDocument();

    await record(store, 'volcano', 'heard');
    expect(screen.queryByTestId('garden-card-volcano')).toBeNull();

    await record(store, 'volcano', 'found');
    expect(screen.getByTestId('garden-card-volcano')).toBeInTheDocument();
    expect(screen.queryByTestId('word-garden-empty')).toBeNull();
  });

  it('plays both pronunciations when a card is tapped', async () => {
    const { store } = createProfileStoreHarness();
    const speech = createFakeSpeech();
    const queue = createRealQueue(speech);

    await record(store, 'volcano', 'found');

    render(<WordGarden profile={store} narration={{ sayWord: queue.sayWord }} onClose={vi.fn()} />);

    await act(async () => {
      fireEvent.click(screen.getByTestId('garden-card-volcano'));
    });

    expect(speech.utterances).toHaveLength(2);
    expect(speech.utterances.map((utterance) => utterance.lang)).toEqual(['en', 'vi']);
    expect(speech.utterances.map((utterance) => utterance.text)).toEqual([
      'volcano',
      'núi lửa',
    ]);
  });

  it('closes from the 96 px close control', () => {
    const { store } = createProfileStoreHarness();
    const onClose = vi.fn();

    render(<WordGarden profile={store} narration={silentWordNarration()} onClose={onClose} />);
    fireEvent.click(screen.getByTestId('word-garden-close'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});