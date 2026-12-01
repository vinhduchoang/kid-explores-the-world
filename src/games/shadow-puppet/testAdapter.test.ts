import { describe, expect, it } from 'vitest';

import type { GameTestAdapter, TargetRect } from '../../platform/contract';
import { createStoryState } from './storyMachine';
import {
  bindGameTestAdapter,
  loadingFestivalSnapshot,
  type FestivalTestSnapshot,
} from './testAdapter';

/**
 * The E2E adapter's pinned snapshot shape (step 11 seam for the E2E suite).
 *
 * The snapshot crosses `window.__sciencePups` as JSON, so every field must
 * survive structured cloning and carry exactly the keys step 14 reads. The
 * binding installs the live readers into the shell-owned record and restores
 * the loading answers on teardown.
 */

/** Every pinned snapshot key, sorted. */
const SNAPSHOT_KEYS = [
  'activeStepIds',
  'badgeEarned',
  'beat',
  'detents',
  'inShow',
  'lamp',
  'mission',
  'missionsDone',
  'placed',
  'recapPicturesVisible',
  'stamps',
  'status',
].toSorted();

/** A live reader target with a fixed snapshot and rect. */
const createTarget = (snapshot: FestivalTestSnapshot) => {
  const rect: TargetRect = { x: 10, y: 20, width: 30, height: 40 };
  const completed: string[] = [];
  return {
    completed,
    snapshotForTest: () => snapshot,
    targetRectForTest: (id: string) => (id === 'lamp' ? rect : null),
    completeTestStep: (id: string) => {
      completed.push(id);
    },
  };
};

describe('loadingFestivalSnapshot', () => {
  it('exposes exactly the pinned JSON-safe fields', () => {
    const snapshot = loadingFestivalSnapshot();
    const state = createStoryState();

    expect(Object.keys(snapshot).toSorted()).toEqual(SNAPSHOT_KEYS);
    expect(snapshot.status).toBe('loading');
    expect(snapshot.mission).toBe(state.mission);
    expect(snapshot.beat).toBe(state.beat);
    expect(snapshot.lamp).toBe(state.lamp);
    expect(snapshot.placed).toEqual({});
    expect(snapshot.detents).toEqual({});
    expect(snapshot.missionsDone).toEqual([]);
    expect(snapshot.badgeEarned).toBe(false);
    expect(snapshot.stamps).toEqual([]);
    expect(snapshot.recapPicturesVisible).toBe(false);
    expect(snapshot.activeStepIds).toEqual([]);
    expect(snapshot.inShow).toBe(false);
  });

  it('survives a JSON round trip without loss', () => {
    const snapshot = loadingFestivalSnapshot();

    expect(JSON.parse(JSON.stringify(snapshot))).toEqual(snapshot);
  });
});

describe('bindGameTestAdapter', () => {
  it('is inert when the build supplies no adapter', () => {
    const removeBinding = bindGameTestAdapter(undefined, () => null);

    expect(() => removeBinding()).not.toThrow();
  });

  it('serves the loading answers before a scene exists', () => {
    const adapter: GameTestAdapter = {
      state: () => undefined,
      targetRect: () => null,
      complete: () => undefined,
    };
    bindGameTestAdapter(adapter, () => null);

    expect(adapter.state()).toEqual(loadingFestivalSnapshot());
    expect(adapter.targetRect('lamp')).toBeNull();
    expect(() => adapter.complete('m1-lamp')).not.toThrow();
  });

  it('installs the live readers and restores the loading answers on teardown', () => {
    const live: FestivalTestSnapshot = {
      ...loadingFestivalSnapshot(),
      status: 'playing',
      activeStepIds: ['m1-lamp'],
    };
    const target = createTarget(live);
    const adapter: GameTestAdapter = {
      state: () => undefined,
      targetRect: () => null,
      complete: () => undefined,
    };
    const removeBinding = bindGameTestAdapter(adapter, () => target);

    expect(adapter.state()).toEqual(live);
    expect(adapter.targetRect('lamp')).toEqual({ x: 10, y: 20, width: 30, height: 40 });
    expect(adapter.targetRect('bell')).toBeNull();
    adapter.complete('m1-lamp');
    expect(target.completed).toEqual(['m1-lamp']);

    removeBinding();

    expect(adapter.state()).toEqual(loadingFestivalSnapshot());
    expect(adapter.targetRect('lamp')).toBeNull();
    expect(() => adapter.complete('m1-lamp')).not.toThrow();
  });
});