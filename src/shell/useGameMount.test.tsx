import { act, renderHook, waitFor } from '@testing-library/react';
import { StrictMode, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import {
  createDeferred,
  createHostServices,
  createModuleHarness,
  createTestRegistry,
  dispatchWindowError,
  type ModuleHarness,
} from './__fixtures__/gameHostFixtures';
import { useGameMount } from './useGameMount';

/**
 * The mount lifecycle owns failure containment and cleanup (CK-2, CK-4, CK-44):
 * a game mounts into its own container, a rejection or runtime error shows the
 * napping state, and every route change unmounts exactly once.
 */

/** A window rejection event jsdom does not construct natively. */
const rejectionEvent = (reason: unknown): Event => {
  const event = new Event('unhandledrejection');
  Object.defineProperty(event, 'reason', { value: reason });
  return event;
};

/** Mirrors React 19's development double-effect, where StrictMode lives. */
const StrictWrapper = ({ children }: { children: ReactNode }): ReactNode => (
  <StrictMode>{children}</StrictMode>
);

type RenderMountOptions = {
  moduleHarness: ModuleHarness;
  gameId?: string;
  enabledGameIds?: readonly string[];
  strict?: boolean;
};

const renderMount = (options: RenderMountOptions) => {
  const gameId = options.gameId ?? 'fixtures-valid';
  const enabledGameIds = options.enabledGameIds ?? [gameId];
  const stage = document.createElement('div');
  document.body.appendChild(stage);
  const services = createHostServices(
    createTestRegistry(async () => options.moduleHarness.module),
  );

  const view = renderHook(
    () => useGameMount({ gameId, enabledGameIds, stage, services }),
    options.strict ? { wrapper: StrictWrapper } : undefined,
  );

  return { stage, services, view };
};

let consoleError: MockInstance;

beforeEach(() => {
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('successful mount', () => {
  it('mounts into a game-owned container with scoped storage', async () => {
    const moduleHarness = createModuleHarness();
    const { stage, view } = renderMount({ moduleHarness });

    await waitFor(() => expect(view.result.current).toBe('mounted'));

    const container = stage.querySelector('[data-game-container="fixtures-valid"]');
    expect(container).not.toBeNull();
    expect(moduleHarness.hosts).toHaveLength(1);
    expect(moduleHarness.hosts[0].root).toBe(container);

    const host = moduleHarness.hosts[0];
    await host.storage.set('best', 3);
    await expect(host.storage.get<number>('best')).resolves.toBe(3);
  });

  it('mounts once under StrictMode without leaking failure listeners', async () => {
    const moduleHarness = createModuleHarness();
    const addListener = vi.spyOn(window, 'addEventListener');
    const { view } = renderMount({ moduleHarness, strict: true });

    await waitFor(() => expect(view.result.current).toBe('mounted'));

    const failureListeners = addListener.mock.calls
      .map(([type]) => type)
      .filter((type) => type === 'error' || type === 'unhandledrejection');
    expect(failureListeners.toSorted()).toEqual(['error', 'unhandledrejection']);
    expect(moduleHarness.mount).toHaveBeenCalledTimes(1);
  });

  it('removes the container and unmounts exactly once when the route changes', async () => {
    const moduleHarness = createModuleHarness();
    const { stage, view } = renderMount({ moduleHarness });
    await waitFor(() => expect(view.result.current).toBe('mounted'));

    view.unmount();

    await waitFor(() => expect(moduleHarness.unmount).toHaveBeenCalledTimes(1));
    expect(stage.querySelector('[data-game-container]')).toBeNull();
  });
});

describe('failure containment', () => {
  it('shows napping when mount rejects and keeps the host exit usable', async () => {
    const moduleHarness = createModuleHarness(() => Promise.reject(new Error('mount failed')));
    const { services, stage, view } = renderMount({ moduleHarness });

    await waitFor(() => expect(view.result.current).toBe('napping'));
    await waitFor(() => expect(stage.querySelector('[data-game-container]')).toBeNull());
    expect(moduleHarness.unmount).toHaveBeenCalledTimes(1);

    moduleHarness.hosts[0].exit();
    expect(services.exit).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['an error event', () => dispatchWindowError(new Error('late'))],
    ['an unhandled rejection', () => window.dispatchEvent(rejectionEvent(new Error('late')))],
  ])('shows napping after %s while mounted', async (_label, dispatchEvent) => {
    const moduleHarness = createModuleHarness();
    const { view } = renderMount({ moduleHarness });
    await waitFor(() => expect(view.result.current).toBe('mounted'));

    act(() => {
      dispatchEvent();
    });

    await waitFor(() => expect(view.result.current).toBe('napping'));
    expect(moduleHarness.unmount).toHaveBeenCalledTimes(1);
  });

  it('ignores window errors after unmount', async () => {
    const moduleHarness = createModuleHarness();
    const { view } = renderMount({ moduleHarness });
    await waitFor(() => expect(view.result.current).toBe('mounted'));

    view.unmount();
    await waitFor(() => expect(moduleHarness.unmount).toHaveBeenCalledTimes(1));
    consoleError.mockClear();

    dispatchWindowError(new Error('after unmount'));

    await waitFor(() => expect(moduleHarness.unmount).toHaveBeenCalledTimes(1));
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('ignores a mount that settles after the route changed', async () => {
    const deferred = createDeferred<void>();
    const moduleHarness = createModuleHarness(() => deferred.promise);
    const { stage, view } = renderMount({ moduleHarness });
    await waitFor(() => expect(moduleHarness.mount).toHaveBeenCalledTimes(1));

    view.unmount();
    deferred.resolve(undefined);

    await waitFor(() => expect(moduleHarness.unmount).toHaveBeenCalledTimes(1));
    expect(view.result.current).toBe('loading');
    expect(stage.querySelector('[data-game-container]')).toBeNull();
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('returns to the clubhouse for an unknown game without loading its code', async () => {
    const stage = document.createElement('div');
    document.body.appendChild(stage);
    const moduleHarness = createModuleHarness();
    const loader = vi.fn(async () => moduleHarness.module);
    const services = createHostServices(createTestRegistry(loader));

    const view = renderHook(() =>
      useGameMount({ gameId: 'missing', enabledGameIds: ['missing'], stage, services }),
    );

    await waitFor(() => expect(services.exit).toHaveBeenCalledTimes(1));
    expect(loader).not.toHaveBeenCalled();
    expect(view.result.current).toBe('loading');
    expect(consoleError).not.toHaveBeenCalled();
  });
});