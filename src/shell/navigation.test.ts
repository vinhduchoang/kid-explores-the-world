import { beforeEach, describe, expect, it, vi } from 'vitest';

import navigationSource from './navigation.ts?raw';
import { createNavigation } from './navigation';
import { createShellStore, type ShellStoreApi } from './store';

/**
 * Navigation is a guarded screen machine with no router (CK-17, CK-34, CK-39).
 * These tests pin the guards, the cancel/music side effects of every
 * transition, and the reload-equivalent fresh-session state.
 */

type Harness = {
  store: ShellStoreApi;
  narration: { cancel: ReturnType<typeof vi.fn> };
  guide: { cancelAll: ReturnType<typeof vi.fn> };
  audio: { startMusicLoop: ReturnType<typeof vi.fn>; stopMusic: ReturnType<typeof vi.fn> };
  navigation: ReturnType<typeof createNavigation>;
};

/** Known games can be a superset of enabled games (later-added disabled games). */
const createHarness = (enabled: string[] = ['volcano'], known = enabled): Harness => {
  const store = createShellStore({
    isKnownGame: (gameId) => known.includes(gameId),
    isEnabledGame: (gameId) => enabled.includes(gameId),
  });
  const narration = { cancel: vi.fn() };
  const guide = { cancelAll: vi.fn() };
  const audio = { startMusicLoop: vi.fn(), stopMusic: vi.fn() };
  const navigation = createNavigation({ store, narration, guide, audio });
  return { store, narration, guide, audio, navigation };
};

const expectNoCancels = (harness: Harness): void => {
  expect(harness.narration.cancel).not.toHaveBeenCalled();
  expect(harness.guide.cancelAll).not.toHaveBeenCalled();
};

describe('guarded game navigation', () => {
  it('refuses an unknown game and a known-but-disabled game', () => {
    const harness = createHarness(['volcano'], ['volcano', 'teach-cog']);
    harness.store.getState().goHub();

    expect(harness.navigation.navigateToGame('teach-cog')).toBe(false);
    expect(harness.navigation.navigateToGame('rocket')).toBe(false);

    expect(harness.store.getState().screen).toBe('hub');
    expect(harness.store.getState().currentGameId).toBeNull();
    expectNoCancels(harness);
  });

  it('enters an enabled game, cancels speech/guide, and stops hub music', () => {
    const harness = createHarness(['volcano']);

    expect(harness.navigation.navigateToGame('volcano')).toBe(true);

    expect(harness.store.getState()).toMatchObject({
      screen: 'game',
      currentGameId: 'volcano',
    });
    expect(harness.narration.cancel).toHaveBeenCalledTimes(1);
    expect(harness.guide.cancelAll).toHaveBeenCalledTimes(1);
    expect(harness.audio.stopMusic).toHaveBeenCalledTimes(1);
    expect(harness.audio.startMusicLoop).not.toHaveBeenCalled();
  });
});

describe('parent area guard', () => {
  it('cannot be entered before the in-memory unlock, even by a gate request', () => {
    const harness = createHarness();
    harness.store.getState().goHub();

    expect(harness.navigation.navigateToParentArea()).toBe(false);
    harness.store.getState().requestParentGate();

    expect(harness.store.getState().screen).toBe('hub');
    expect(harness.store.getState().parentUnlocked).toBe(false);
    expectNoCancels(harness);
  });

  it('enters after unlock and re-locks on exit', () => {
    const harness = createHarness();
    harness.store.getState().goHub();
    harness.store.getState().unlockParentArea();

    expect(harness.navigation.navigateToParentArea()).toBe(true);
    expect(harness.store.getState().screen).toBe('parent');
    expect(harness.audio.stopMusic).toHaveBeenCalledTimes(1);

    harness.navigation.exitParentArea();

    expect(harness.store.getState().screen).toBe('hub');
    expect(harness.store.getState().parentUnlocked).toBe(false);
    expect(harness.audio.startMusicLoop).toHaveBeenCalledTimes(1);
  });
});

describe('every transition cancels narration and guide timers', () => {
  const transitions: Array<[string, (harness: Harness) => void]> = [
    ['navigateToHub', (harness) => harness.navigation.navigateToHub()],
    ['navigateToGame', (harness) => harness.navigation.navigateToGame('volcano')],
    [
      'navigateToParentArea',
      (harness) => {
        harness.store.getState().unlockParentArea();
        harness.navigation.navigateToParentArea();
      },
    ],
    [
      'exitGame',
      (harness) => {
        harness.store.getState().goGame('volcano');
        harness.navigation.exitGame();
      },
    ],
    [
      'exitParentArea',
      (harness) => {
        harness.store.getState().unlockParentArea();
        harness.store.getState().goParentArea();
        harness.navigation.exitParentArea();
      },
    ],
  ];

  it.each(transitions)('%s cancels speech and guide', (_name, run) => {
    const harness = createHarness();
    run(harness);

    expect(harness.narration.cancel).toHaveBeenCalledTimes(1);
    expect(harness.guide.cancelAll).toHaveBeenCalledTimes(1);
  });

  it('starts hub music only when the hub is the destination', () => {
    const harness = createHarness();

    harness.navigation.navigateToHub();
    expect(harness.audio.startMusicLoop).toHaveBeenCalledTimes(1);
    expect(harness.audio.stopMusic).not.toHaveBeenCalled();
  });
});

describe('reload-equivalent session state', () => {
  let harness: Harness;

  beforeEach(() => {
    harness = createHarness();
  });

  it('a fresh store starts locked on the splash screen', () => {
    expect(harness.store.getState()).toMatchObject({
      screen: 'splash',
      currentGameId: null,
      parentUnlocked: false,
      needRefresh: false,
      bootStatus: 'loading',
      bootWarning: null,
      storagePersistence: null,
    });
  });

  it('navigating elsewhere cannot survive a reload-equivalent new store', () => {
    harness.store.getState().goHub();
    harness.store.getState().unlockParentArea();
    harness.store.getState().goParentArea();
    expect(harness.store.getState().parentUnlocked).toBe(true);

    const reloaded = createShellStore();
    expect(reloaded.getState().screen).toBe('splash');
    expect(reloaded.getState().parentUnlocked).toBe(false);
  });

  it('the splash resets the kid session and re-locks the parent area', () => {
    harness.store.getState().goHub();
    harness.store.getState().unlockParentArea();
    harness.store.getState().goParentArea();

    harness.store.getState().goSplash();

    expect(harness.store.getState()).toMatchObject({
      screen: 'splash',
      currentGameId: null,
      parentUnlocked: false,
    });
  });
});

describe('no router', () => {
  it('navigation never reads or writes URL or history state', () => {
    expect(navigationSource).not.toMatch(/\b(window\.)?(history|location)\s*\./);
    expect(navigationSource).not.toMatch(/pushState|replaceState|popstate/);
  });
});