import { useMemo, type JSX } from 'react';
import { useStore } from 'zustand';

import type { NarrationApi, WordEntry } from '../platform/contract';
import { BilingualText } from '../platform/content/BilingualText';
import { getWord } from '../platform/content/lexicon';
import { wordGarden, wordGardenEmpty } from '../platform/content/ui-strings';
import { profileStore, type ProfileStoreApi } from '../platform/storage/profileStore';
import { HubDialog } from './HubDialog';

import './wordGarden.css';

/**
 * The Word Garden overlay (BR-13, CK-15).
 *
 * Cards come from `profileStore.getGarden()`, which projects only `found`
 * exposures, so a heard-but-not-found word never appears. The component
 * subscribes to the exposure array, so a card earned while the garden is open
 * appears immediately without a reload. Tapping a card calls `sayWord`, which
 * speaks the display pronunciation and then the mother pronunciation.
 */

export type WordGardenProps = {
  /** App-wide `profile:*` store by default; tests inject an isolated store. */
  profile?: ProfileStoreApi;
  /** The shared narration port; `sayWord` plays both pronunciations. */
  narration: Pick<NarrationApi, 'sayWord'>;
  onClose: () => void;
};

/**
 * Subscribes to exposures, not the derived list: `getGarden()` builds a new
 * array, so using it as a Zustand selector would re-render forever.
 */
const useGardenWordIds = (profile: ProfileStoreApi): string[] => {
  const exposures = useStore(profile, (state) => state.profile.wordExposures);
  return useMemo(() => profile.getState().getGarden(), [profile, exposures]);
};

const GardenCard = ({ word, onTap }: { word: WordEntry; onTap: () => void }): JSX.Element => (
  <li className="hub-garden__cell">
    <button
      type="button"
      className="hub-garden__card touch-target"
      data-testid={`garden-card-${word.id}`}
      aria-label={`${word.display}. ${word.mother}`}
      onClick={onTap}
    >
      <img className="hub-garden__picture" src={word.image} alt="" />
      <BilingualText text={word} size="caption" as="span" />
    </button>
  </li>
);

const GardenEmptyState = (): JSX.Element => (
  <div className="hub-garden__empty" data-testid="word-garden-empty">
    <img
      className="hub-garden__empty-icon"
      src="/assets/hub/garden.svg"
      alt=""
      aria-hidden="true"
    />
    <BilingualText text={wordGardenEmpty} size="body" />
  </div>
);

export const WordGarden = ({
  profile = profileStore,
  narration,
  onClose,
}: WordGardenProps): JSX.Element => {
  const wordIds = useGardenWordIds(profile);
  const words = wordIds
    .map(getWord)
    .filter((word): word is WordEntry => word !== undefined);

  const handleCardTap = (wordId: string): void => {
    // Speech is best effort: a missing voice must not break the garden.
    void narration.sayWord(wordId).catch((error: unknown) => {
      if (import.meta.env.DEV) {
        console.warn('[word-garden] a tapped word could not be spoken.', error);
      }
    });
  };

  return (
    <HubDialog title={wordGarden} testId="word-garden" onClose={onClose}>
      {words.length === 0 ? (
        <GardenEmptyState />
      ) : (
        <ul className="hub-garden__grid">
          {words.map((word) => (
            <GardenCard key={word.id} word={word} onTap={() => handleCardTap(word.id)} />
          ))}
        </ul>
      )}
    </HubDialog>
  );
};