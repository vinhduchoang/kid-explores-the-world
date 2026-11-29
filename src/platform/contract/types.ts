/**
 * The game-facing contract: the only platform module a mini-game may import.
 *
 * This file holds only types, so it compiles away completely; `geometry.ts`
 * adds the contract's pure coordinate helpers. No React, Phaser, Zustand,
 * storage, or browser API may be imported, so a game can be mounted in
 * isolation and compiled without the shell.
 */

/** A label shown in the display language above its mother-language translation. */
export type BilingualText = {
  /** Large on-screen text, spoken in the display language. */
  display: string;
  /** Smaller subtitle directly beneath, spoken in the mother language. */
  mother: string;
};

/**
 * A rectangle in viewport CSS pixels.
 *
 * Game code works in Phaser game-space pixels (the 1280x720 design surface) and
 * converts with `gameRectToViewport`. The guide overlay only ever consumes
 * viewport pixels, so it never imports Phaser.
 */
export type TargetRect = { x: number; y: number; width: number; height: number };

/** The two supported languages; both roles (display and mother) use this code. */
export type LanguageCode = 'en' | 'vi';

/** The four guarded screens of the shell state machine; there is no router. */
export type Screen = 'splash' | 'hub' | 'game' | 'parent';

/** The three clubhouse pups, in their fixed identity order. */
export type PupId = 'pip' | 'cog' | 'sprout';

/**
 * A game's stable identity and catalogue metadata.
 *
 * Manifests are pure data: no side effects, no DOM/Phaser imports, and nothing
 * that throws during module evaluation, because Vite loads them eagerly.
 */
export type GameManifest = {
  /** Folder name and storage/toggle key; must match `src/games/<id>/`. */
  id: string;
  title: BilingualText;
  blurb: BilingualText;
  /** Root-absolute path `/assets/games/<id>/icon.svg`; must equal `assetUrl('icon.svg')`. */
  icon: string;
  /**
   * Optional root-absolute station artwork shown in the clubhouse. Omitted
   * means the hub draws `icon`, so a new game folder needs no hub edit.
   */
  stationArt?: string;
  /**
   * Optional clubhouse host pup. When every enabled game declares a distinct
   * host (and at most three games are enabled), the hub places each station
   * above its host; otherwise it falls back to the even station row.
   */
  hostPup?: PupId;
  /** Accent colour used by the hub station and parent rows. */
  accent: string;
  /** The game's own data-schema version for values under `game:<id>:*`. */
  version: number;
  /** Six to eight stable lexicon word IDs declared by the game. */
  targetWordIds: string[];
};

/** The lazily loaded half of an extension: its host lifecycle. */
export type GameModule = { mount(host: GameHost): Promise<void>; unmount(): Promise<void> };

/** An eager manifest paired with its lazy module, composed by the registry. */
export type MiniGame = { manifest: GameManifest; module: GameModule };

/** The capability-limited surface a game receives when it mounts. */
export type GameHost = {
  /** The game's own container element inside the game screen. */
  root: HTMLElement;
  /** Storage transparently prefixed with `game:<id>:`. */
  storage: StorageApi;
  narration: NarrationApi;
  guide: GuideApi;
  /** The current game's stars; `awardStar` adds one, capped by `max` and 3. */
  progress: { getStars(): number; awardStar(max: number): void };
  /** Resolves `/assets/games/<id>/<path>` for public game assets. */
  assetUrl(path: string): string;
  /** Routes a mount or runtime failure to the "game is napping" screen. */
  fail(error: unknown): void;
  /** Leaves the game and returns to the clubhouse. */
  exit(): void;
  /** Test hooks, supplied only in `VITE_E2E` builds. */
  test?: GameTestAdapter;
};

/** Async key-value storage scoped to one namespace (`settings:`, `profile:`, or `game:<id>:`). */
export type StorageApi = {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
};

