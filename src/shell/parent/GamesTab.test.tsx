import { fireEvent, render, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';

import { createMemoryBackend } from '../../platform/storage/backend';
import { createDefaultProfile } from '../../platform/storage/defaults';
import { createProfileStorage } from '../../platform/storage/namespace';
import { bindProfileStorage, profileStore } from '../../platform/storage/profileStore';
import { SYNTHETIC_CATALOGUE } from './__fixtures__/syntheticCatalogue';
import { GamesTab } from './GamesTab';

/**
 * The Games tab against a synthetic two-game catalogue (BR-4, CK-18): no real
 * game folder is required; the entries are injected. Toggling one game changes
 * only its enabled state; the target-word preview renders every declared word
 * from the shared lexicon; and the production source carries no game-ID
 * literal and no static game import.
 */

const bindProfile = (enabled: readonly string[]): void => {
  bindProfileStorage(createProfileStorage(createMemoryBackend()));
  profileStore.getState().hydrate({
    ...createDefaultProfile(),
    seeded: true,
    enabledGameIds: [...enabled],
  });
};

beforeEach(() => {
  bindProfile(['volcano', 'teach-cog']);
});

describe('catalogue rows', () => {
  it('renders one toggle row per injected catalogue game', () => {
    const view = render(
      <GamesTab catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={['volcano', 'teach-cog']} />,
    );

    expect(view.getByTestId('game-toggle-row-volcano')).toBeInTheDocument();
    expect(view.getByTestId('game-toggle-row-teach-cog')).toBeInTheDocument();
    expect(view.getByTestId('game-toggle-volcano')).toHaveAttribute('aria-checked', 'true');
    expect(view.getByTestId('game-toggle-teach-cog')).toHaveAttribute('aria-checked', 'true');
  });

  it('previews every declared target word of both games', () => {
    const view = render(
      <GamesTab catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={['volcano', 'teach-cog']} />,
    );

    for (const wordId of ['magma', 'hot', 'volcano', 'lava', 'boom', 'rock']) {
      const chip = view.getByTestId(`game-word-volcano-${wordId}`);
      expect(chip).toHaveTextContent(wordId);
    }
    for (const wordId of ['robot', 'learn', 'shape', 'sort', 'color', 'toy']) {
      const chip = view.getByTestId(`game-word-teach-cog-${wordId}`);
      expect(chip).toHaveTextContent(wordId);
    }
  });
});

describe('toggling', () => {
  it('disabling volcano changes only volcano; teach-cog is untouched', async () => {
    const view = render(
      <GamesTab catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={['volcano', 'teach-cog']} />,
    );

    fireEvent.click(view.getByTestId('game-toggle-volcano'));

    await waitFor(() =>
      expect(profileStore.getState().profile.enabledGameIds).toEqual(['teach-cog']),
    );
    // The shell re-renders with the freshly subscribed enabled list.
    view.rerender(
      <GamesTab catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={['teach-cog']} />,
    );
    expect(view.getByTestId('game-toggle-volcano')).toHaveAttribute('aria-checked', 'false');
    expect(view.getByTestId('game-toggle-teach-cog')).toHaveAttribute('aria-checked', 'true');
  });

  it('re-enabling restores the game to the enabled list', async () => {
    bindProfile(['teach-cog']);
    const view = render(
      <GamesTab catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={['teach-cog']} />,
    );

    fireEvent.click(view.getByTestId('game-toggle-volcano'));

    await waitFor(() =>
      expect(profileStore.getState().profile.enabledGameIds).toEqual(['teach-cog', 'volcano']),
    );
    view.rerender(
      <GamesTab catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={['teach-cog', 'volcano']} />,
    );
    expect(view.getByTestId('game-toggle-volcano')).toHaveAttribute('aria-checked', 'true');
  });

  it('persists the enabled list through the profile namespace', async () => {
    const backend = createMemoryBackend();
    bindProfileStorage(createProfileStorage(backend));
    profileStore.getState().hydrate({
      ...createDefaultProfile(),
      seeded: true,
      enabledGameIds: ['volcano'],
    });
    const view = render(
      <GamesTab catalogue={SYNTHETIC_CATALOGUE} enabledGameIds={['volcano']} />,
    );

    fireEvent.click(view.getByTestId('game-toggle-volcano'));
    await waitFor(async () => {
      await expect(backend.get('profile:enabledGameIds')).resolves.toEqual([]);
    });
  });
});

describe('injection boundary', () => {
  it('the source contains no game-ID literal and no static game import', () => {
    const source = readFileSync(join(process.cwd(), 'src/shell/parent/GamesTab.tsx'), 'utf8');

    expect(source).not.toMatch(/(volcano|teach-cog)/);
    expect(source).not.toMatch(/from ['"].*\/games\//);
  });
});