import { vi, type Mock } from 'vitest';

import type {
  GameHost,
  GameManifest,
  GameModule,
  GuidePrompt,
  GuideStep,
} from '../../platform/contract';
import { VALID_MANIFEST } from '../../platform/registry/__fixtures__/manifestFixtures';
import { discoverGames } from '../../platform/registry/discovery';
import { createRegistry, type Registry } from '../../platform/registry/registry';
import { createMemoryBackend } from '../../platform/storage/backend';
import { createGameStorage } from '../../platform/storage/namespace';
import type { GameHostServices, GameStars } from '../gameHost';
import type { Navigation } from '../navigation';

/**
 * Shared fakes for the game-hosting tests.
 *
 * They stand in for the game module, the registry, and the shell capabilities,
 * so the mount lifecycle and the screen can be driven without Phaser, real
 * game folders, or the app-wide stores.
 */

/** A game module whose mount and unmount are observable from a test. */
export type ModuleHarness = {
  module: GameModule;
  /** Every host handed to `mount`, in call order. */
  hosts: GameHost[];
  mount: Mock;
  unmount: Mock;
};

/** Builds a module whose mount may resolve, block, or reject on demand. */
export const createModuleHarness = (
  mountBehaviour: (host: GameHost) => Promise<void> = async () => undefined,
): ModuleHarness => {
  const hosts: GameHost[] = [];
  const mount = vi.fn(async (host: GameHost): Promise<void> => {
    hosts.push(host);
    await mountBehaviour(host);
  });
  const unmount = vi.fn(async (): Promise<void> => undefined);
  return { module: { mount, unmount }, hosts, mount, unmount };
};

/**
 * The real registry over one synthetic `fixtures-valid` folder.
 *
 * The fixture manifest uses real lexicon word IDs, so discovery accepts it and
 * the loader spies on whether game code was requested.
 */
export const createTestRegistry = (
  loader: () => Promise<unknown>,
  manifest: GameManifest = VALID_MANIFEST,
): Registry =>
  createRegistry(
    discoverGames({
      manifests: { '../../games/fixtures-valid/manifest.ts': manifest },
      loaders: { '../../games/fixtures-valid/index.ts': loader },
    }),
  );

/** A guide handle that settles immediately; the hosting tests never step it. */
const createGuideStep = (prompt: GuidePrompt): GuideStep => ({
  id: prompt.id,
  outcome: Promise.resolve('acted'),
  complete: () => undefined,
  cancel: () => undefined,
});

/** Observable stars bound to no store. */
export const createStarStub = (): GameStars => ({
  get: vi.fn(() => 0),
  award: vi.fn(async () => undefined),
});

/** The live host capabilities with every shell dependency faked. */
export const createHostServices = (
  registry: Registry,
  overrides: Partial<GameHostServices> = {},
): GameHostServices => {
  const backend = createMemoryBackend();
  return {
    registry,
    narration: {
      sayLine: vi.fn(async () => undefined),
      sayWord: vi.fn(async () => undefined),
      replayLastDisplay: vi.fn(),
      cancel: vi.fn(),
    },
    guide: {
      prompt: createGuideStep,
      say: vi.fn(async () => undefined),
      celebrate: vi.fn(),
      word: vi.fn(async () => false),
      cancelAll: vi.fn(),
    },
    exit: vi.fn(),
    createStorage: async (gameId) => createGameStorage(backend, gameId),
    stars: createStarStub(),
    hostTest: () => undefined,
    baseUrl: '/',
    ...overrides,
  };
};

/** A complete navigation stub; game hosting exercises only `navigateToHub`. */
export type NavigationStub = Navigation & {
  navigateToHub: Mock;
  navigateToGame: Mock;
  navigateToParentArea: Mock;
  exitParentArea: Mock;
  exitGame: Mock;
};

export const createNavigationStub = (): NavigationStub => ({
  navigateToHub: vi.fn(),
  navigateToGame: vi.fn(() => true),
  navigateToParentArea: vi.fn(() => true),
  exitParentArea: vi.fn(),
  exitGame: vi.fn(),
});

/** Marks a dispatched error handled, so jsdom's default reporter stays quiet. */
const suppressUncaught = (event: ErrorEvent): void => event.preventDefault();

/**
 * Dispatches a window error while keeping jsdom's own uncaught reporter quiet;
 * only the component's listener is under test.
 */
export const dispatchWindowError = (error: Error): void => {
  window.addEventListener('error', suppressUncaught);
  window.dispatchEvent(new ErrorEvent('error', { error, message: error.message }));
  window.removeEventListener('error', suppressUncaught);
};

/** A promise a test settles by hand; used to hold a mount open. */
export type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
};

export const createDeferred = <T>(): Deferred<T> => {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
};