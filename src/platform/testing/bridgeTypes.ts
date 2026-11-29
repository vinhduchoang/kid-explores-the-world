/**
 * Public types for the E2E automation surface (step 20; CK-4, CK-8, CK-17).
 *
 * These types are the contract between the bridge, its global declaration, and
 * the Playwright helpers. Keeping them in a types-only module lets the global
 * `Window` augmentation and the test files describe the surface without
 * importing any bridge implementation.
 */

import type { BilingualText, GameManifest, Profile, Screen, Settings, TargetRect } from '../contract';
import type { BuildStamp } from '../build/buildStamp';
import type { BackendKind } from '../storage/db';
import type { PersistenceRequest } from '../storage/durability';

/** Where boot found durable storage, and what the browser promised about it. */
export type SciencePupsStorageStatus = {
  kind: BackendKind;
  persistence: PersistenceRequest | null;
};

/** The visible guide cues, read from the provider's rendered overlay. */
export type SciencePupsGuideState = {
  line: BilingualText | null;
  /** The 6 s escalation pulse is on screen. */
  pulsing: boolean;
  /** The 12 s ghost-hand demonstration is on screen. */
  ghostHand: boolean;
  /** A cheer burst has been shown at least once in this provider lifetime. */
  cheered: boolean;
};

/** Every hook Playwright may call through `window.__sciencePups`. */
export type SciencePupsBridge = {
  getScreen(): Screen;
  getCatalogue(): GameManifest[];
  getSettings(): Settings;
  getProfile(): Profile;
  getBuildStamp(): BuildStamp;
  getStorageStatus(): SciencePupsStorageStatus;
  getGuideState(): SciencePupsGuideState;
  getTargetRect(id: string): TargetRect | null;
  completeGuideStep(id: string): boolean;
  forceMountFailureOnce(id: string): void;
  setNeedRefresh(needRefresh: boolean): void;
  getGameState(gameId: string): unknown;
};