/** Speech port used by the hub, the guide, and word moments. */
export type NarrationApi = {
  sayLine(line: GuideLine): Promise<void>;
  sayWord(wordId: string): Promise<void>;
  replayLastDisplay(): void;
  cancel(): void;
};

/** Guide port exposed to games as `GameHost.guide`. */
export type GuideApi = {
  prompt(prompt: GuidePrompt): GuideStep;
  say(line: GuideLine): Promise<void>;
  celebrate(): void;
  /** Runs a word moment; resolves `true` when the card was collected. */
  word(wordId: string): Promise<boolean>;
  cancelAll(): void;
};

/** A handle for one guide prompt, settled by the kid, the engine, or navigation. */
export type GuideStep = {
  id: string;
  /** `acted` by the kid, `auto`-advanced, or `cancelled` by navigation/unmount. */
  outcome: Promise<'acted' | 'auto' | 'cancelled'>;
  complete(): void;
  cancel(): void;
};

/** A prompt the guide presents: what to do, where, and with which line. */
export type GuidePrompt = {
  id: string;
  /** A current rect, or a resolver re-evaluated whenever the target may move. */
  target: TargetRect | (() => TargetRect);
  action: 'tap' | 'drag' | 'hold';
  /** Drag destination, used by the ghost-hand demonstration. */
  dragTo?: TargetRect | (() => TargetRect);
  line: GuideLine;
  /** Lexicon word IDs taught by this step. */
  wordIds?: string[];
  /** A critical step waits forever; a non-critical step auto-advances after the demo. */
  critical?: boolean;
};

/** One keyed bilingual narration line with helper and idle-repeat metadata. */
export type GuideLine = {
  display: string;
  mother: string;
  /** Explicit helper sentence; generated from `mother` and `keyWords` when omitted. */
  helper?: string;
  /** Shorter idle line; derived by the engine when omitted. */
  repeat?: BilingualText;
  /** Lexicon word IDs whose display forms are embedded in helper mode. */
  keyWords?: string[];
};

/** E2E-only hooks registered by a game through `GameHost.test`. */
export type GameTestAdapter = {
  state(): unknown;
  targetRect(id: string): TargetRect | null;
  complete(id: string): void;
};

/** A lexicon word card: one picture, a display word, and its mother translation. */
export type WordEntry = BilingualText & {
  /** Stable word ID shared across games so cards and exposures accumulate. */
  id: string;
  /** Lexicon topic (`science`, `ai`, and future topics) for grouping. */
  topic: string;
  /** Root-absolute card image path, `/assets/words/<id>.svg`. */
  image: string;
};

/** One recorded word encounter; the Word Garden is derived from `found` events. */
export type WordExposure = {
  wordId: string;
  type: 'heard' | 'tapped' | 'found';
  /** Numeric event timestamp; exposures are append-only for later review modes. */
  at: number;
};

/** Persisted settings under `settings:*`. */
export type Settings = {
  schemaVersion: number;
  /** Language rendered large and spoken first; default `'en'`. */
  displayLanguage: LanguageCode;
  /** Language rendered smaller directly beneath; default `'vi'`. */
  motherLanguage: LanguageCode;
  /** Music volume in 0..1. */
  musicVolume: number;
  /** Effects volume in 0..1. */
  effectsVolume: number;
  /** PBKDF2 credential; the plaintext PIN is never stored. */
  pin?: { v: 1; alg: 'PBKDF2-SHA256'; iterations: number; salt: string; hash: string };
};

/** Persisted profile under `profile:*`. */
export type Profile = {
  schemaVersion: number;
  /**
   * `false` only when no profile has ever been stored. A stored profile always
   * has `seeded: true`, so an empty `enabledGameIds` list is a real
   * all-games-disabled choice and is never mistaken for a first boot.
   */
  seeded: boolean;
  enabledGameIds: string[];
  /** Stars per game ID; 0..3 per game. */
  stars: Record<string, number>;
  /** Append-only exposure history, used to derive the Word Garden. */
  wordExposures: WordExposure[];
};