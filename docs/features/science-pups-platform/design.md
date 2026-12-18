# Science Pups — Platform Design

- Status: Draft (agreed in brainstorm, 2026-11-27)
- Working product name: Science Pups
- Note: the repository folder name `paw-patrol-game` is historical and incidental. The product uses original characters, art, and audio; no licensed IP.

## 1. Product summary

A web/PWA clubhouse game for one Vietnamese 4-year-old, built as an extensible mini-game platform. Each mini-game is an isolated extension that a parent can turn on or off without breaking other games or losing their data. The first release ships a polished science game ([Volcano Lab](../../game/volcano/design.md)) and a tiny AI game ([Teach Cog](../../game/teach-cog/design.md)).

## 2. Target user and learning approach

- One kid profile, age 4, Vietnamese speaker, pre-reading.
- Learns by hearing, seeing, and doing: voice-first guidance, big visual targets, embodied interactions.
- English is learned as concrete vocabulary attached to action, not as abstract translation.
- No fail states, no timers, no reading required; the kid cannot reach parent settings by accident.

**Science authenticity (BR-25).** A mini-game is a simulation of a real phenomenon, not an arcade mechanic wearing a science theme. Every new game design must answer five questions before implementation:

1. Which real-world phenomenon does the game model?
2. What is the real causal chain, and which source states it?
3. Which interaction maps to which real cause?
4. Which simplifications does the game make for a 4-year-old, and why are they honest?
5. What visible cause-and-effect feedback teaches the chain without reading?

Volcano Lab's gas-pressure model in [`docs/game/volcano/design.md`](../../game/volcano/design.md) is the reference answer.

## 3. V1 scope

In scope:

- Extension platform: folder-per-game, auto-discovered, manifest-validated, isolation, parent toggles.
- Clubhouse hub with the three Science Pups and one station per enabled game.
- Lumi guide engine with a single fixed speech mode (helper) and Word Garden collection.
- One global language rule with two settings (mother language, display language).
- PIN-gated parent area: Games, Language, Audio, Progress, About.
- Launch games: [Volcano Lab](../../game/volcano/design.md), [Teach Cog](../../game/teach-cog/design.md).
- Local-only persistence, offline PWA, automated tests.

Out of scope: runtime extension installs/registry, multiple kid profiles, accounts/cloud sync, co-op/multiplayer, real AI/LLM, recorded voice packs, authoring tools, additional mini-games, speech-mode picker, per-voice pickers.

**V1 scope note.** The two launch games above remain the v1 scope. The post-v1 [Shadow Puppet Festival](../../game/shadow-puppet/design.md) Story Adventure prototype also ships, outside the v1 launch scope, to prove the story format; it adds no platform Story API (§10.1).

## 4. Architecture

### 4.1 Stack

- Current stable Vite + React + TypeScript (strict) for the shell.
- Phaser 3.x for hub and mini-game play surfaces.
- Zustand for shell state; Zod for manifest validation.
- `idb-keyval` (IndexedDB) for persistence.
- `vite-plugin-pwa` for offline/install.
- Vitest + Playwright for automated tests.

Pin exact dependency versions at implementation time.

### 4.2 Repository layout

```
src/
  shell/          app frame, screen state machine, parent area, PIN gate
  hub/            clubhouse Phaser scene + React overlays
  platform/
    contract/     game-facing types and Phaser-to-viewport geometry
    registry/     extension discovery, manifest validation, toggling
    storage/      namespaced storage, migrations, backup
    guide/        Lumi engine, speech bubble, narration queue
    content/      bilingual text, ui-strings, lexicon, content validation
    audio/        Web Audio music and effects
    pwa/          service-worker update state
    diagnostics/  local diagnostics
    build/        build stamp
  games/
    volcano/
      manifest.ts
      content/lines.ts, content/steps.ts
      scenes/
      index.ts
    teach-cog/
      manifest.ts
      content/lines.ts, content/steps.ts
      scenes/
      index.ts
```

Mini-games are discovered with `import.meta.glob`: manifests are loaded eagerly for the catalogue, game code is lazy-loaded on tap. Adding a game means adding a folder; no shell edits and no imports between games.

### 4.3 Extension contract

`src/platform/contract/` is the only module a game may import. It contains the game-facing types and pure geometry helpers and has no runtime dependencies.

```ts
export type BilingualText = { display: string; mother: string };

export type GameManifest = {
  id: string;             // stable; equals the folder name; keys storage and toggles
  title: BilingualText;
  blurb: BilingualText;
  icon: string;           // root-absolute `/assets/games/<id>/icon.svg`
  stationArt?: string;    // optional root-absolute clubhouse station art; falls back to icon
  hostPup?: 'pip' | 'cog' | 'sprout'; // clubhouse host; the station stands above this pup
  accent: string;
  version: number;        // game-owned data-schema version for game:<id>:*
  targetWordIds: string[];
};

export type GameModule = {
  mount(host: GameHost): Promise<void>;
  unmount(): Promise<void>;
};

export type MiniGame = {
  manifest: GameManifest;  // eager: src/games/<id>/manifest.ts
  module: GameModule;      // lazy: src/games/<id>/index.ts
};

export type GameHost = {
  root: HTMLElement;       // the game's own container
  storage: StorageApi;     // transparently game:<id>:*
  narration: NarrationApi;
  guide: GuideApi;
  progress: { getStars(): number; awardStar(max: number): void };
  assetUrl(path: string): string;   // /assets/games/<id>/<path>
  fail(error: unknown): void;       // shows the napping screen
  exit(): void;                     // back to the clubhouse
  test?: GameTestAdapter;           // VITE_E2E builds only
};

export type StorageApi = {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
};

export type NarrationApi = {
  sayLine(line: GuideLine): Promise<void>;
  sayWord(wordId: string): Promise<void>;
  replayLastDisplay(): void;
  cancel(): void;
};

export type GameTestAdapter = {
  state(): unknown;
  targetRect(id: string): TargetRect | null;
  complete(id: string): void;
};
```

