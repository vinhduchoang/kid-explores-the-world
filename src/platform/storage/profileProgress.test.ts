import { describe, expect, it } from 'vitest';

import { createProfileStoreHarness } from './profileStoreFixtures';

describe('star awards', () => {
  it('adds one star per award and caps at the requested maximum', async () => {
    const { profileStorage, store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano']);

    await store.getState().awardStar('volcano', 3);
    expect(store.getState().getStars('volcano')).toBe(1);

    await store.getState().awardStar('volcano', 3);
    await store.getState().awardStar('volcano', 3);
    expect(store.getState().getStars('volcano')).toBe(3);

    await store.getState().awardStar('volcano', 3);
    await store.getState().awardStar('volcano', 3);
    expect(store.getState().getStars('volcano')).toBe(3);
    expect(await profileStorage.get('stars')).toEqual({ volcano: 3 });
  });

  it('stops at the requested maximum below the platform cap', async () => {
    const { store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano']);

    for (let award = 0; award < 4; award++) {
      await store.getState().awardStar('volcano', 2);
    }

    expect(store.getState().getStars('volcano')).toBe(2);
  });

  it('never exceeds the platform maximum of three even when a larger max is requested', async () => {
    const { store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano']);

    for (let award = 0; award < 5; award++) {
      await store.getState().awardStar('volcano', 10);
    }

    expect(store.getState().getStars('volcano')).toBe(3);
  });

  it('never lowers a star already earned when a smaller max arrives', async () => {
    const { store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano']);
    await store.getState().awardStar('volcano', 3);
    await store.getState().awardStar('volcano', 3);

    await store.getState().awardStar('volcano', 1);

    expect(store.getState().getStars('volcano')).toBe(2);
  });

  it('reports zero for a game that has no stars yet', () => {
    const { store } = createProfileStoreHarness();

    expect(store.getState().getStars('volcano')).toBe(0);
  });
});

describe('resetting stars', () => {
  it('clears one game only and preserves word-bank history', async () => {
    const { profileStorage, store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano', 'teach-cog']);
    await store.getState().awardStar('volcano', 3);
    await store.getState().awardStar('volcano', 3);
    await store.getState().awardStar('teach-cog', 3);
    await store.getState().recordExposure('lava', 'found', 1);

    await store.getState().resetStars('volcano');

    expect(store.getState().getStars('volcano')).toBe(0);
    expect(store.getState().getStars('teach-cog')).toBe(1);
    expect(store.getState().getExposureCounts('lava')).toEqual({ heard: 0, tapped: 0, found: 1 });
    expect(await profileStorage.get('stars')).toEqual({ 'teach-cog': 1 });
    expect(await profileStorage.get('wordExposures')).toHaveLength(1);
  });

  it('clears every game when no game id is given and still preserves exposures', async () => {
    const { store } = createProfileStoreHarness();
    await store.getState().seedEnabledGames(['volcano', 'teach-cog']);
    await store.getState().awardStar('volcano', 3);
    await store.getState().awardStar('teach-cog', 3);
    await store.getState().recordExposure('lava', 'found', 1);

    await store.getState().resetStars();

    expect(store.getState().profile.stars).toEqual({});
    expect(store.getState().getGarden()).toEqual(['lava']);
  });
});

describe('word exposures', () => {
  it('records distinct exposure types and derives the garden from found events', async () => {
    const { profileStorage, store } = createProfileStoreHarness();
    await store.getState().recordExposure('lava', 'heard', 1);
    await store.getState().recordExposure('lava', 'tapped', 2);
    await store.getState().recordExposure('lava', 'found', 3);

    expect(store.getState().getExposureCounts('lava')).toEqual({ heard: 1, tapped: 1, found: 1 });
    expect(store.getState().getGarden()).toEqual(['lava']);
    expect(await profileStorage.get('wordExposures')).toEqual([
      { wordId: 'lava', type: 'heard', at: 1 },
      { wordId: 'lava', type: 'tapped', at: 2 },
      { wordId: 'lava', type: 'found', at: 3 },
    ]);
  });

  it('uses the current time when the caller omits a timestamp', async () => {
    const { store } = createProfileStoreHarness();
    const before = Date.now();

    await store.getState().recordExposure('lava', 'heard');

    const recorded = store.getState().profile.wordExposures[0];
    expect(recorded.at).toBeGreaterThanOrEqual(before);
    expect(recorded.at).toBeLessThanOrEqual(Date.now());
  });

  it('accumulates a shared word ID across games into one garden entry', async () => {
    const { store } = createProfileStoreHarness();
    await store.getState().recordExposure('lava', 'heard', 1);
    await store.getState().recordExposure('lava', 'found', 2);
    await store.getState().recordExposure('lava', 'found', 3);

    expect(store.getState().getGarden()).toEqual(['lava']);
    expect(store.getState().getExposureCounts('lava')).toEqual({ heard: 1, tapped: 0, found: 2 });
  });
});