import type { GameTestAdapter } from '../contract';

/**
 * The E2E-only seam between the shell host and the test bridge (step 14).
 *
 * The shell and `useGameMount` may import only this module; the concrete
 * `bridge.ts` registers a provider and an installer here (step 20), which keeps
 * the production bundle free of bridge code and keeps steps 17 and 20 from
 * importing each other. Every read is gated on `VITE_E2E === '1'`, so even a
 * mistaken registration in a production build exposes nothing.
 */

/** Supplies the stable test adapter for one game, or `undefined` when unknown. */
export type HostTestProvider = (gameId: string) => GameTestAdapter | undefined;

/** Installs the `window.__sciencePups` bridge once the boot data is ready. */
export type BridgeInstaller = () => void;

let hostTestProvider: HostTestProvider | null = null;
let bridgeInstaller: BridgeInstaller | null = null;

/** True only in the E2E-mode build (`vite build --mode e2e`). */
const e2eEnabled = (): boolean => import.meta.env.VITE_E2E === '1';

/**
 * Registers the per-game test-adapter provider. Re-registration replaces the
 * previous callback, so an early boot or a test cannot leave a stale provider.
 */
export const registerHostTestProvider = (provider: HostTestProvider): void => {
  hostTestProvider = provider;
};

/** Registers the bridge installer. Re-registration replaces the previous callback. */
export const registerBridgeInstaller = (installer: BridgeInstaller): void => {
  bridgeInstaller = installer;
};

/**
 * Returns the registered adapter for a game, or `undefined` outside E2E builds
 * and when no provider is registered. The host passes the result to games as
 * the optional `GameHost.test` field.
 */
export const getHostTest = (gameId: string): GameTestAdapter | undefined =>
  e2eEnabled() ? hostTestProvider?.(gameId) : undefined;

/**
 * Runs the registered bridge installer during boot. It is a no-op outside E2E
 * builds and when no installer was registered, so the production boot path
 * never touches bridge state.
 */
export const installBridgeIfEnabled = (): void => {
  if (!e2eEnabled()) {
    return;
  }
  bridgeInstaller?.();
};