- `src/games/<id>/manifest.ts` default-exports the `GameManifest`; Vite loads it eagerly for the catalogue. `src/games/<id>/index.ts` default-exports `GameModule = { mount, unmount }`; Vite loads it lazily when the station is tapped. The registry pairs the eager manifest with the lazy module into `MiniGame`, and manifests are never duplicated in game code.
- `title` and `blurb` are `BilingualText`, so the hub catalogue and parent Games tab obey the global language rule (§6.3).
- `icon` is the root-absolute public path `/assets/games/<id>/icon.svg`, identical to `assetUrl('icon.svg')` for that game, so the hub can render it before the game mounts. The file lives at `public/assets/games/<id>/icon.svg`; the registry rejects a mismatch, and the provenance set-equality test covers it.
- `stationArt` is optional root-absolute clubhouse station artwork. When omitted, the hub draws `icon`, so adding a game folder never requires a hub edit (CK-1); the hub names no game and holds no game-ID catalogue.
- `hostPup` names the clubhouse pup who hosts the game, so the station can stand above that pup. The hub still names no game: the field is data in each game's own manifest. When 1–3 enabled games declare distinct hosts, each station takes a fixed slot above its host; a missing host, a duplicate host, or 4–6 games falls back to the even station row (§5).
- `version` is the game's own data-schema version for values under `game:<id>:*`. It is independent of the platform storage `SCHEMA_VERSION` (§9) and the app semver (§14.6).
- Manifests remain pure data: no side effects, no Phaser or DOM imports, and no throwing at module evaluation.
- `fail(error)` routes a runtime failure to the napping screen. `test` exposes state, target rectangles, and step completion only in `VITE_E2E` builds.

### 4.4 Discovery and isolation

- Manifests are Zod-validated at startup; invalid extensions are quarantined with a dev log and excluded from the hub.
- Each game runs in its own container with its own Phaser instance, destroyed on exit.
- Games never import shell internals or other games, only `src/platform/contract/*`.
- Game storage is namespaced `game:<id>:*`; disabling a game never deletes its data.
- A mount or runtime failure shows a friendly "this game is napping" screen with a home button; the hub and other games are unaffected.
- Parent toggles filter the catalogue immediately; disabled games' code is never loaded.

## 5. Hub and kid flow

- Splash "tap to play" (unlocks browser audio) → clubhouse → tap a station → Lumi names the game → lazy-load screen → play → house button (fixed corner) returns home.
- The clubhouse is a cut-paper-style room with Pip the geologist, Cog the inventor, and Sprout the biologist, plus one experiment station per enabled mini-game. Each station stands above the pup who hosts it: the manifest names the host, a non-hosting pup fills the remaining slot, and a game without a host, a duplicate host, or more than three enabled games falls back to an even station row. The clubhouse is the v1 world; there is no separate world map.
- Enabled stations glow and gently bounce. Disabled stations disappear entirely (no empty sockets or locks) and the remaining pups rearrange.
- The Word Garden is a hub overlay opened from the garden hotspot. It shows the cards derived from `found` word exposures (§6.2).
- The sticker wall is a separate celebration overlay. With 0 stars, tapping it shows exactly one gentle bilingual empty-state line, with no confetti and no cheer. With 1–3 stars, each tap plays one celebration. Repeated taps never create a fail state.
- No reading required: icons, preview animations, and spoken narration.
- Touch targets are at least 96×96 px with generous spacing.
- Layout is landscape-first, 16:9 to 4:3, using Phaser `Scale.FIT` with letterboxing. Touch and mouse are both first-class.
- Play surfaces render a 2560×1440 backing store (2× the 1280×720 design surface) with a 2× camera while all scene and guide coordinates stay in design units; SVG textures are rasterized at 2×, camera shake is halved, and no camera shake runs while a guide cue is active.
- Soft hub music loops by default and is mutable in the parent area.

## 6. Guide and language system

### 6.1 Lines, prompts, and the guidance loop

Every line is a keyed bilingual object with a stable ID:

```ts
export type GuideLine = {
  display: string;          // large on-screen text; display-language speech
  mother: string;           // small subtitle; mother-language speech
  helper?: string;          // explicit helper-mode sentence
  repeat?: BilingualText;   // shorter idle line; derived when omitted
  keyWords?: string[];      // word IDs embedded in helper mode
};
```

If `helper` is omitted, the engine generates it from `mother` plus the display-language forms of `keyWords`. If `repeat` is omitted, the engine derives it from the first sentence or clause of the display and mother text, so every existing line has a shorter idle prompt without a new field.

Guide contract, exposed to games as `GameHost.guide`:

