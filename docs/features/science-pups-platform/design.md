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

## 3. V1 scope

In scope:

- Extension platform: folder-per-game, auto-discovered, manifest-validated, isolation, parent toggles.
- Clubhouse hub with the three Science Pups and one station per enabled game.
- Lumi guide engine with a single fixed speech mode (helper) and Word Garden collection.
- One global language rule with two settings (mother language, display language).
- PIN-gated parent area: Games, Language, Audio, Progress.
- Launch games: [Volcano Lab](../../game/volcano/design.md), [Teach Cog](../../game/teach-cog/design.md).
- Local-only persistence, offline PWA, automated tests.

Out of scope: runtime extension installs/registry, multiple kid profiles, accounts/cloud sync, co-op/multiplayer, real AI/LLM, recorded voice packs, authoring tools, additional mini-games, speech-mode picker, per-voice pickers.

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
  shell/        app frame, navigation, parent area, PIN gate
  hub/          clubhouse Phaser scene + React overlays
  platform/
    guide/      Lumi engine, speech bubble, narration queue
    registry/   extension discovery, manifest validation, toggling
    content/    types, ui-strings, lexicon/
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

```ts
export type GameManifest = {
  id: string;             // stable; keys storage and toggles
  title: string;
  icon: string;
  accent: string;
  blurb: string;
  version: number;        // storage migration hook
  targetWordIds: string[];
};

export type GameHost = {
  root: HTMLElement;      // the game's own container
  storage: StorageApi;    // namespaced game:<id>:*
  narration: NarrationApi;
  progress: { getStars(): number; awardStar(max: number): void };
  assetUrl(path: string): string;
  exit(): void;           // back to the clubhouse
};

export type MiniGame = {
  manifest: GameManifest;
  mount(host: GameHost): Promise<void>;
  unmount(): Promise<void>;
};
```

### 4.4 Discovery and isolation

- Manifests are Zod-validated at startup; invalid extensions are quarantined with a dev log and excluded from the hub.
- Each game runs in its own container with its own Phaser instance, destroyed on exit.
- Games never import shell internals or other games, only the contract types.
- Game storage is namespaced `game:<id>:*`; disabling a game never deletes its data.
- A mount or runtime failure shows a friendly "this game is napping" screen with a home button; the hub and other games are unaffected.
- Parent toggles filter the catalogue immediately; disabled games' code is never loaded.

## 5. Hub and kid flow

- Splash "tap to play" (unlocks browser audio) → clubhouse → tap a station → Lumi names the game → lazy-load screen → play → house button (fixed corner) returns home.
- The clubhouse is a cut-paper-style room with Pip the geologist, Cog the inventor, and Sprout the biologist, plus one experiment station per enabled mini-game. The clubhouse is the v1 world; there is no separate world map.
- Enabled stations glow and gently bounce. Disabled stations disappear entirely (no empty sockets or locks) and the remaining pups rearrange.
- A sticker wall shows rewards; tapping it triggers a celebration.
- No reading required: icons, preview animations, and spoken narration.
- Touch targets are at least 96×96 px with generous spacing.
- Layout is landscape-first, 16:9 to 4:3, using Phaser `Scale.FIT` with letterboxing. Touch and mouse are both first-class.
- Soft hub music loops by default and is mutable in the parent area.

## 6. Guide and language system

### 6.1 Lines and the guidance loop

Every line is a keyed bilingual object with a stable ID:

```ts
export type GuideLine = {
  display: string;      // large on-screen text; display-language speech
  mother: string;       // small subtitle; mother-language speech
  helper?: string;      // explicit helper-mode sentence
  keyWords?: string[];  // word IDs embedded in helper mode
};
```

If `helper` is omitted, the engine generates it from `mother` plus the display-language forms of `keyWords`.

Guidance loop, identical in every game:

1. Introduce — Lumi says the line and softly glows the target.
2. Prompt — after ~6 s without action, repeat a shorter line and pulse the target.
3. Demonstrate — after ~12 s, a ghost hand shows the tap/drag gesture.
4. Never stuck — after the demo, non-critical steps auto-advance with a cheer.

A game declares a step with `guide.prompt({ target, action, line, wordIds })` and the engine resolves it when the kid performs the action. Games may also call `guide.say`, `guide.celebrate`, and `guide.word`.

### 6.2 Word moments and the word bank

- Each game declares 6–8 target words (`targetWordIds`).
- A word card shows a picture, the display word large, and the mother word small; tapping plays both pronunciations.
- The kid completes a 2–3 choice "find it!" check.
- Success adds the card to the Word Garden and records a "found" exposure; hearing and tapping record their own exposure events.
- Word IDs are shared across games, so the same card and audio are reused; the word bank is the seed for later spaced review and adaptive modes.

### 6.3 Language rule

- Exactly two settings: mother language (default Vietnamese) and display language (default English).
- One rendering rule everywhere, kid screens and parent area alike: display language large, mother language smaller directly underneath.
- No separate parent language.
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
- Original or CC0 assets only, in one shared cut-paper style. Sourcing routes are fixed: in-house original SVG (an editable master plus rasterized PNGs where needed) for Pip, Cog, Sprout, the clubhouse, stations, stickers, word cards, game art, and icons; Web Audio synthesis for music and SFX; device TTS for speech; system fonts only. Verified Kenney CC0 packs may supply generic visual filler or placeholders only; v1 ships no audio files. No AI-generated asset ships. Word cards use `/assets/words/<id>.svg`. Provenance, licensing, and enforcement live in [asset-provenance.md](asset-provenance.md).

## 8. Parent area

