/**
 * Synthetic lazy modules for registry and discovery tests.
 *
 * A loader mirrors Vite's `import.meta.glob(..., { import: 'default' })`
 * contract: calling it resolves the game's default export. Nothing here
 * imports a real game folder or Phaser.
 */

import type { GameModule } from '../../contract';

/** A valid module shape. */
export const VALID_MODULE: GameModule = {
  mount: async () => undefined,
  unmount: async () => undefined,
};

/** An export without `unmount`, used to prove the shape check rejects it. */
export const BAD_MODULE = { mount: async () => undefined };

/** An export that is not an object at all. */
export const NON_OBJECT_MODULE = 'not-a-game';

/** Counts loader calls so a test can prove lazy loading did not happen. */
export type LoaderCalls = { count: number };

/** Builds a loader that resolves `module` and records each invocation. */
export const createLoader =
  (module: unknown, calls?: LoaderCalls) => async (): Promise<unknown> => {
    if (calls !== undefined) {
      calls.count += 1;
    }
    return module;
  };

/** A loader for a well-formed game module. */
export const createValidLoader = (calls?: LoaderCalls): (() => Promise<unknown>) =>
  createLoader(VALID_MODULE, calls);