```ts
export type TargetRect = { x: number; y: number; width: number; height: number }; // viewport CSS px

export type GuideApi = {
  prompt(prompt: GuidePrompt): GuideStep;
  say(line: GuideLine): Promise<void>;
  celebrate(): void;
  word(wordId: string): Promise<boolean>;
  cancelAll(): void;
};

export type GuidePrompt = {
  id: string;
  target: TargetRect | (() => TargetRect);
  action: 'tap' | 'drag' | 'hold';
  dragTo?: TargetRect | (() => TargetRect);
  line: GuideLine;
  wordIds?: string[];
  critical?: boolean;
};

export type GuideStep = {
  id: string;
  outcome: Promise<'acted' | 'auto' | 'cancelled'>;
  complete(): void;
  cancel(): void;
};
```

- Rectangles are viewport CSS pixels. A game converts its Phaser `Scale.FIT` coordinates with `src/platform/contract/geometry.ts`; the DOM overlay never imports Phaser.
- `dragTo` marks the destination for the ghost-hand drag demonstration. `wordIds` links the step to word records. `critical: true` disables auto-advance so a required step waits for the kid.
- `GuideStep.outcome` resolves to `acted` (the kid completed the action), `auto` (a non-critical step auto-advanced), or `cancelled` (navigation or unmount). `complete()` and `cancel()` settle the step directly.

Guidance loop, identical in every game:

1. Introduce — Lumi says the line and softly glows the target.
2. Prompt — after ~6 s without action, repeat the shorter line and pulse the target.
3. Demonstrate — after ~12 s, a ghost hand shows the gesture: a tap, a drag, or, for a `hold` prompt, a press-and-wait animation.
4. Never stuck — after the demo, non-critical steps auto-advance with a cheer; critical steps keep waiting (BR-8).

A game declares a step with `guide.prompt({ id, target, action, dragTo, line, wordIds, critical })` and the engine resolves it when the kid performs the action. Games may also call `guide.say`, `guide.celebrate`, `guide.word`, and `guide.cancelAll`.

### 6.2 Word moments and the word bank

- Each game declares 6–8 target words (`targetWordIds`); the two launch games together yield 12 distinct collectible English words, the post-v1 [Shadow Puppet Festival](../../game/shadow-puppet/design.md) prototype adds six more in the shared `light` topic, and the post-v1 [Volcano Rescue](../../game/volcano-rescue/design.md) Story Adventure adds five more in the shared `rescue` topic while reusing one launch word. The shared lexicon holds 23 distinct word IDs across the documented games, meeting the ≥10 Word Garden target.
- A word card shows one picture, the display word large, and the mother word small; tapping the card plays both pronunciations.
- A 2–3 picture "find it!" choice check follows. A wrong choice leaves the card available with no fail state (BR-7).
- Exposures are recorded as `heard`, `tapped`, and `found` event records. The Word Garden is a projection derived from `found` exposures, so a card appears only after the find-it success; a word ID shared across games accumulates into one card and one exposure history.
- Word IDs are shared across games, so the same card and audio are reused; the word bank is the seed for later spaced review and adaptive modes.

### 6.3 Language rule

- Exactly two supported languages: `en` (English) and `vi` (Vietnamese). V1 has no third language.
- Exactly two settings: display language (default `en`) and mother language (default `vi`). The two parent dropdowns swap these roles; either supported language can be display or mother. There is no separate parent language.
- One rendering rule everywhere, kid screens and parent area alike: display language large, mother language smaller directly underneath.
- V1 speech is fixed helper mode: a mother-language sentence with display-language key words. The full display-language sentence is replayable via the speech bubble.
- Alternate speech modes are a later enhancement, not a v1 setting.

### 6.4 Narration and voices

- Narration queues per-language segments and picks the best installed device voice for each language automatically; there is no per-voice picker.
- If a language voice is unavailable, both texts stay visible, the available language is spoken, and the Language tab shows one warning line.
- Speech cancels cleanly on navigation and ducks music while speaking.
- The replay bubble is always available on screen.
- Recorded audio packs can replace TTS later without changing any game.

## 7. Content and scripts

- Game scripts live in each game folder as typed data: `content/lines.ts` (keyed line records) and `content/steps.ts` (guidance steps referencing line keys).
- Shared vocabulary lives in `src/platform/content/lexicon/`, keyed by stable word ID and grouped by topic. Games reference IDs only; duplicate IDs are rejected.
- Shell and parent strings live in `src/platform/content/ui-strings.ts`.
- A dev-mode check plus a unit test verify: every line has display and mother text; every `keyWords`/`targetWordIds` ID resolves; every step references a real line and target; no word ID is duplicated.
- Line IDs are stable so future recorded audio maps 1:1 to `game:lineId`.
- Original or CC0 assets only, in one shared cut-paper style. Sourcing routes are fixed: in-house original SVG (an editable master plus rasterized PNGs where needed) for Pip, Cog, Sprout, the clubhouse, stations, stickers, word cards, game art, and icons; Web Audio synthesis for music and SFX; device TTS for speech; system fonts only. Verified Kenney CC0 packs may supply generic visual filler or placeholders only; v1 ships no audio files. No AI-generated asset ships. Word cards use `/assets/words/<id>.svg`. No asset is fetched at runtime. Every bundled file appears in `assets-src/provenance.json`, and `src/platform/content/assetProvenance.test.ts` enforces set equality, the license allowlist, SHA-256 checksums, source retention, franchise-term exclusion, no remote runtime asset, no audio files, no AI-generated shipped asset, and Kenney-CC0 filler-only use. The owner signs off the manifest before every release (BR-23, §14.11). Provenance policy, manifest schema, and the enforcement gate live in [asset-provenance.md](asset-provenance.md).