- Entry: small gear in a screen corner → 3-second hold → 4-digit PIN (set on first run, stored hashed).
- Tabs:
  - Games — toggle each extension; preview its target words.
  - Language — the two language dropdowns plus the voice warning line.
  - Audio — music and effects volume.
  - Progress — stars per game; reset one or all.
  - About — app version and build stamp, local diagnostics, storage status, JSON backup export and import, privacy statement, credits, and parent FAQ.
- Toggles apply immediately and the hub rearranges.
- All text-heavy parent screens use the same bilingual pair rendering as everything else.

## 9. Data and privacy

- Local-only IndexedDB:
  - `settings:*` — languages, volumes, PIN hash.
  - `profile:*` — enabled game IDs, per-game stars, word-bank exposure events.
  - `game:<id>:*` — private game state.
- A schema version enables migrations.
- No accounts, network calls, or analytics.
- If storage is unavailable, the app falls back to in-memory state and shows a parent-visible warning.
- V1 data is local-only. The parent area exports and imports a JSON backup (§14.9).
- Storage stays behind the `StorageApi` boundary: values are serializable, keys use stable IDs, and word exposures are event records. A future cloud adapter (Cloudflare D1/KV, Supabase, or Firebase) can replace the local backend without changing game code. No cloud sync code ships in v1.

## 10. Launch mini-games

V1 ships two launch mini-games. Gameplay details live with each game under `docs/game/<slug>/`; this document covers only platform concerns.

| Game | Extension folder | Game documentation |
|------|------------------|--------------------|
| Volcano Lab (flagship) | `src/games/volcano/` | [`docs/game/volcano/`](../../game/volcano/design.md) |
| Teach Cog | `src/games/teach-cog/` | [`docs/game/teach-cog/`](../../game/teach-cog/design.md) |

Each game folder contains `design.md`, `business-rules.md`, `use-cases.md`, and `test-cases.md`. Both games follow the extension contract in §4.3; star awards follow the platform rule in BR-20.

## 11. Resilience, offline, and performance

- Per-game error boundary plus mount try/catch; invalid extensions quarantined; asset, TTS, and storage failures degrade gracefully with both texts still visible.
- PWA updates are confirmed by the parent, never mid-play.
- The service worker precaches the shell, hub, and both games; the app is fully playable offline after the first load.
- Cold-start target: under 3 seconds on a mid-range tablet; 60 fps target for play surfaces.

## 12. Testing and success criteria

Automated:

- Vitest — extension registry/discovery/toggling, manifest and line validation, storage namespacing, helper-line generation, word bank, migrations, storage fallback.
- Playwright — PIN gate; toggle isolation; star persistence across reload; broken-extension quarantine; offline smoke; PWA update confirmation.
- Content lint test — bilingual completeness, ID resolution, no duplicate word IDs.

Manual:

- Kid-test on tablet landscape and portrait.
- iOS Safari and Android Chrome voice availability.
- No dead ends; audio levels are comfortable.
- Game-specific manual checks live with each game: [Volcano Lab](../../game/volcano/test-cases.md); [Teach Cog](../../game/teach-cog/test-cases.md) defines none.

Success criteria:

- The kid plays both games unaided after setup, without reading.
- Parent toggles cause zero cross-game breakage.
- At least 10 English words are heard in helper mode and collected in the Word Garden.
- Full offline play after install.
- The kid cannot reach parent settings accidentally.

## 13. Related documents

Platform:

- [Business rules](business-rules.md)
- [Use cases (Gherkin)](use-cases.md)
- [Test cases](test-cases.md)
- [Asset provenance](asset-provenance.md)

Games:

- [Volcano Lab documentation](../../game/volcano/design.md)
- [Teach Cog documentation](../../game/teach-cog/design.md)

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
| `/*` | `X-Content-Type-Options: nosniff` |

- `sw.js` and its imported Workbox scripts must not be cached: browsers ignore HTTP cache for the top-level service-worker script by default, but `importScripts()` respects it.
- Hashed build assets are immutable and safe to cache for a year.
- Manifest MIME is verified after deploy; a wrong MIME prevents install. If the host cannot set it through `_headers`, rename the manifest to `manifest.json` with VitePWA `manifestFilename` and update every reference.
- SPA fallback is `not_found_handling: "single-page-application"` in `wrangler.jsonc`; Workbox `navigateFallback: 'index.html'` covers offline navigation. V1 has no router, so `/` is the only entry.
- CSP baseline: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`. Verify Phaser and Workbox against this baseline at the first production deploy; if either requires an additional allowance, record the final CSP here. The app makes no cross-origin requests; CSP is defense in depth, not a substitute for the no-network rule.
- `frame-ancestors 'none'` prevents the clubhouse from being embedded in another page.

### 14.5 Preview versus production

- Every deploy gets an immutable version URL. Previews are separate origins from production and have their own service worker and IndexedDB.
- Do not install a preview as the family app and do not enter real progress there. Installing a preview creates a second app with empty data.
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
6. Run post-deploy smoke: load over HTTPS, service worker active with scope `/`, offline reload, installability and manifest, PIN gate, both games, parent-confirmed update prompt.
7. Keep the previous production version available for rollback; tag and publish release notes.
8. Record the rollback decision: previous version retained, and whether the release changed the schema (which requires a backup and the forward-fix rule in §14.7).

Update policy: updates are offered in the parent area and applied only after parent confirmation; no update is forced or applied during play (BR-18). The parent area shows the running version and build and whether a newer build is available. A critical fix is explained in the release notes; the parent still applies it.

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

1. The parent opens the parent area (3-second hold plus PIN) and sees the running version and an update indicator when a newer build is waiting.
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