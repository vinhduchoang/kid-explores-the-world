/**
 * The Playwright automation surface (step 20; CK-4, CK-8, CK-17, CK-53).
 *
 * This module exists only in the E2E build: `main.tsx` imports it behind
 * `import.meta.env.VITE_E2E === '1'` before React renders, and `registerBridge`
 * also refuses to register on its own outside that flag. The shell and the game
 * host never import it — they reach the same state exclusively through
 * `bridgeRegistry.ts`, so the production bundle and the production boot path
 * stay free of test code.
 *
 * Per-game adapter records live in `bridgeAdapters.ts`; this module owns the
 * shell/store readers, the DOM guide read, and the registration that publishes
 * the surface.
 */

import type { BilingualText, GameManifest, Profile, Screen, Settings } from '../contract';
import { readBuildStamp, type BuildStamp } from '../build/buildStamp';
import { profileStore } from '../storage/profileStore';
import { settingsStore } from '../storage/settingsStore';
import { shellRegistry, shellStore } from '../../shell/store';
import {
  completeGuideStep,
  forceMountFailureOnce,
  getGameState,
  getTargetRect,
  provideHostTest,
} from './bridgeAdapters';
import { registerBridgeInstaller, registerHostTestProvider } from './bridgeRegistry';
import type {
  SciencePupsBridge,
  SciencePupsGuideState,
  SciencePupsStorageStatus,
} from './bridgeTypes';

export type {
  SciencePupsBridge,
  SciencePupsGuideState,
  SciencePupsStorageStatus,
} from './bridgeTypes';

/** True only in the E2E-mode build (`vite build --mode e2e`). */
const e2eEnabled = (): boolean => import.meta.env.VITE_E2E === '1';

const getScreen = (): Screen => shellStore.getState().screen;

/** A detached catalogue copy; a test script cannot mutate the registry. */
const getCatalogue = (): GameManifest[] => structuredClone(shellRegistry.catalogue());

/** A detached settings copy, including the hashed PIN credential. */
const getSettings = (): Settings => structuredClone(settingsStore.getState().settings);

/** A detached profile copy: seeded marker, enabled games, stars, exposures. */
const getProfile = (): Profile => structuredClone(profileStore.getState().profile);

const getBuildStamp = (): BuildStamp => readBuildStamp();

/**
 * Reports the storage environment from boot state only.
 *
 * `settingsStore.storageWarning` is exactly the memory-fallback signal
 * (`bindStorage` sets it only when boot opened the in-memory backend), and the
 * persistence request is the shell's recorded probe result. Reading both is
 * pure: no IndexedDB call, no second storage hook.
 */
const getStorageStatus = (): SciencePupsStorageStatus => ({
  kind: settingsStore.getState().storageWarning ? 'memory' : 'indexeddb',
  persistence: shellStore.getState().storagePersistence ?? null,
});

/** The element carrying one test ID inside a root, or `null` when absent. */
const elementOf = (root: ParentNode, testId: string): Element | null =>
  root.querySelector(`[data-testid="${testId}"]`);

/** The text of one test ID inside a root, or `null` when absent. */
const textOf = (root: ParentNode, testId: string): string | null =>
  elementOf(root, testId)?.textContent ?? null;

/** The guide line the provider currently renders, if a bubble line is visible. */
const readGuideLine = (): BilingualText | null => {
  const bubble = document.querySelector('[data-testid="guide-bubble"]');
  if (bubble === null) {
    return null;
  }

  const display = textOf(bubble, 'bilingual-display');
  const mother = textOf(bubble, 'bilingual-mother');
  return display === null || mother === null ? null : { display, mother };
};

const isTestIdVisible = (testId: string): boolean =>
  document.querySelector(`[data-testid="${testId}"]`) !== null;

/**
 * Reads the guide provider's rendered cues.
 *
 * The provider owns the overlay state in React, so the bridge reads what the
 * provider actually rendered instead of keeping a second copy of its state.
 */
const getGuideState = (): SciencePupsGuideState => ({
  line: readGuideLine(),
  pulsing: isTestIdVisible('guide-pulse'),
  ghostHand: isTestIdVisible('guide-ghost'),
  cheered: isTestIdVisible('guide-cheer'),
});

const setNeedRefresh = (needRefresh: boolean): void => {
  shellStore.getState().setNeedRefresh(needRefresh);
};

/** Builds the complete `window.__sciencePups` object for one installation. */
export const createBridge = (): SciencePupsBridge => ({
  getScreen,
  getCatalogue,
  getSettings,
  getProfile,
  getBuildStamp,
  getStorageStatus,
  getGuideState,
  getTargetRect,
  completeGuideStep,
  forceMountFailureOnce,
  setNeedRefresh,
  getGameState,
});

/**
 * Populates the step-14 registry with the host-test provider and the installer
 * that publishes the bridge. Called once from `main.tsx` before React renders.
 * Outside the E2E flag it registers nothing, so an accidental import can never
 * expose the surface in a production build.
 */
export const registerBridge = (): void => {
  if (!e2eEnabled()) {
    return;
  }

  registerHostTestProvider(provideHostTest);
  registerBridgeInstaller(() => {
    window.__sciencePups = createBridge();
  });
};