## 8. Parent area

- Entry: small gear in a screen corner → 3-second hold → 4-digit PIN (set on first run, stored hashed). A failed hold or PIN leaves the kid in the clubhouse. The app starts at the splash screen and has no router, so direct URL or browser-back navigation cannot open the parent area (§9).
- Five tabs:
  - Games — toggle each extension; preview its target words.
  - Language — the two language dropdowns plus the voice warning line.
  - Audio — music and effects volume.
  - Progress — stars per game; reset one or all. Reset clears stars only and preserves word-bank history.
  - About — build stamp, local diagnostics, storage status, JSON backup export and import, privacy statement, third-party credits, parent FAQ, and PIN recovery guidance.
- Toggles apply immediately and the hub rearranges.
- All text-heavy parent screens use the same bilingual pair rendering as everything else.
- The PWA update indicator and the parent-confirmed apply action live in About. They are parent-area-only and are never rendered while a game is mounted; the Games tab may show a non-interactive update banner. An update is applied only after parent confirmation (§14.8).

## 9. Data and privacy

- Local-only IndexedDB, versioned by `schemaVersion` and namespaced:
  - `settings:*` — schema version, display and mother languages, music and effects volumes, PIN credential.
  - `profile:*` — schema version, `seeded`, enabled game IDs, per-game stars, word-bank exposure events.
  - `game:<id>:*` — private game state, owned solely by that game's scoped API.
- The scoped storage API constructs these prefixes and rejects raw or cross-namespace keys; no game reads or writes another game's namespace.
- Stars: `awardStar(max)` adds exactly one star and caps the game at the `max` it supplies, never above the platform maximum of 3. Awards are replay-safe: replaying a completed stage never exceeds the cap or removes a star, and each award persists immediately.
- Progress reset, one game or all, clears stars only. Word-bank history and enabled-game choices are preserved.
- First boot is explicit, not inferred. `Profile.seeded` is persisted: empty storage creates defaults with `seeded: false` and `enabledGameIds: []`, then boot seeds every valid discovered game ID once and writes `seeded: true`. A game added later is absent from the stored list and therefore disabled, and appears in the parent Games tab for opt-in. A stored profile with `enabledGameIds: []` and `seeded: true` — the parent disabled every game — is never reseeded. A stored v0 profile with no `seeded` field migrates with `seeded: true`, including when its enabled list is empty. Only absent storage yields `seeded: false`, and a backup import writes `seeded: true`.
- The storage schema is forward-only. Migrations run in order, write the new version last, and are idempotent (§14.7).
- No accounts, network calls, or analytics.
- If storage is unavailable, the app falls back to in-memory state and shows a parent-visible warning.
- V1 data is local-only. The parent area exports and imports one versioned JSON backup; the format, validation, and durability rules live in §14.9. The PIN is excluded, the parent sets a new PIN after import, older exports migrate forward, and a newer-schema file is rejected without writes.
- There is no PIN reset screen. Recovery is clearing site data with an explicit data-loss warning, after exporting a backup (§14.9).
- Navigation is a Zustand screen state machine — `splash`, `hub`, `game`, and `parent` — with guarded transitions and an in-memory parent unlock. There is no router; a reload returns to splash, and direct URL or browser-back navigation cannot open the parent area.
- Storage stays behind the `StorageApi` boundary: values are serializable, keys use stable IDs, and word exposures are event records. A future cloud adapter (Cloudflare D1/KV, Supabase, or Firebase) can replace the local backend without changing game code. No cloud sync code ships in v1.

## 10. Launch mini-games

V1 ships two launch mini-games. Gameplay details, including each game's target-word list, live with each game under `docs/game/<slug>/`; this document covers only platform concerns and the catalogue. The post-v1 Story Adventure prototype is recorded in §10.1.

| Game | Extension folder | Game documentation |
|------|------------------|--------------------|
| Volcano Lab (flagship) | `src/games/volcano/` | [`docs/game/volcano/`](../../game/volcano/design.md) |
| Teach Cog | `src/games/teach-cog/` | [`docs/game/teach-cog/`](../../game/teach-cog/design.md) |

Each game folder contains `design.md`, `business-rules.md`, `use-cases.md`, and `test-cases.md`. Both launch games follow the extension contract in §4.3; star awards follow the platform rule in BR-20.

### 10.1 Story Adventure games

Beyond the v1 launch pair, the platform carries two post-v1 Story Adventures: [Shadow Puppet Festival](../../game/shadow-puppet/design.md), the prototype that proves the planned Goal → Story → Mission format end-to-end inside a single game folder, and [Volcano Rescue](../../game/volcano-rescue/design.md), the Tier 3 reference game built on the same game-local shell. Both stay outside the v1 launch scope.

