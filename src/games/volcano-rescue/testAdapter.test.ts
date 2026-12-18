import { describe, expect, it } from 'vitest';

import type { GameTestAdapter, TargetRect } from '../../platform/contract';
import { createStoryState } from './storyMachine';
import {
  bindGameTestAdapter,
  loadingRescueSnapshot,
  type RescueTestSnapshot,
} from './testAdapter';

/**
 * The E2E adapter's pinned snapshot shape (the step-10 reader seam).
 *
 * The snapshot crosses `window.__sciencePups` as JSON, so every field must
 * survive structured cloning and carry exactly the keys the E2E lane reads.
 * The binding installs the live readers into the shell-owned record and
 * restores the loading answers on teardown. Snapshots are detached copies:
 * mutating one never touches the live state (CK-26).
 */

/** Every pinned snapshot key, sorted. */
const SNAPSHOT_KEYS = [
  'activeStepIds',
  'badgeEarned',
  'beat',
  'chapter',
  'parts',
  'recapPicturesVisible',
  'roundsDone',
  'stamps',
  'status',
  'zone',
].toSorted();

/** A live reader target with a fixed snapshot and rect. */
const createTarget = (snapshot: RescueTestSnapshot) => {
  const rect: TargetRect = { x: 10, y: 20, width: 30, height: 40 };
  const completed: string[] = [];
  return {
    completed,
    snapshotForTest: () => snapshot,
    targetRectForTest: (id: string) => (id === 'cart' ? rect : null),
    completeTestStep: (id: string) => {
      completed.push(id);
    },
  };
};

describe('loadingRescueSnapshot', () => {
  it('exposes exactly the pinned JSON-safe fields', () => {
    const snapshot = loadingRescueSnapshot();
    const state = createStoryState();

    expect(Object.keys(snapshot).toSorted()).toEqual(SNAPSHOT_KEYS);
    expect(snapshot.status).toBe('loading');
    expect(snapshot.chapter).toBe(state.chapter);
    expect(snapshot.beat).toBe(state.beat);
    expect(snapshot.zone).toBe(state.zone);
    expect(snapshot.parts).toEqual([]);
    expect(snapshot.roundsDone).toBe(0);
    expect(snapshot.stamps).toEqual([]);
    expect(snapshot.badgeEarned).toBe(false);
    expect(snapshot.recapPicturesVisible).toBe(false);
    expect(snapshot.activeStepIds).toEqual([]);
  });

  it('survives a JSON round trip without loss', () => {
    const snapshot = loadingRescueSnapshot();

    expect(JSON.parse(JSON.stringify(snapshot))).toEqual(snapshot);
  });

  it('hands out detached copies: mutating one never alters the next', () => {
    const first = loadingRescueSnapshot();
    first.parts.push('wheels');
    first.stamps.push(1);

    expect(loadingRescueSnapshot().parts).toEqual([]);
    expect(loadingRescueSnapshot().stamps).toEqual([]);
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

    expect(adapter.state()).toEqual(loadingRescueSnapshot());
    expect(adapter.targetRect('cart')).toBeNull();
    expect(() => adapter.complete('ch1-talk')).not.toThrow();
  });

  it('installs the live readers and restores the loading answers on teardown', () => {
    const live: RescueTestSnapshot = {
      ...loadingRescueSnapshot(),
      status: 'playing',
      activeStepIds: ['ch1-talk'],
    };
    const target = createTarget(live);
    const adapter: GameTestAdapter = {
      state: () => undefined,
      targetRect: () => null,
      complete: () => undefined,
    };
    const removeBinding = bindGameTestAdapter(adapter, () => target);

    expect(adapter.state()).toEqual(live);
    expect(adapter.targetRect('cart')).toEqual({ x: 10, y: 20, width: 30, height: 40 });
    expect(adapter.targetRect('pump')).toBeNull();
    adapter.complete('ch1-talk');
    expect(target.completed).toEqual(['ch1-talk']);

    removeBinding();

    expect(adapter.state()).toEqual(loadingRescueSnapshot());
    expect(adapter.targetRect('cart')).toBeNull();
    expect(() => adapter.complete('ch1-talk')).not.toThrow();
  });
});