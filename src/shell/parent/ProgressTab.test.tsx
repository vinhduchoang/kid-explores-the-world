import { fireEvent, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Profile } from '../../platform/contract';
import { createMemoryBackend } from '../../platform/storage/backend';
import { createDefaultProfile } from '../../platform/storage/defaults';
import { createProfileStorage } from '../../platform/storage/namespace';
import { bindProfileStorage, profileStore } from '../../platform/storage/profileStore';
import { SYNTHETIC_CATALOGUE } from './__fixtures__/syntheticCatalogue';
import { ProgressTab } from './ProgressTab';

/**
 * The Progress tab (BR-4, CK-18; Gap #8): per-game stars, reset one, and reset
 * all. Resetting clears stars only — the word-exposure history survives both
 * reset paths, so the Word Garden is never emptied by a reset.
 */

const STORED_PROFILE: Profile = {
  ...createDefaultProfile(),
  seeded: true,
  enabledGameIds: ['volcano', 'teach-cog'],
  stars: { volcano: 2, 'teach-cog': 1 },
  wordExposures: [
    { wordId: 'lava', type: 'found', at: 1 },
    { wordId: 'robot', type: 'heard', at: 2 },
  ],
};

/** Binds a fresh profile backend for one test and returns it for reads. */
const bindProfile = (profile: Profile): ReturnType<typeof createMemoryBackend> => {
  const backend = createMemoryBackend();
  bindProfileStorage(createProfileStorage(backend));
  profileStore.getState().hydrate({ ...profile });
  return backend;
};

beforeEach(() => {
  bindProfile(STORED_PROFILE);
});

describe('star display', () => {
  it('renders each catalogue game with its stored star count', () => {
    const view = render(<ProgressTab catalogue={SYNTHETIC_CATALOGUE} />);

    expect(view.getByTestId('progress-stars-volcano')).toHaveTextContent('2 / 3');
    expect(view.getByTestId('progress-stars-teach-cog')).toHaveTextContent('1 / 3');
  });
});

describe('reset one', () => {
  it('clears only the selected game and preserves word history', async () => {
    const backend = bindProfile(STORED_PROFILE);
    await backend.set('profile:wordExposures', STORED_PROFILE.wordExposures);
    const view = render(<ProgressTab catalogue={SYNTHETIC_CATALOGUE} />);

    fireEvent.click(view.getByTestId('progress-reset-volcano'));

    await waitFor(() => expect(profileStore.getState().profile.stars).toEqual({ 'teach-cog': 1 }));
    await expect(backend.get('profile:stars')).resolves.toEqual({ 'teach-cog': 1 });
    expect(profileStore.getState().profile.wordExposures).toEqual(STORED_PROFILE.wordExposures);
    await expect(backend.get('profile:wordExposures')).resolves.toEqual(
      STORED_PROFILE.wordExposures,
    );
  });
});

describe('reset all', () => {
  it('clears every star and preserves word history', async () => {
    const backend = bindProfile(STORED_PROFILE);
    await backend.set('profile:wordExposures', STORED_PROFILE.wordExposures);
    const view = render(<ProgressTab catalogue={SYNTHETIC_CATALOGUE} />);

    fireEvent.click(view.getByTestId('progress-reset-all'));

    await waitFor(() => expect(profileStore.getState().profile.stars).toEqual({}));
    await expect(backend.get('profile:stars')).resolves.toEqual({});
    expect(profileStore.getState().profile.wordExposures).toEqual(STORED_PROFILE.wordExposures);
    await expect(backend.get('profile:wordExposures')).resolves.toEqual(
      STORED_PROFILE.wordExposures,
    );
  });
});

describe('guidance', () => {
  it('states that reset keeps word history', () => {
    const view = render(<ProgressTab catalogue={SYNTHETIC_CATALOGUE} />);

    expect(view.getByTestId('progress-keeps-words')).toHaveTextContent('Reset keeps word history');
  });
});