- **Game-local shell.** Each Story Adventure owns its shell in its own folder: a data-driven story machine (named beats and typed effects), dialogue presentation, the quest strip, the Big Fix and celebration, and the picture recap on resume. No platform Story, Dialogue, Quest, Tool Belt, Assembly, Big Fix, Celebration, or Badge API exists yet; the game-local proof comes before any extraction.
- **Deferred extraction seams.** If the format proves out in owner acceptance (with optional child sessions), a later task can extract the story machine, the dialogue/quest/celebration presentation, and the game-local badge into platform APIs without re-authoring the beats. Keeping the seams in the game folder is the accepted game-local-shell decision.
- **Detail lives with the game.** Missions, science model, word moments, save design, and test cases are documented in each game's folder ([Shadow Puppet Festival](../../game/shadow-puppet/design.md), [Volcano Rescue](../../game/volcano-rescue/design.md)); this section records only each game's platform status and integration.
- **Decision note (ADR-5) — first-boot seeding asymmetry.** The first-boot seed auto-enables every valid discovered game ID (§9), so a fresh profile sees the discovered stations immediately. A profile seeded before a Story Adventure was added keeps the v1 pair until the parent enables the game in the Games tab. The asymmetry is intended post-v1 onboarding, accepted with no code change; it is not a discovery or migration defect.
- **Decision note — fourth-game hub layout fallback.** The aligned station-over-host layout requires one to three enabled games with distinct declared hosts. A fourth enabled game, a duplicate host, or a missing host falls back to the even station row, which already supports the platform's full 0–6 range with 96 px+ station targets and no overlap (`src/hub/HubStationLayout.ts`). Adding the fourth documented game is accepted against that existing fallback: no hub change is needed, and TC-UI-02 keeps the behavior pinned.

## 11. Resilience, offline, and performance

- Per-game error boundary plus mount try/catch; invalid extensions quarantined; asset, TTS, and storage failures degrade gracefully with both texts still visible.
- The service worker precaches the shell, hub, and all four games; the app is fully playable offline after the first load.
- PWA updates are offered only in the parent area and applied only after parent confirmation, never mid-play. The running version and update state are visible in the About tab (§8, §14.8).
- Performance baselines are measured, not assumed (CK-58): cold start under 3 seconds on a mid-range tablet and 60 fps on play surfaces at the reference viewport. The Playwright performance spec records both measurements.
- High-DPI rendering: `Scale.FIT` only CSS-stretches a fixed bitmap, so every play surface draws into a 2560×1440 backing store at a 2× camera zoom; textures are rasterized at 2× and effects convert absolute scales with `artScale`. Camera shake intensity is halved with `surfaceShakeIntensity` because Phaser scales shake by camera width and zoom, and no shake runs while a guide cue is active — the DOM overlay resolves cues from sprite bounds, so a shaking camera would slide the art out from under a cue. A 4K/Retina desktop may still be slightly soft; a dynamic device-pixel render scale is a V2 enhancement, not a design-resolution change.

## 12. Testing and success criteria

Automated:

- Vitest — extension registry/discovery/toggling, manifest and line validation, storage namespacing, helper-line generation, word bank, migrations, backup/restore, storage fallback, plus the read-only documentation, asset-provenance, network, architecture, and build-output audits.
- Playwright runs against two builds:
  - the production build (`npm run build` → `dist/`) for offline play, zero-network, install metadata, cold start, and PWA update confirmation;
  - the E2E-mode build (`npm run build:e2e` → `dist-e2e/` with `VITE_E2E=1`) for the canvas test bridge and deliberately broken `_fixtures-*` extensions.
- Production discovery uses `[!_]*` globs, so `_fixtures-*` folders are E2E-only and never ship. A build-output assertion verifies `dist/` contains no fixture chunks and no test bridge.
- Content lint test — bilingual completeness, ID resolution, no duplicate word IDs.
- Rendering and hub geometry — TC-UI-01 verifies the 2× backing store while the CSS box still fits the stage, and TC-UI-02 verifies each station sits above its host pup for 1–3 games.
- CI runs the full automated gate: install, typecheck, lint, `npm test`, build, `npm run build:e2e`, and `npm run test:e2e`. Post-deploy host probes (headers and MIME with `curl -I`, origin isolation, production smoke, rollback/newer-schema behavior) cannot run in CI and remain named manual gates (§14.6–§14.7).

Manual:

- Kid-test on tablet landscape and portrait.
- iOS Safari and Android Chrome voice availability.
- No dead ends; audio levels are comfortable.
- Game-specific manual checks live with each game: [Volcano Lab](../../game/volcano/test-cases.md); [Teach Cog](../../game/teach-cog/test-cases.md) defines none; [Shadow Puppet Festival](../../game/shadow-puppet/test-cases.md) holds the post-v1 prototype's manual cases.

Success criteria:

- The kid plays both launch games unaided after setup, without reading.
- Parent toggles cause zero cross-game breakage.
- At least 10 English words are heard in helper mode and collected in the Word Garden.
- Full offline play after install.
- The kid cannot reach parent settings accidentally.

## 13. Related documents

Platform:

- [Milestones](milestones.md) — delivery status, current gate, and next slate
- [Business rules](business-rules.md)
- [Use cases (Gherkin)](use-cases.md)
- [Test cases](test-cases.md)
- [Asset provenance](asset-provenance.md)

Games:

- [Volcano Lab documentation](../../game/volcano/design.md)
- [Teach Cog documentation](../../game/teach-cog/design.md)
- [Shadow Puppet Festival documentation](../../game/shadow-puppet/design.md) — post-v1 Story Adventure prototype
- [Volcano Rescue documentation](../../game/volcano-rescue/design.md) — post-v1 Tier 3 Story Adventure reference

