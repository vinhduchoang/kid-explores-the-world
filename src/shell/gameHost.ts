import type {
  GameHost,
  GameTestAdapter,
  GuideApi,
  NarrationApi,
  StorageApi,
} from '../platform/contract';
import type { Registry } from '../platform/registry/registry';
import type { StorageBackend } from '../platform/storage/backend';
import { openBackend } from '../platform/storage/db';
import { createGameStorage } from '../platform/storage/namespace';
import { profileStore } from '../platform/storage/profileStore';
import { trackStorageWrites } from '../platform/storage/writeFailures';
import { getHostTest } from '../platform/testing/bridgeRegistry';

/**
 * One game's capability surface, composed at mount time (CK-2, CK-4).
 *
 * This module is the composition root: it knows the shell's storage, stars,
 * and E2E seam, but the object it hands to a game contains exactly the
 * contract fields. Games receive no store, registry, provider, or DOM outside
 * their own container.
 */

/** Resolves the scoped `game:<id>:` storage a game mounts with. */
export type GameStorageFactory = (gameId: string) => Promise<StorageApi>;

/** The star capabilities the host binds to one game ID. */
export type GameStars = {
  get(gameId: string): number;
  award(gameId: string, max: number): Promise<void>;
};

/** Everything the host composer needs; `GameScreen` supplies the live values. */
export type GameHostServices = {
  registry: Registry;
  narration: NarrationApi;
  guide: GuideApi;
  /** Leaves the game for the clubhouse (the shell's guarded navigation). */
  exit: () => void;
  createStorage: GameStorageFactory;
  stars: GameStars;
  hostTest: (gameId: string) => GameTestAdapter | undefined;
  /** Vite's public base, used to resolve game and shell asset URLs. */
  baseUrl: string;
};

/** Shell values plus the injectable seams used by tests. */
export type ShellGameHostOptions = {
  registry: Registry;
  narration: NarrationApi;
  guide: GuideApi;
  exit: () => void;
  createStorage?: GameStorageFactory;
  stars?: GameStars;
  hostTest?: (gameId: string) => GameTestAdapter | undefined;
  baseUrl?: string;
};

/**
 * Boot binds `settings:*` and `profile:*` but keeps its backend private, so
 * game hosting resolves the same step-07 probe once per session. The probe
 * falls back to memory on its own, exactly like boot, and memoizing it shares
 * one backend across every mounted game.
 */
let gameBackend: Promise<StorageBackend> | null = null;

const resolveGameBackend = (): Promise<StorageBackend> => {
  gameBackend ??= openBackend().then((opened) => opened.backend);
  return gameBackend;
};

/**
 * The production storage factory: `game:<id>:` over the shared backend. The
 * scope is tracked so a rejected game write also raises the About durability
 * warning (CK-56); per-game writes stay inside `game:<id>:*` (CK-38).
 */
export const gameStorageFor: GameStorageFactory = async (gameId) =>
  trackStorageWrites(createGameStorage(await resolveGameBackend(), gameId));

/** The app-wide profile store, narrowed to the two star operations. */
const appGameStars: GameStars = {
  get: (gameId) => profileStore.getState().getStars(gameId),
  award: (gameId, max) => profileStore.getState().awardStar(gameId, max),
};

/** Builds the live host capabilities; every default is the production seam. */
export const createShellGameHostServices = (
  options: ShellGameHostOptions,
): GameHostServices => ({
  registry: options.registry,
  narration: options.narration,
  guide: options.guide,
  exit: options.exit,
  createStorage: options.createStorage ?? gameStorageFor,
  stars: options.stars ?? appGameStars,
  hostTest: options.hostTest ?? getHostTest,
  baseUrl: options.baseUrl ?? import.meta.env.BASE_URL,
});

/** Joins Vite's base with a root-relative public path, avoiding double slashes. */
const joinPublicUrl = (baseUrl: string, path: string): string =>
  `${baseUrl}${path.replace(/^\/+/, '')}`;

/** The URL of shell-owned art (hub, loading, napping) under the deploy base. */
export const publicAssetUrl = (path: string): string =>
  joinPublicUrl(import.meta.env.BASE_URL, path);

/** One game's `assetUrl`: `<base>/assets/games/<id>/<path>`. */
export const gameAssetUrl = (gameId: string, path: string, baseUrl: string): string =>
  joinPublicUrl(baseUrl, `assets/games/${gameId}/${path}`);

/** Logs a failed star write without napping the game (CK-44). */
const reportStarFailure = (error: unknown): void => {
  if (import.meta.env.DEV) {
    console.warn('[game] a star could not be saved; play continues.', error);
  }
};

/** What the host composer needs from the mount lifecycle. */
export type GameHostInput = {
  gameId: string;
  root: HTMLElement;
  storage: StorageApi;
  services: GameHostServices;
  /** Routes a mount or runtime failure to the napping screen. */
  fail: (error: unknown) => void;
};

/**
 * Composes exactly the contract capability set for one mounted game.
 *
 * Narration and guide are rebuilt as narrow objects so a game cannot reach the
 * providers' speech port or overlay state. The E2E adapter is the only
 * optional field; outside an E2E build it is present but `undefined`.
 */
export const createGameHost = ({
  gameId,
  root,
  storage,
  services,
  fail,
}: GameHostInput): GameHost => ({
  root,
  storage,
  narration: {
    sayLine: (line) => services.narration.sayLine(line),
    sayWord: (wordId) => services.narration.sayWord(wordId),
    replayLastDisplay: () => services.narration.replayLastDisplay(),
    cancel: () => services.narration.cancel(),
  },
  guide: {
    prompt: (prompt) => services.guide.prompt(prompt),
    say: (line) => services.guide.say(line),
    celebrate: () => services.guide.celebrate(),
    word: (wordId) => services.guide.word(wordId),
    cancelAll: () => services.guide.cancelAll(),
  },
  progress: {
    getStars: () => services.stars.get(gameId),
    awardStar: (max) => {
      // The contract is synchronous; persistence stays fire-and-forget so a
      // storage failure never turns a hard-earned star into a napping screen.
      void services.stars.award(gameId, max).catch(reportStarFailure);
    },
  },
  assetUrl: (path) => gameAssetUrl(gameId, path, services.baseUrl),
  fail: (error) => fail(error),
  exit: () => services.exit(),
  test: services.hostTest(gameId),
});