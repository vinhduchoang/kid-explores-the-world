import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { shellStore } from '../../shell/store';
import {
  resetPwaRegister,
  updateServiceWorkerCalls,
} from '../../test/pwaRegisterStub';
import { readBuildStamp } from '../build/buildStamp';
import {
  getUpdatePolicy,
  UPDATE_STALENESS_THRESHOLD_DAYS,
  usePwaUpdate,
} from './usePwaUpdate';

/**
 * The advisory staleness policy (CK-25, CK-54; BR-18, BR-22).
 *
 * The policy is pure and local: it only labels how long a waiting update has
 * been available. `recommended` is still advisory — nothing in this module can
 * apply an update, and severity never triggers one.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = Date.parse('2026-03-01T12:00:00.000Z');
const availableSinceDaysAgo = (days: number): number => NOW - days * DAY_MS;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

beforeEach(() => {
  resetPwaRegister();
  shellStore.setState(shellStore.getInitialState(), true);
});

describe('getUpdatePolicy boundaries', () => {
  it('reports no wait and zero days when no update is waiting', () => {
    expect(
      getUpdatePolicy({ needRefresh: false, availableSince: availableSinceDaysAgo(30), now: NOW }),
    ).toEqual({ waiting: false, daysAvailable: 0, severity: 'normal' });
  });

  it('reports a wait with zero days when the local start time is unknown', () => {
    expect(
      getUpdatePolicy({ needRefresh: true, availableSince: null, now: NOW }),
    ).toEqual({ waiting: true, daysAvailable: 0, severity: 'normal' });
  });

  it('stays normal below the staleness threshold (BVA: threshold - 1)', () => {
    const days = UPDATE_STALENESS_THRESHOLD_DAYS - 1;
    expect(
      getUpdatePolicy({ needRefresh: true, availableSince: availableSinceDaysAgo(days), now: NOW }),
    ).toEqual({ waiting: true, daysAvailable: days, severity: 'normal' });
  });

  it('recommends at the threshold (BVA: threshold)', () => {
    const days = UPDATE_STALENESS_THRESHOLD_DAYS;
    expect(
      getUpdatePolicy({ needRefresh: true, availableSince: availableSinceDaysAgo(days), now: NOW }),
    ).toEqual({ waiting: true, daysAvailable: days, severity: 'recommended' });
  });

  it('recommends above the threshold (BVA: threshold + 1)', () => {
    const days = UPDATE_STALENESS_THRESHOLD_DAYS + 1;
    expect(
      getUpdatePolicy({ needRefresh: true, availableSince: availableSinceDaysAgo(days), now: NOW }),
    ).toEqual({ waiting: true, daysAvailable: days, severity: 'recommended' });
  });

  it('counts whole days, so just under the threshold stays normal', () => {
    const policy = getUpdatePolicy({
      needRefresh: true,
      availableSince: NOW - UPDATE_STALENESS_THRESHOLD_DAYS * DAY_MS + 1,
      now: NOW,
    });

    expect(policy.daysAvailable).toBe(UPDATE_STALENESS_THRESHOLD_DAYS - 1);
    expect(policy.severity).toBe('normal');
  });

  it('treats a future timestamp as zero days instead of a negative wait', () => {
    expect(
      getUpdatePolicy({ needRefresh: true, availableSince: NOW + DAY_MS, now: NOW }),
    ).toEqual({ waiting: true, daysAvailable: 0, severity: 'normal' });
  });
});

describe('advisory-only guarantee', () => {
  it('never applies an update when computing the policy', () => {
    getUpdatePolicy({ needRefresh: true, availableSince: availableSinceDaysAgo(90), now: NOW });

    expect(updateServiceWorkerCalls).toEqual([]);
  });

  it('makes no fetch or XHR request', () => {
    const fetchSpy = vi.fn();
    const openSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    vi.stubGlobal('XMLHttpRequest', class { open = openSpy; send = vi.fn(); });

    getUpdatePolicy({ needRefresh: true, availableSince: availableSinceDaysAgo(90), now: NOW });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
  });
});

describe('running version', () => {
  it('is read from the build stamp, never fetched', () => {
    const { result } = renderHook(() => usePwaUpdate());

    expect(result.current.runningVersion).toBe(readBuildStamp().appVersion);
    expect(result.current.swState).toBe('unsupported');
    expect(updateServiceWorkerCalls).toEqual([]);
  });
});