Product research:

- [Story Adventure game catalogue](../game-ideas/design.md) — 100 story-driven mini-game ideas, the Goal → Story → Mission design chain, and the MapleStory-inspired model.

Repository:

- [First-run guide](../../../README.md)

## 14. Deployment & Release

This section covers delivery and operations. Runtime behavior is specified in §1–§12; asset sourcing and provenance are specified in [asset-provenance.md](asset-provenance.md).

### 14.1 Environments and origins

| Environment | Origin | Build | Data | Use |
|-------------|--------|-------|------|-----|
| Local development | `http://localhost:5173` | `npm run dev` | Disposable IndexedDB for localhost | Authoring and manual checks |
| E2E build | `http://localhost:4174` by default | `npm run build:e2e` → `dist-e2e/` with `VITE_E2E=1` | Disposable; test bridge enabled | Playwright bridge-driven tests |
| Host preview | Cloudflare preview or version URL on `*.workers.dev` | The same immutable artifact | Separate origin with its own IndexedDB and service worker | Pre-release verification only |
| Production | The project's `*.workers.dev` origin | The immutable artifact promoted after required checks | The family's real IndexedDB data | The installed family app |

- Data is bound to origin and browser. Local, preview, and production never share IndexedDB, service-worker cache, or installed-app state.
- Preview builds are not the family app; do not install them as one. Do not enter real progress there.
- Environments differ only by origin and deploy target; the production artifact is the one that passed CI.

### 14.2 Hosting decision record

- **Decision (2026-11-27):** host on **Cloudflare Workers Static Assets**, not Cloudflare Pages.
- **Rationale:** the app is a static `dist/` bundle with no server code. Workers static assets serves static requests without a non-commercial clause, supports native `_headers` in the asset directory, provides explicit SPA fallback through `not_found_handling: "single-page-application"`, and deploys immutable versions with rollback to recent versions. Cloudflare's guidance is to use Workers rather than Pages for new projects. The app is private now but may become public or commercial, so a host with no personal-use restriction avoids a forced migration later.
- **Alternatives considered:** Vercel (personal/non-commercial terms), Cloudflare Pages (legacy for new projects), Netlify (credit cap), GitHub Pages (no custom headers; project sites use a subpath).
- **Configuration:** assets-only Worker. `wrangler.jsonc` declares the Worker name, a `compatibility_date`, and `assets.directory: "./dist"` with `not_found_handling: "single-page-application"`. It declares no `main`, bindings, or server code.
- **Production origin (v1):** the project's `*.workers.dev` domain. No custom domain in v1.
- **Custom-domain caveat:** a Worker custom domain requires the domain's nameservers to be managed by Cloudflare. Adding one later changes the production origin, and origin is a data boundary: IndexedDB, the service worker, and the installed app are origin-bound. Export a JSON backup before the change, then reinstall and import. Treat a custom domain as a migration, not a DNS tweak.
- **Ownership:** the owner's Cloudflare account and GitHub repository own hosting and deployment. No billing is expected at family scale, and `workers.dev` has no domain renewal.

### 14.3 Build and deploy pipeline

1. **Install** — `npm ci` on a clean runner with the pinned Node version: `22.22.2+` on 22.x, `24.15+` on 24.x, or `26+`. Node 25 is unsupported. Dependencies are exact and the lockfile is committed.
2. **Static gates** — `npm run typecheck`, `npm run lint`, and `npm test` (unit, integration, documentation, asset-provenance, network, architecture, and build-output audits).
3. **Build** — `npm run build` once. Upload `dist/` and the build stamp as an immutable workflow artifact.
4. **E2E** — install Chromium with `npx playwright install chromium`, then run `npm run test:e2e`; the Playwright web servers build and serve the production and E2E outputs for the suite.
5. **Deploy** — on merge to `main`, with all required checks green, deploy the CI-built artifact from step 3 with `wrangler deploy`. If Cloudflare Git integration is used instead, configure it to run the same build commands. Production never deploys an artifact that failed steps 1–4.
6. **Post-deploy smoke** — run the production smoke in §14.6.

- Required checks: every stage above blocks merge and deploy. `main` is the production branch; tags mark releases.
- Deploy credentials live only in GitHub Actions secrets: `CLOUDFLARE_API_TOKEN` (Workers edit scope) and `CLOUDFLARE_ACCOUNT_ID`. The client bundle contains no secrets; every `VITE_*` value is public by definition.
- Build stamp: app version from `package.json`, git SHA, build time (UTC ISO 8601), storage schema version, and environment. The build injects the stamp; the parent area displays it (§14.9).
- Keep at least the previous production artifact in CI and use Cloudflare's version history for host rollback (§14.7).

### 14.4 Headers, caching, and security

HTTPS is mandatory. Service workers and `crypto.subtle` (PIN hashing) require a secure context; an HTTP LAN address is not a supported way to run the family app. `base: '/'` requires root-path hosting; do not deploy under a subpath.

Host headers (`public/_headers`, copied into `dist/`):

| Path | Header |
|------|--------|
| `/sw.js`, `/workbox-*`, `/index.html`, `/` | `Cache-Control: no-cache` |
| `/assets/*` (hashed filenames) | `Cache-Control: public, max-age=31536000, immutable` |
| `/manifest.webmanifest` | `Content-Type: application/manifest+json` and `Cache-Control: no-cache` |
| `/*` | `X-Content-Type-Options: nosniff` and the CSP baseline below |

- `sw.js` and its imported Workbox scripts must not be cached: browsers ignore HTTP cache for the top-level service-worker script by default, but `importScripts()` respects it.
- Hashed build assets are immutable and safe to cache for a year.
- Manifest MIME is verified after deploy; a wrong MIME prevents install. If the host cannot set it through `_headers`, rename the manifest to `manifest.json` with VitePWA `manifestFilename` and update every reference.
- SPA fallback is `not_found_handling: "single-page-application"` in `wrangler.jsonc`; Workbox `navigateFallback: 'index.html'` covers offline navigation. V1 has no router, so `/` is the only entry.
- CSP baseline (final; committed for `/*` in `public/_headers`): `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`. Verified 2026-11-29 against the production bundles: Phaser 3.90.0 uses no `eval` or `new Function` and starts no Web Workers, and Workbox 7.4.1 calls `importScripts()` only for the same-origin `workbox-*.js`, so neither needs an additional allowance. Re-verify with `curl -I` at the first production deploy; if a future dependency needs an allowance, change this policy and `public/_headers` together. The app makes no cross-origin requests; CSP is defense in depth, not a substitute for the no-network rule.
- `frame-ancestors 'none'` prevents the clubhouse from being embedded in another page.

### 14.5 Preview versus production

- Every deploy gets an immutable version URL. Previews are separate origins from production and have their own service worker and IndexedDB.
- Do not install a preview as the family app and do not enter real progress there. Installing a preview creates a second app with empty data.
- Subpath hosting is unsupported: the artifact is built with `base: '/'`, and a subpath deploy breaks service-worker scope, `start_url`, and asset URLs (BR-21).
- Promotion path: pull request → preview deploy → manual smoke → merge to `main` → production deploy → post-deploy smoke (§14.6). There is no direct local-to-production path.
- Preview access: v1 has one owner-maintainer, so previews are shared only with the owner. Workers preview URLs are unlisted but not secret; protect them with Cloudflare Access if they must be shared beyond the owner.

### 14.6 Versioning and release procedure

- The application version follows semantic versioning in `package.json` and is independent of the storage `schemaVersion` and each game manifest `version`. Release tags are `v<major>.<minor>.<patch>` on the deployed commit; GitHub Releases carry parent-readable notes.
- Release cadence is as needed; the parent decides when to apply an update (§14.8).

Release checklist:

1. Bump the application version and decide whether `schemaVersion` changes.
2. Confirm the provenance manifest, owner sign-off, and asset tests are current (BR-23).
3. Run the full gate: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run build:e2e`, `npm run test:e2e`.
4. Verify the build stamp in the artifact: version, git SHA, build time, schema version.
5. Deploy to production and record the deployment or version ID.
6. Run post-deploy smoke: load over HTTPS, service worker active with scope `/`, offline reload, installability and manifest, PIN gate, every station launches, parent-confirmed update prompt.
7. Keep the previous production version available for rollback; tag and publish release notes.
8. Record the rollback decision: previous version retained, and whether the release changed the schema (which requires a backup and the forward-fix rule in §14.7).

Update policy: updates are offered in the parent area and applied only after parent confirmation; no update is forced or applied during play (BR-18). The About tab shows the running version and build and whether a newer build is available; the update indicator is never rendered over a mounted game. A critical fix is explained in the release notes; the parent still applies it.

### 14.7 Rollback and data compatibility

**Host rollback is not client rollback.** Cloudflare rollback repoints the host to an earlier Worker version within the recent-version window (the 100 most recent versions; older versions may be deleted after 30 days). Installed clients keep serving their cached build until the service worker detects a different `sw.js` and the parent confirms the update. A rollback reaches installed clients only as another deploy plus a parent-confirmed update; it is not instantaneous.

- Rollback procedure: identify the last known-good version. If no schema change shipped, roll the host back and run the production smoke; the parent applies the resulting update. If a schema change shipped, do not roll back in place: forward-fix or restore from a JSON backup (§14.9).
- Deploy complete versions. During a gradual rollout a client can fetch HTML and assets from different versions; keep the previous version available until the smoke passes.
- Schema is forward-only. `schemaVersion` never decreases. Migrations run in order, write the new version last, and are idempotent (BR-19).
- Before a release that changes `schemaVersion`, the parent exports a JSON backup; the update confirmation shows this reminder. The export is the recovery point if a migration fails.
- Newer-schema behavior: if the stored schema is newer than the running code (for example, after an unintended rollback), the app must not migrate, overwrite, or delete it. It shows a parent-visible warning and instructs the parent to update to the newer build. Existing data stays intact.
- Rollback rehearsal: run at least once before the v1 release and after any schema change, on a preview origin with disposable data. Deploy version A, deploy a schema-compatible version B, roll back to A, then verify load, service-worker update, and data. When B changes the schema, deliberately verify the newer-schema warning and the backup/restore path instead of expecting A to run. Record the result with the release.

Decision order: forward-fix first; roll back only to a schema-compatible build; restore from a backup if data was affected; never clear site data as a fix.

### 14.8 Install and update instructions

Android (Chrome):

1. Open the production `workers.dev` URL in Chrome.
2. Tap the install prompt, or open Menu → **Add to Home screen** / **Install app**.
3. Launch from the home screen. The app opens standalone and works offline after the first load.

iPad (Safari):

1. Open the production URL in Safari, not an in-app browser.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Launch from the home screen. iOS Safari has no install prompt; the Share path is the only install route.

Parent update flow:

1. The parent opens the parent area (3-second hold plus PIN) and opens About. It shows the running version and an update indicator when a newer build is waiting. The Games tab may show a non-interactive banner; the update is never rendered over a mounted game.
2. The parent confirms the update. The app reloads into the new version; the update is never applied during play.
3. If the update is declined, the current version keeps working and the indicator remains.

The running version, git SHA, build time, and storage schema version are visible in the parent area diagnostics (§14.9).

### 14.9 Operations, diagnostics, backup, and support

Diagnostics (parent area About tab, local only, no network):

- App version, git SHA, build time, storage schema version, and environment.
- Storage kind (IndexedDB or in-memory fallback), whether storage is persistent (`navigator.storage.persisted()`), and estimated usage and quota (`navigator.storage.estimate()`).
- Voice availability per language and the last local error (timestamp and message from a bounded local buffer).
- Service-worker state and update availability.

Storage durability:

- After install or first play, request `navigator.storage.persist()` and show whether it was granted.
- Warn the parent when the origin is not persistent, when usage approaches the reported quota, or when a storage write fails. Play continues; the warning explains the backup path.
- Browser or OS eviction can still remove local data. A backup is the only recovery.

Backup and restore (JSON):

- The parent area About tab exports one JSON file containing the app and schema versions, export date, settings (languages, volumes), and progress (enabled games, stars, word-bank exposures). The PIN hash is excluded; after an import the parent sets a new PIN.
- Import validates the file, confirms the overwrite with an explicit warning, runs forward migrations for older exports, and refuses a file from a newer schema without changing existing data.
- The parent area shows the last export date. Export before clearing site data, changing origin, or applying a schema-changing update.

Privacy statement:

- The app has no accounts, analytics, or app-level network calls. Progress, settings, and the PIN hash stay in this browser's IndexedDB; clearing site data deletes them.
- The hosting provider (Cloudflare) may process standard request logs (IP address, user agent, requested URL, time) to serve and protect the site. The app does not receive or use those logs.
- Speech uses the device's speech-synthesis voices. Some browsers or operating systems synthesize speech over the network; that request is made by the platform, not the app, and is outside the app's no-network guarantee.
- Diagnostics are local and readable on screen. No error data is uploaded.

Third-party notices: dependency licenses are inventoried for each release and shown in the parent area About tab; asset credits and CC0 sources are listed in [asset-provenance.md](asset-provenance.md). CC0 requires no attribution, but credits are kept so provenance stays auditable.

Support and recovery:

- The parent FAQ covers install, update, backup and restore, storage warnings, voice availability, and offline behavior. It is available in the parent area About tab.
- PIN recovery: v1 has no PIN reset screen. Clearing the site data removes the PIN and all progress. Warn about the data loss, export a backup first, reinstall, import the backup, then set a new PIN.
- There is no external support channel and no telemetry. The maintainer supports the family directly.

### 14.10 Device and browser support

| Device | Supported | Notes |
|--------|-----------|-------|
| iPad | Current iPadOS and Safari at release time | Install via Share → Add to Home Screen; no install prompt; keep a backup in case of storage eviction. |
| Android tablet | Current Android and Chrome at release time | Install prompt or Add to Home screen; clearing browser data loses progress. |
| Desktop (Chromium, Firefox, Safari) | Best effort | Useful for development and parent review, not a kid-play target; voices and install behavior vary. |

- Landscape-first, 16:9 to 4:3; touch targets at least 96 px; no reading required (BR-6).
- Localization and accessibility checks are recorded for each release: English and Vietnamese are exercised through the two language settings on kid and parent screens (display large, mother smaller directly beneath); every interactive control is at least 96 px; the guide overlay is an `aria-live="polite"` region; and keyboard, mouse, and touch input work alongside each other.
- Performance baseline, measured with the production build on the reference devices: cold start under 3 seconds and 60 fps on play surfaces (CK-58). Record the measurements with the release.
- Private and incognito modes are unsupported: storage is ephemeral and install is unavailable.
- Keep the OS and browser current. Older OS or browser versions are untested.

### 14.11 Asset provenance

All visual, audio, and icon assets follow [asset-provenance.md](asset-provenance.md): in-house original SVG, Web Audio synthesis, device TTS, and verified Kenney CC0 packs for generic visual filler or placeholders only. No AI-generated asset ships, no asset is fetched at runtime, and every bundled file has a manifest entry and a provenance test. The owner signs off the manifest before each release; the release checklist cannot pass without the provenance test (BR-23).

### 14.12 V2 considerations

Not in v1; recorded so the architecture does not preclude them:

- Public or commercial distribution: the host has no non-commercial clause; a custom domain is a migration with backup (§14.2).
- Cloud sync and accounts: the storage boundary stays adapter-ready (§9); providers under consideration are Cloudflare D1/KV, Supabase, and Firebase. No sync code ships in v1.
- Co-op play: no networking, accounts, or shared state in v1.
- World map: the clubhouse is the v1 world (§5); a separate map is a future product feature, not a missing asset.