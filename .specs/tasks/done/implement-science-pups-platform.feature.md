---
title: Implement Science Pups extensible kids mini-game platform
---

> **Required Skill**: You MUST use and analyse `vite-phaser-minigame-platform` skill before doing any modification to task file or starting implementation of it!
>
> Skill location: `.claude/skills/vite-phaser-minigame-platform/SKILL.md`

## Initial User Prompt

create a game platform that can contains many games or a game that can contains many mini game inside. Each mini game is a extension, can opt-in/opt-out without destroying others.

- Target user: kid 4+ years old.
- Game type: science, AI for kid, add more later. It can be everything what the 4+ years old kid can understand and learn.
- A game example: 
1. an interactive game that teach kid how an vocalno work, kid can attend to cause a volcanic eruption.

### Requirements

Goal: Build a web/PWA "Science Pups" clubhouse game for one Vietnamese 4-year-old as an extensible mini-game platform: each mini-game is an isolated extension that a parent can opt in or out without breaking other games or losing their data.

Authoritative documentation lives in the feature folder (do not duplicate it in this task file):

- Design: `docs/features/science-pups-platform/design.md`
- Business rules: `docs/features/science-pups-platform/business-rules.md`
- Use cases (Gherkin): `docs/features/science-pups-platform/use-cases.md`
- Test cases: `docs/features/science-pups-platform/test-cases.md`

V1 scope:

- React + TypeScript shell, Phaser 3.x play surfaces, Vite PWA, local-only IndexedDB.
- Folder-per-game extensions with Vite auto-discovery, manifest validation, isolated storage/runtime, friendly failure containment, and parent toggles.
- Clubhouse hub; Lumi guide engine with fixed helper mode; word moments + Word Garden; one global language rule (display language large, mother language small) with two settings (defaults: English display, Vietnamese mother).
- PIN-gated parent area: Games, Language, Audio, Progress.
- Launch games: Volcano Lab (flagship) and Teach Cog (tiny AI game).
- Offline play after first load; Vitest + Playwright + content-lint tests.

Success criteria:

- The kid plays both games unaided after setup.
- Parent toggles cause zero cross-game breakage.
- At least 10 English words are collected in the Word Garden.
- Offline play works after install.
- The kid cannot reach parent settings accidentally.

Out of scope for v1: runtime extension installs, multiple profiles, accounts/cloud sync, real AI/LLM, recorded voice packs, authoring tools, additional mini-games, speech-mode picker, per-voice pickers.

# Description

Science Pups is a web/PWA clubhouse game platform for one Vietnamese 4-year-old, built to grow by addition: every mini-game is a self-contained extension that a parent can switch on or off without breaking other games or losing the child's stars, words, or progress. This task delivers the complete v1 platform from an empty repository — React + TypeScript shell, Phaser 3.x play surfaces, Vite PWA, folder-per-game extension registry and host contract, Lumi guide engine, one global bilingual rule, Word Garden, PIN-gated parent area (Games, Language, Audio, Progress, and an About tab with version/diagnostics/backup/privacy/FAQ), local-only IndexedDB persistence with a sync-ready storage boundary, offline support, local JSON export/import, CI/build/deploy/release/operations, asset provenance enforcement, and the two launch games: Volcano Lab (three-stage volcano experiment hosted by Pip) and Teach Cog (tiny AI game hosted by Cog). The clubhouse is the v1 world; there is no world map.

The child needs independent, fail-free play that teaches science and AI ideas through cause and effect, with English vocabulary anchored to action while Vietnamese remains the mother language. The parent needs control over which games appear, the language pair, audio, progress, updates, and backups — without any route for the child to reach settings, for progress to leave the device, or for an update to interrupt play. The maintainer needs a reproducible gate and a safe release path: a CI-verified immutable artifact hosted on Cloudflare Workers Static Assets at a fixed HTTPS root origin, a build stamp, a release checklist with post-deploy smoke, and rollback rules that never migrate or delete parent data. Every shipped asset must be traceable to an in-house or CC0 origin. The platform must accept future mini-games by adding a folder, not by editing the shell, so the product can grow without rework or regressions.

The authoritative product documentation is split by scope and must not be duplicated in this task file or across scopes. Platform concerns live in `docs/features/science-pups-platform/` (`design.md` including §14 Deployment & Release, `business-rules.md` BR-1..BR-24, `use-cases.md`, `test-cases.md`, and `asset-provenance.md`), with `README.md` as the delivery and first-run guide and `CLAUDE.md` as the repository layout rule. They describe platform-only behaviour, with a launch-game catalogue that links to each game's documentation. Game-specific gameplay detail — stage flows, scoring, hosts, per-game word lists, game rules, game scenarios, and game test cases — lives with each launch game in `docs/game/volcano/` and `docs/game/teach-cog/`, each owning the same four artifacts. The platform design, business rules, use cases, and test cases must contain no game-specific gameplay sections beyond catalogue entries and links, and extension documentation must not be copied into the platform docs; rule, use-case, and test-case definitions and IDs are defined exactly once (platform BR-1..BR-24 and platform TC IDs in the platform docs; `BR-VOL-*`/`BR-COG-*`, game scenarios, and `TC-GAM-01`, `TC-GAM-02`, `TC-MAN-03` in the owning game folder). Moved IDs stay traceable from the platform inventory to their game folder, and every cross-document link resolves. Where the draft docs conflict with this task's resolved architecture decisions, the resolved decisions govern; in particular Teach Cog declares the six target words `robot`, `learn`, `shape`, `sort`, `color`, `toy` (decision #4). Mandated constraints: original in-house SVG, Web Audio-synthesized music/SFX, and device TTS only; verified Kenney CC0 packs for generic UI/icon/shape filler only; no AI-generated shipped assets; no shipped audio files; no licensed franchise content (the repository folder name is historical); local-only data with no accounts/analytics/runtime network in v1; no fail states or reading requirements; 96 px minimum touch targets; landscape-first layout; and the specified stack (React + TypeScript strict, Phaser 3.x, Vite PWA, Zustand, Zod, `idb-keyval`, Vitest, Playwright).

**Scope**:
- Included: extension platform (discovery, manifest validation, isolation, safe failure, parent toggles), clubhouse hub (the v1 world), Lumi guide with escalation, helper-mode bilingual speech, Word Garden, PIN parent area (Games/Language/Audio/Progress/About), Volcano Lab, Teach Cog, namespaced persisted data with migrations, local JSON backup export/import with persistent-storage and quota warnings, offline PWA with parent-confirmed updates, content lint and automated tests, and the two-scope documentation architecture plus `asset-provenance.md` and `README.md`, Cloudflare Workers Static Assets deployment configuration at the root origin with security headers and caching, GitHub Actions CI gate, build stamp, release checklist with post-deploy smoke and rollback procedure, install/update guidance, local diagnostics and privacy/third-party/support content, device matrix, and the asset provenance manifest, automated test, and owner sign-off.
- Excluded: cloud DB/accounts/cloud sync and co-op/multiplayer (v2), a world map (v2; the clubhouse is the v1 world), a custom domain in v1 (deferred as an origin migration requiring backup and reinstall), runtime extension installs/registry, multiple kid profiles, real AI/LLM, recorded voice packs, authoring tools, additional mini-games, speech-mode picker, per-voice pickers, analytics or external error reporting, and merging game-specific gameplay content into the platform docs or moving platform behaviour into game docs.

**User Scenarios**:
1. **Primary Flow**: the kid taps to play, enters the clubhouse, plays Volcano Lab through heat → eruption → cool-down and Teach Cog through teach → wrong guess → correction, earning stars and collecting word cards into the Word Garden.
2. **Alternative Flow**: the parent holds the gear for 3 seconds, enters the PIN, disables Volcano Lab, changes languages and volume, resets one game's stars, opens About to export a JSON backup, and confirms a pending update; the hub rearranges immediately, Volcano's stars return when re-enabled, and the update applies only after confirmation.
3. **Error Handling**: an invalid game is quarantined; a failing game shows "this game is napping" with a home button; a missing language voice keeps both texts visible with one warning; blocked storage runs in memory with a parent warning; quota pressure or a write failure warns with the backup path; offline play still works; updates wait for parent confirmation; an import from a newer schema is rejected without overwriting; after a schema-changing release, the maintainer forward-fixes or restores from backup rather than rolling back in place.

---

## Acceptance Criteria

**Checklist:**

| ID | Question | Category | Importance |
|----|----------|----------|------------|
| CK-1 | Does adding a valid game folder (manifest + mount/unmount) surface it in the hub catalogue without editing the shell, registry, or any other game? | hard_rule | essential |
| CK-2 | Does each game mount into its own container with its own Phaser instance destroyed on exit, importing only the extension contract types (no shell internals, no other games)? | hard_rule | essential |
| CK-3 | Are manifests Zod-validated at startup, with invalid extensions quarantined, dev-logged, and excluded while every valid game remains in the catalogue? | hard_rule | essential |
| CK-4 | Does a mount or runtime failure show the friendly "this game is napping" screen with a working home button, leaving the hub and other games fully playable? | hard_rule | essential |
| CK-5 | Does disabling a game immediately remove its station and stop its code from loading, retain its `game:<id>:*` data, and restore stars/progress on re-enable without affecting other games? | hard_rule | essential |
| CK-6 | Is all persistence local IndexedDB under `settings:*`, `profile:*`, and `game:<id>:*`, with no game reading or writing another game's namespace? | hard_rule | essential |
| CK-7 | Does schema-versioned migration preserve stars, enabled-game choices, and word-bank history when upgrading from an older schema? | hard_rule | essential |
| CK-8 | Does the app run with in-memory state and show a parent-visible warning when IndexedDB cannot be opened? | hard_rule | essential |
| CK-9 | Does the runtime make zero network requests (no accounts, analytics, or remote assets) after the app loads? | hard_rule | essential |
| CK-10 | Is every content line bilingual with non-empty display and mother text, every referenced line/word ID resolvable, and every line and word ID unique (content lint passes)? | hard_rule | essential |
| CK-11 | When helper text is omitted, is the helper sentence generated from the mother text plus display-language key words, and is the full display-language sentence replayable from the speech bubble? | hard_rule | essential |
| CK-12 | Does every kid and parent screen render the display language large with the mother language smaller directly beneath, driven by exactly two settings defaulting to English display and Vietnamese mother? | hard_rule | essential |
| CK-13 | Are voices auto-selected per language with no per-voice or speech-mode picker, and when a language voice is unavailable do both texts remain visible with exactly one warning line in the Language tab? | hard_rule | essential |
| CK-14 | On idle does the guide repeat a shorter line and pulse the target at ~6 s, show a ghost hand at ~12 s, auto-advance only non-critical steps with a cheer, and leave critical steps waiting? | hard_rule | essential |
| CK-15 | Does a completed word moment play both pronunciations on card tap, pass a 2–3 choice find-it check, add the card to the Word Garden, and record heard/tapped/found exposures? | hard_rule | essential |
| CK-16 | Do games declare 6–8 target word IDs each, reuse shared IDs across games with accumulated exposures, and yield at least 10 distinct collectible English words? | hard_rule | essential |
| CK-17 | Is the parent area reachable only through a 3-second gear hold plus a correct 4-digit PIN set on first run and stored hashed, with every failure leaving the kid in the clubhouse? | hard_rule | essential |
| CK-18 | Does the parent area provide Games (toggles + target-word preview), Language (two dropdowns + voice warning), Audio (music and effects volume), Progress (per-game stars, reset one/all), and About (version/diagnostics/backup/privacy/FAQ)? | hard_rule | essential |
| CK-19 | Is every flow free of fail-causing timers, lives, penalties, and dead ends, with every step completable and replayable? | hard_rule | essential |
| CK-20 | Are all interactive controls at least 96×96 CSS px, and does the layout render correctly landscape-first from 16:9 to 4:3 with both touch and mouse? | hard_rule | essential |
| CK-21 | Can both launch games be completed using only narration and visual cues, with no interaction gated on reading text? | hard_rule | essential |
| CK-22 | Does Volcano Lab implement heat, eruption, and cool-down stages, teach its declared words, award one star per stage, and allow replay? | hard_rule | essential |
| CK-23 | Does Teach Cog implement teach, deterministic sometimes-wrong guess, correction, and celebration with drag-only input, and remain playable when Volcano Lab is disabled? | hard_rule | essential |
| CK-24 | Does the hub show three pups and one glowing/bouncing station per enabled game, remove disabled stations entirely with pups rearranging, provide a home button, and trigger a sticker-wall celebration? | hard_rule | important |
| CK-25 | Does the PWA precache the shell, hub, and both launch games so the app launches and plays fully offline after first load, expose install metadata (web app manifest and icons), and defer updates to parent confirmation, never mid-play? | hard_rule | essential |
| CK-26 | Are all characters, names, art, and audio original or CC0, with no licensed franchise terms, assets, or lookalikes? | hard_rule | essential |
| CK-27 | Do the project's build, typecheck, lint, unit/content-lint, and Playwright e2e commands run to completion with zero failures? | hard_rule | essential |
| CK-28 | Does every test type selected in the Test Strategy (unit, integration, e2e) have at least one corresponding test? | hard_rule | essential |
| CK-29 | Does every row of the Test Matrix (main + edge + error) have a corresponding test? | hard_rule | essential |
| CK-30 | Does every testable checklist item resolve to at least one real, passing test, with no orphans? | hard_rule | essential |
| CK-31 | Does every entry in the Test Cases to Cover list have an implemented test? | hard_rule | essential |
| CK-32 | Is game code lazy-loaded so disabled or unvisited games are not in the initial payload, and does the production build cold-start within 3 seconds locally? | principle | important |
| CK-33 | Do Phaser play surfaces reuse pre-created scene objects instead of allocating new objects in per-frame update loops? | principle | important |
| CK-34 | Does narration cancel on navigation, does music duck while speaking, does the splash tap unlock audio, does hub music loop by default and follow the parent volume, and is the replay bubble always available? | principle | important |
| CK-35 | Is shared logic and content centralized (one registry, one lexicon/card set, one bilingual pair) instead of copy-pasted per game? | principle | important |
| CK-36 | Are platform docs kept in `docs/features/science-pups-platform/` and each game's docs in `docs/game/<slug>/` (no product docs in `.specs/`), and were only small, scope-appropriate cleanups made without scope creep? | principle | optional |
| CK-37 | Does any game import shell internals or another game, or does the shell hardcode a game import list? | principle | pitfall |
| CK-38 | Are settings, profile, or game keys written outside their `settings:*` / `profile:*` / `game:<id>:*` namespace? | principle | pitfall |
| CK-39 | Is the parent area reachable via single tap, direct URL, browser back, or an unguarded route without the 3-second hold and PIN? | principle | pitfall |
| CK-40 | Does the runtime perform network calls, analytics, remote font/asset loading, or account flows? | principle | pitfall |
| CK-41 | Is any kid-facing interaction text-only, reading-dependent, timed, or punishable by a fail state? | principle | pitfall |
| CK-42 | Does any content use licensed franchise characters, names, or lookalike art (Paw Patrol or otherwise)? | principle | pitfall |
| CK-43 | Are exact dependency versions pinned in the project manifest and lockfile so installs are reproducible? | principle | important |
| CK-44 | Do asset, speech, and storage failures degrade gracefully with both language texts still visible and no shell crash? | principle | important |
| CK-45 | Does each launch game (`volcano`, `teach-cog`) own `docs/game/<slug>/` containing all four artifacts (`design.md`, `business-rules.md`, `use-cases.md`, `test-cases.md`)? | hard_rule | essential |
| CK-46 | Do the platform design, business rules, use cases, and test cases contain no game-specific gameplay sections (stage flows, scoring, per-game word lists, game scenarios, game test definitions), allowing only catalogue entries and links to `docs/game/<slug>/`? | hard_rule | essential |
| CK-47 | Is every business-rule, use-case, and test-case definition and ID defined exactly once — platform BR-1..BR-24 and platform TC IDs only in platform docs; `BR-VOL-*`/`BR-COG-*`, game scenarios, and `TC-GAM-01`/`TC-GAM-02`/`TC-MAN-03` only in their owning game docs — with no duplicated definitions or reused IDs across scopes? | hard_rule | essential |
| CK-48 | Do every relative cross-document link among platform docs (including `asset-provenance.md`), game docs, and `README.md` resolve, and does `CLAUDE.md` describe both `docs/features/<slug>/` and `docs/game/<slug>/` with the no-duplication rule? | hard_rule | essential |
| CK-49 | Do the moved IDs (`TC-GAM-01`, `TC-GAM-02`, `TC-MAN-03`) appear exactly once in their owning game doc and remain traceable through the platform docs' links to the game inventories? | hard_rule | important |
| CK-50 | Does production deploy as a static bundle on Cloudflare Workers Static Assets from the repository root (`base: '/'`, HTTPS, SPA fallback) with committed deploy configuration (`wrangler.jsonc`), and are preview and production origins kept separate as documented? | hard_rule | essential |
| CK-51 | Does the committed GitHub Actions CI pipeline run install, typecheck, lint, unit/integration/docs+asset audits, build, and e2e on a clean runner with required checks, while keeping deploy credentials in secrets and no secrets in the client bundle? | hard_rule | essential |
| CK-52 | Are `sw.js`/`workbox-*`/`index.html` served no-cache, hashed `/assets/*` immutable for a year, the web manifest served as `application/manifest+json`, unknown paths served the SPA entry, and subpath hosting rejected? | hard_rule | essential |
| CK-53 | Does every production build carry a build stamp (app version, git SHA, build time, storage schema version, environment) and does the release procedure define the full gate, post-deploy smoke, release tag/notes, and rollback rules (host rollback is not client rollback; schema changes require backup and forward-fix)? | hard_rule | essential |
| CK-54 | Are Android Chrome and iPad Safari install paths documented (Add to Home Screen), is the running version visible in the parent area, and is every update applied only after parent confirmation and never during play? | hard_rule | essential |
| CK-55 | Is every bundled asset listed in `assets-src/provenance.json` with origin, author, license, date, checksum, retained source, and release sign-off, and does the automated provenance test enforce set equality, the license allowlist, SHA-256, franchise-term exclusion, no remote runtime assets, no shipped audio files, Kenney-CC0-filler-only, and no AI-generated shipped assets? | hard_rule | essential |
| CK-56 | Does the parent area export and import one validated, versioned JSON backup (PIN excluded; new PIN after import; newer-schema file rejected without overwrite; older export migrated forward), with persistent-storage request and quota/eviction warnings, while storage stays behind the sync-ready `StorageApi` boundary and no cloud sync ships? | hard_rule | essential |
| CK-57 | Does the About tab show local diagnostics (app/schema version, git SHA, build time, storage kind and persistence, voice status, last error, service-worker/update state), state the privacy and network-TTS caveats, list third-party notices, provide the parent FAQ, and document PIN recovery as clear-site-data with a data-loss warning? | hard_rule | essential |
| CK-58 | Is the supported device matrix (iPad Safari, Android Chrome, desktop best effort; private mode unsupported) documented with cold start under 3 s and 60 fps measured, and are localization and accessibility checks recorded? | hard_rule | important |

**Regular Checks:**

- [ ] Build passes: `npm run build`
- [ ] Typecheck passes with TypeScript strict: `npm run typecheck` (`tsc --noEmit` or `tsc -b`)
- [ ] Lint passes with zero errors/warnings: `npm run lint` (oxlint)
- [ ] Unit and content-lint tests pass once, non-interactively: `npm test`
- [ ] Playwright e2e tests pass: `npm run test:e2e`
- [ ] CI pipeline is green on a clean runner: GitHub Actions runs `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run build:e2e`, and `npm run test:e2e`, and all checks are required before merge to `main` and before deploy (workflow review is manual until CI is live)
- [ ] Dependency versions are pinned in the project manifest and lockfile for reproducible installs
- [ ] Documentation boundary verified by the documentation-structure audit in `npm test`: platform docs contain no game-specific gameplay content, each launch game has all four artifacts under `docs/game/<slug>/`, rule/use-case/test-case IDs are unique across scopes, and every cross-doc link resolves
- [ ] Documentation, asset-provenance, network, architecture, and build-output audits pass inside `npm test`, including the `assets-src/provenance.json` schema/set-equality/license/checksum/source-retention/originality checks
- [ ] Production build and preview smoke pass: `npm run build`, then `npm run preview`; load once, verify service-worker scope `/`, offline reload, install metadata, PIN gate, both games, and parent-confirmed update (manual gate; design §14.6)
- [ ] Release checklist completed for the deployed artifact: build stamp matches (version, git SHA, build time, schema version), post-deploy headers verified with `curl -I` for `/sw.js`, `/index.html`, a hashed asset, and `/manifest.webmanifest`, and the rollback decision/backup step recorded (manual gate; design §14.6–§14.7)
- [ ] No code duplication: new code does not duplicate function/logic/concept that already exists elsewhere; shared registry, lexicon/cards and bilingual pair are reused
- [ ] Boy Scout Rule: scope-appropriate small improvements made to touched code (renames, dead-code removal, missing types) without scope creep
- [ ] Every test type selected in the Test Matrix (unit / integration / e2e) has at least one corresponding test
- [ ] Every Test Matrix row (main + edge + error) has a corresponding test
- [ ] Every testable checklist item resolves to at least one real, passing test — no orphans
- [ ] Every entry in the Test Cases to Cover list has an implemented test

**Rubric:**

| Criterion | Weight |
|-----------|--------|
| Extension Discovery Without Shell Edits | 0.06 |
| Failure Containment | 0.07 |
| Non-Destructive Opt-Out | 0.06 |
| Bilingual Rule Fidelity | 0.09 |
| Guide Escalation | 0.06 |
| Word Learning and Collection | 0.06 |
| Child-Safe Usability | 0.07 |
| Persistence, Privacy and Resilience | 0.08 |
| Launch-Game Completeness | 0.09 |
| Verification Quality | 0.06 |
| Play-Surface Efficiency and Load Strategy | 0.04 |
| Documentation Architecture | 0.04 |
| Deployment, Release & Provenance Readiness | 0.10 |
| Project Guidelines Alignment | 0.12 |

**Rubric Score Definitions:**

Scale: 1-5 integers, anchor-relative — each criterion pins `score_2`/`score_4`, and 1/3/5 are placed relative to them.

### Extension Discovery Without Shell Edits

Is the game catalogue derived from the games folder — eager manifests plus lazy game loaders — rather than a hand-maintained list? Would adding a valid game folder require zero edits to the shell, registry, or another game?

Inspect how the catalogue and loaders are built. Search for game-ID literals or static imports of game entries in the shell/registry. Add a fixture game folder and check whether the catalogue changes without code edits. Place the evidence against the anchors.

#### Anchors

**contrast**: Catalogue is derived from a glob over game folders rather than a hand-maintained import list.

**score_2**:

```text
const GAMES = [VolcanoLab, TeachCog]; // add new games here
```

**score_4**:

```text
const manifests = import.meta.glob('../games/*/manifest.ts', { eager: true });
const loaders = import.meta.glob('../games/*/index.ts');
```

### Failure Containment

Is a game's mount/runtime failure caught at the game boundary and replaced by the friendly "this game is napping" screen with a working exit, while the hub and other games remain usable? Does each game get its own container and Phaser instance?

Trace the mount path and error boundary. Force a mount rejection and an in-game runtime throw. Observe whether navigation survives and whether the napping screen offers a home route. Place the evidence against the anchors.

#### Anchors

**contrast**: Mount failures are caught and replaced by the napping screen instead of escaping to the shell.

**score_2**:

```text
await game.mount(host);
```

**score_4**:

```text
try { await game.mount(host); } catch (err) { showNapping(game.manifest); }
```

### Non-Destructive Opt-Out

Does disabling a game only filter the catalogue and stop its code from loading, while its `game:<id>:*` data stays intact and re-enabling restores stars/progress? Are other games untouched by the toggle?

Inspect the toggle handler and repository/storage calls. Diff the game namespace before disabling and after re-enabling. Check that another game's data and catalogue entry are unchanged. Place the evidence against the anchors.

#### Anchors

**contrast**: Disabling filters the catalogue without deleting the game's stored data.

**score_2**:

```text
for (const key of gameKeys(id)) await del(key); // disable
```

**score_4**:

```text
await settings.set('enabledGames', enabled.filter(g => g !== id));
```

### Bilingual Rule Fidelity

Does every kid and parent screen render the display language large with the mother language smaller directly beneath, from exactly two settings (defaults English display / Vietnamese mother)? Is the helper sentence generated from mother text plus display key words, and is the full display sentence replayable?

Locate the shared bilingual rendering path and audit its use on kid screens and all parent tabs. Compare DOM order and computed font sizes. Inspect helper generation and replay. Place the evidence against the anchors.

#### Anchors

**contrast**: Every rendered line carries the mother text beneath the display text instead of display-only.

**score_2**:

```text
<p>{line.display}</p>
```

**score_4**:

```text
<p className="display">{line.display}</p>
<p className="mother">{line.mother}</p>
```

### Guide Escalation

Does the guide escalate on idle — shorter repeat plus target pulse at ~6 s, ghost hand at ~12 s — auto-advance non-critical steps with a cheer, keep critical steps waiting, and cancel timers when the game exits?

Inspect the guide's idle state machine and timer cleanup. Run fake-timer boundaries around 6 000 ms and 12 000 ms. Check critical vs non-critical behavior and navigation cleanup. Place the evidence against the anchors.

#### Anchors

**contrast**: Idle time triggers staged escalation instead of leaving the prompt static.

**score_2**:

```text
guide.say(line); // no idle escalation
```

**score_4**:

```text
if (idle >= 6000) guide.repeatShort();
if (idle >= 12000) guide.ghostHand();
```

### Word Learning and Collection

Does a word moment show a picture with display word large and mother word small, play both pronunciations, use a 2–3 choice check, add the card to the Word Garden, and record heard/tapped/found exposures? Are shared IDs reused across games and at least 10 distinct words collectible?

Inspect the word card and collection flow. Trigger a card tap and a find-it success; verify two pronunciation calls, a garden entry and an exposure record. Check the union of target IDs across games. Place the evidence against the anchors.

#### Anchors

**contrast**: The completed card enters the Word Garden with a recorded exposure instead of only awarding a star.

**score_2**:

```text
showCard(word); awardStar();
```

**score_4**:

```text
showCard(word); await wordBank.collect(word.id, 'found');
```

### Child-Safe Usability

Are kid interactions large visual targets with spoken cues, free of reading requirements, fail-causing timers, lives, penalties and dead ends? Are touch targets at least 96×96 CSS px and does the layout work landscape-first 16:9–4:3 with touch and mouse?

Measure bounding boxes of interactive elements at 16:9 and 4:3. Audit guide steps for spoken lines and visual targets, and search for timer/fail mechanics. Place the evidence against the anchors.

#### Anchors

**contrast**: The touch target meets the 96 px minimum instead of 48 px.

**score_2**:

```text
<button style={{ width: 48, height: 48 }} />
```

**score_4**:

```text
<button style={{ width: 96, height: 96 }} />
```

### Persistence, Privacy and Resilience

Is progress stored in versioned, namespaced IndexedDB (`settings:*`, `profile:*`, `game:<id>:*`) with migrations preserving stars/enabled/words? Does blocked storage degrade to in-memory play with a parent warning? Are there zero runtime network calls?

Inspect the persistence layer, schema version and migration path. Diff namespaces for cross-writes. Simulate blocked IndexedDB. Record network requests after load. Place the evidence against the anchors.

#### Anchors

**contrast**: Progress is written through the scoped namespaced storage API rather than a raw global key.

**score_2**:

```text
await idbKeyval.set('stars', stars);
```

**score_4**:

```text
await storage.set('profile:stars', stars); // scoped namespace
```

### Launch-Game Completeness

Does Volcano Lab run heat → eruption → cool-down with the specified interactions, words and one star per stage, replayably? Does Teach Cog run teach → deterministic wrong guess → correction → celebration, drag-only, and remain playable with Volcano disabled?

Play both games end to end and inspect stage/step definitions. Verify star awards, declared words, replay, and Teach Cog's deterministic wrong guess. Place the evidence against the anchors.

#### Anchors

**contrast**: Volcano Lab runs the full three-stage arc with one star per stage instead of a single eruption action.

**score_2**:

```text
function onTapErupt() { playBoom(); awardStar(); }
```

**score_4**:

```text
await runStage('heat');
await runStage('eruption');
await runStage('cool');
```

### Verification Quality

Do tests assert the documented behaviour and failure paths across unit, integration and e2e — toggles, persistence, quarantine, offline, parent gate, game flows — rather than snapshotting rendered trees? Does every testable checklist item resolve to a test?

Map the test suite to `test-cases.md` and the Test Cases to Cover list. Check for behaviour assertions and failure-path coverage; flag snapshot-only suites. Place the evidence against the anchors.

#### Anchors

**contrast**: Tests assert documented cross-game behaviour instead of a snapshot of the whole app.

**score_2**:

```text
it('renders', () => expect(<App />).toMatchSnapshot());
```

**score_4**:

```text
it('keeps Teach Cog playable when Volcano Lab is disabled', async () => { ... });
```

### Play-Surface Efficiency and Load Strategy

Is game code split into lazy chunks so disabled/unvisited games never load, and do Phaser update loops reuse pre-created scene objects instead of allocating per frame?

Inspect the production build manifest for per-game chunks and the clubhouse initial requests. Scan update loops for `add.sprite`/`add.image` calls. Measure production cold start locally. Place the evidence against the anchors.

#### Anchors

**contrast**: Per-frame work reuses existing scene objects rather than creating new ones.

**score_2**:

```text
update() { this.add.sprite(this.x, this.y, 'lava'); }
```

**score_4**:

```text
update() { this.lavaSprite.setPosition(this.x, this.y); }
```

### Documentation Architecture

Is the documentation split by scope — platform docs describe platform behaviour only, each launch game owns `docs/game/<slug>/` with design, business rules, use cases, and test cases, and no rule/use-case/test-case definition or ID is duplicated across the boundary? Do links connect the scopes instead of copied content?

Inspect the platform and game docs. List every game-specific section, rule ID, scenario, and test ID and locate its single owning document. Follow each cross-document link from the platform catalogue to the game folders. Place the evidence against the anchors.

#### Anchors

**contrast**: Gameplay stage detail is replaced by a catalogue entry that links to the game's own documentation folder.

**score_2**:

```text
## 10. Launch mini-games

### Volcano Lab — Stage flow
1. Heat stage — drag hot stones into the magma chamber.
2. Eruption stage — press the pulsing control to erupt.
3. Cool-down stage — drag water; a flower sprouts.
```

**score_4**:

```text
## 10. Launch mini-games

| Game | Extension folder | Game documentation |
|------|------------------|--------------------|
| Volcano Lab | `src/games/volcano/` | [`docs/game/volcano/`](../../game/volcano/design.md) |
```

### Deployment, Release & Provenance Readiness

Does the project ship a reproducible CI-verified static artifact to Cloudflare Workers Static Assets at a fixed HTTPS root origin, with committed deploy configuration, correct headers and caching, a build stamp, a release checklist with post-deploy smoke and rollback rules, documented install/update paths, an enforced asset-provenance manifest, local backup/restore with storage-durability warnings, local diagnostics/privacy/support content, and a documented device/performance baseline (CK-50..CK-58)?

Inspect the deploy configuration, CI workflow, headers file, build script and stamp, release and rollback documentation, install/update guidance, provenance manifest and its test, backup export/import path, About tab, and device matrix. Place the evidence against the anchors.

#### Anchors

**contrast**: Deployment is gated by the verification and provenance check rather than a bare build-and-deploy.

**score_2**:

```text
# release procedure
npm run build
npx wrangler deploy
```

**score_4**:

```text
# release procedure
npm test   # CI + provenance gate must pass first
npm run build
npx wrangler deploy
```

### Project Guidelines Alignment

Does the implementation honor `CLAUDE.md`, `README.md`, the platform docs (including `asset-provenance.md`), and the game docs: original/CC0/Kenney-filler assets with provenance, local-only data, pre-reader constraints, the repository delivery commands, and the documentation layout (platform docs in `docs/features/<slug>/`, extension docs in `docs/game/<slug>/`, no product docs in `.specs/`)? Walk every discovered guideline and quote the honoring or violating evidence.

Classify `CLAUDE.md`, `README.md`, the platform docs, and the game docs as HIGH-CRITICALITY binding rules. For each, quote the rule and the code/content that honors or violates it. Treat a binding-rule violation as stronger evidence than a style preference. Place the evidence against the anchors.

#### Anchors

**contrast**: Characters are original creations rather than licensed franchise names.

**score_2**:

```text
const pups = ['Chase', 'Marshall', 'Skye'];
```

**score_4**:

```text
const pups = ['Pip', 'Cog', 'Sprout'];
```

**Test Strategy:**

**Criticality:** MEDIUM-HIGH

**Test Matrix:**

| Type | Size | Framework | Dependencies | Gate |
|------|------|-----------|--------------|------|
| unit | small | Vitest | In-memory fakes; fake timers; React DOM server for bilingual pair rendering; Node `fs` for the documentation-structure, deployment-config, CI-workflow, headers, and asset-provenance audits; pure boundary predicates for 96 px, 6-8 words, and cold-start budgets | Gate 1 |
| integration | medium | Vitest | `fake-indexeddb`; Vite `import.meta.glob` over real game folders; jsdom or happy-dom; production `dist/` build output and backup export/import modules | Gate 2 |
| e2e | large | Playwright | Vite production build + preview server; Chromium; offline browser context; deliberately broken test extension fixture; mocked `speechSynthesis` voices; 16:9 and 4:3 viewports; download/upload handling for JSON backup and the parent About tab | Gate 3 |

**Test Cases to Cover**

#### CK-1: Does adding a valid game folder surface it in the hub catalogue without editing the shell, registry, or any other game?
- [integration] catalogue contains one entry per real game folder with no hardcoded game-ID literals in the registry
- [integration] a fixture game folder is discovered as a catalogue entry through the production glob adapter
- [unit] discovery adapter returns manifests deterministically for stable hub ordering

#### CK-2: Does each game mount into its own container with its own Phaser instance destroyed on exit, importing only the contract?
- [unit] static import audit finds no shell-internal or cross-game imports in either game entry
- [integration] mount creates a game-owned container; unmount removes it and destroys the Phaser instance
- [unit] GameHost exposes only namespaced storage, narration, progress, assetUrl and exit

#### CK-3: Are manifests Zod-validated with invalid extensions quarantined?
- [unit] a valid manifest passes the schema
- [unit] a missing required field fails with a field-level Zod issue
- [unit] an invalid manifest is quarantined with a dev log while valid manifests remain
- [e2e] an invalid test extension is absent from the clubhouse; valid stations render

#### CK-4: Does a mount or runtime failure show the napping screen without damaging the hub?
- [integration] a rejected mount promise produces napping state with an exit callback
- [e2e] tapping the broken-mount extension shows "this game is napping"; the home button returns to the hub
- [e2e] after the broken game fails, the other station still launches its game

#### CK-5: Does disabling a game hide its station and code while retaining data?
- [unit] disable filters the game from the catalogue immediately; enable restores it
- [integration] disable then enable leaves the game namespace byte-identical
- [unit] disabling game A leaves game B's catalogue entry and data untouched
- [e2e] parent disables Volcano Lab; its station disappears; the Teach Cog station remains playable
- [e2e] parent re-enables Volcano Lab; the two previously earned stars are shown

#### CK-6: Is persistence namespaced and isolated?
- [integration] game storage adapter writes only `game:<id>:*` keys
- [integration] settings and profile adapters write only `settings:*` and `profile:*` keys
- [unit] cross-namespace key access is rejected

#### CK-7: Does migration preserve stars, enabled games and word history?
- [integration] empty storage boot creates defaults at the current schema version
- [integration] migration from an older schema fixture preserves stars, enabled-game choices and word-bank exposures
- [e2e] earning a star then reloading shows the star for that game

#### CK-8: Does blocked storage degrade to memory with a warning?
- [integration] an IndexedDB open rejection selects the in-memory adapter and sets the parent warning flag
- [e2e] a blocked-storage context reaches the clubhouse; the parent area shows the storage warning

#### CK-9: Does the runtime make zero network requests?
- [unit] runtime source scan finds no fetch, XHR, WebSocket, sendBeacon or analytics references
- [e2e] after initial load, hub navigation and both games produce zero network requests

#### CK-10: Does content lint enforce bilingual completeness and ID integrity?
- [unit] every line has non-empty display and mother text
- [unit] every line, word and step reference resolves
- [unit] a duplicate line ID fails the lint
- [unit] a duplicate word ID fails the lint

#### CK-11: Is helper mode generated and the display sentence replayable?
- [unit] an omitted helper is generated from the mother text plus display forms of key words
- [unit] an explicit helper is preserved verbatim
- [unit] replay returns the full display-language sentence

#### CK-12: Does every screen follow the two-setting bilingual rule?
- [unit] a bilingual pair renders display text before mother text and applies the display typography class to the display line
- [unit] defaults are display=en and mother=vi, with exactly two language settings
- [e2e] changing both parent dropdowns re-renders kid screens and the parent area with the new pair
- [e2e] on kid and parent screens the display line's computed font size is larger than the mother line's, with the mother line directly beneath

#### CK-13: Is voice selection automatic with a one-line fallback warning?
- [unit] voice selection prefers an installed voice matching the requested language
- [unit] a missing mother-language voice keeps both texts and sets exactly one warning
- [e2e] with mocked missing Vietnamese voice both texts stay visible; the Language tab shows one warning line

#### CK-14: Does the guide escalate at the 6 s and 12 s boundaries?
- [unit] idle at 5 999 ms emits nothing; 6 000 ms emits the shorter repeat plus target pulse; 6 001 ms remains in repeat state
- [unit] idle at 11 999 ms remains in repeat; 12 000 ms emits the ghost hand; 12 001 ms remains in demo state
- [unit] a non-critical step auto-advances with a cheer after the demo
- [unit] a critical step waits after the demo
- [unit] unmount or navigation cancels all guide timers

#### CK-15: Does a word moment collect the card and record exposures?
- [unit] card tap triggers one pronunciation per language
- [unit] find-it offers 2–3 choices; a wrong choice leaves the card available with no fail state
- [unit] success adds the card to the Word Garden and records a found exposure
- [unit] heard, tapped and found events are recorded as distinct exposure types

#### CK-16: Do games declare 6–8 words, share IDs and yield ≥10 collectible words?
- [integration] each game declares 6–8 target IDs with no duplicates within the game
- [integration] completing all declared word moments across both games yields at least 10 Word Garden cards
- [unit] a word ID shared across games resolves to one entry with accumulated exposures
- [unit] manifest schema rejects 5 target words (BVA: B−1 at minimum 6)
- [unit] manifest schema accepts exactly 6 target words (BVA: B at minimum 6)
- [unit] manifest schema accepts exactly 8 target words (BVA: B at maximum 8)
- [unit] manifest schema rejects 9 target words (BVA: B+1 at maximum 8)
- [integration] 9 distinct collectible word IDs stay below the ≥10 Word Garden target (BVA: B−1 at 10)
- [integration] 10 distinct collectible word IDs meet the target (BVA: B at 10)
- [integration] 11 distinct collectible word IDs meet the target (BVA: B+1 at 10)

#### CK-17: Is the parent area gated by hold plus hashed PIN?
- [unit] a PIN must be exactly 4 digits; 3-digit and 5-digit inputs are rejected (BVA)
- [unit] the stored PIN is a one-way hash, never the plaintext PIN
- [e2e] a 2 999 ms gear press does nothing; a 3 000 ms press with a wrong PIN leaves the parent area closed (BVA)
- [e2e] a 3-second hold plus the correct PIN opens the parent area
- [e2e] direct URL or browser-back navigation cannot open the parent area without the gate

#### CK-18: Does the parent area provide all five tabs with specified controls?
- [e2e] the Games tab toggles each game and previews its target words
- [e2e] the Language tab shows exactly two dropdowns and one warning slot
- [e2e] the Audio tab changes music and effects volume; values persist after reload
- [e2e] the Progress tab shows per-game stars; reset one clears only that game; reset all clears all stars
- [integration] resetting stars preserves word-bank history
- [e2e] the About tab is present and opens the version/diagnostics/backup/privacy/FAQ surface

#### CK-19: Is every flow fail-free and replayable?
- [unit] content and step definitions contain no fail, lives, penalty or countdown-loss state
- [e2e] idling through a non-critical Volcano step auto-advances with a cheer; no fail overlay appears
- [e2e] replaying Volcano after completion resets stages while stars persist

#### CK-20: Do controls meet 96 px and layout constraints?
- [e2e] at 16:9 every visible interactive element has a bounding box at least 96×96 CSS px
- [e2e] at 4:3 every visible interactive element has a bounding box at least 96×96 CSS px
- [e2e] touch emulation completes a Volcano stone drag
- [e2e] mouse input completes a Volcano stone drag
- [unit] the Phaser scale config uses FIT with letterboxing; resize keeps the layout intact
- [unit] touch-target predicate rejects 95 px (BVA: B−1 at minimum 96)
- [unit] touch-target predicate accepts 96 px (BVA: B at minimum 96)
- [unit] touch-target predicate accepts 97 px (BVA: B+1 at minimum 96)

#### CK-21: Can a pre-reader complete both games without reading?
- [unit] every guide step has a narration line and a visual target; no step requires text input
- [e2e] each game's opening steps complete through visual targets with audio mocked; no text entry is needed
- [unit] no interactive step is gated on reading a UI string (content audit)

#### CK-22: Is Volcano Lab complete?
- [e2e] heat stage: three stone drags brighten the magma; the eruption control becomes available
- [e2e] eruption stage: pressing the pulsing control triggers eruption effects; the eruption star is awarded
- [e2e] cool-down stage: water drags darken lava into rock; a flower sprouts; the cool-down star is awarded
- [unit] stage definitions award exactly one star per stage and reference declared target words

#### CK-23: Is Teach Cog complete and independent?
- [e2e] teach stage: dragging toys into two bins records examples
- [e2e] guess stage: Cog produces the designed wrong guess deterministically
- [e2e] correction: one more example teaches Cog; the celebration plays; the game completes
- [e2e] Teach Cog remains playable when Volcano Lab is disabled

#### CK-24: Does the clubhouse present pups, stations and rewards?
- [e2e] the hub renders Pip, Cog, Sprout and one station per enabled game
- [e2e] enabled stations carry glow/bounce state; disabled stations are absent; remaining pups rearrange
- [e2e] tapping the sticker wall triggers a celebration
- [e2e] the fixed home button returns to the hub from each game

#### CK-25: Does the PWA work offline with parent-gated updates?
- [integration] the precache manifest includes the shell, hub and both launch-game chunks
- [integration] the web app manifest and icons satisfy installability prerequisites
- [e2e] after one online load with an active service worker, an offline reload reaches the hub and both games
- [e2e] an update available during play does not reload; parent confirmation is required to apply it

#### CK-26: Is all content original or CC0?
- [unit] a banned-term scan over content and UI strings finds no licensed franchise terms
- [unit] the asset provenance inventory lists every bundled asset with an original or CC0 license
- [unit] character names are Pip, Cog and Sprout with no franchise lookalike references

#### CK-32: Is game code lazy-loaded with a 3-second cold start?
- [integration] the production build emits separate lazy chunks per game entry with no eager game-scene import
- [e2e] the clubhouse initial load requests no game chunks; tapping a station requests its chunk
- [e2e] the production build cold-start measurement is under 3 000 ms in Playwright Chromium
- [unit] cold-start budget predicate accepts 2 999 ms (BVA: B−1 at 3 000 ms)
- [unit] cold-start budget predicate rejects 3 000 ms (BVA: B at 3 000 ms; the target is under 3 s)
- [unit] cold-start budget predicate rejects 3 001 ms (BVA: B+1 at 3 000 ms)

#### CK-33: Are play surfaces free of per-frame allocations?
- [unit] static scan finds no `add.sprite` or `add.image` calls inside update methods; scene objects are created once and reused

#### CK-34: Does narration lifecycle behave correctly?
- [unit] navigation cancels queued narration; the music ducking flag is set during speech and cleared after
- [unit] hub music starts looping by default and respects the parent music volume setting
- [e2e] the splash tap unlocks audio before the clubhouse
- [e2e] the replay bubble is visible during gameplay; tapping it replays the last display sentence

#### CK-35: Is shared logic and content centralized?
- [unit] content lint finds no duplicate line IDs or duplicated word entries across games
- [unit] one registry, one lexicon and one bilingual pair are used by both games (static usage audit)

#### CK-36: Are platform docs in `docs/features/` and each game's docs in `docs/game/<slug>/`, with no product docs in `.specs/`?
- [unit] documentation-structure audit finds the five platform artifacts under `docs/features/science-pups-platform/` (including `asset-provenance.md`) and no product design/business-rule/use-case/test-case document under `.specs/`

#### CK-43: Are dependency versions pinned?
- [unit] the project manifest and lockfile pin exact dependency versions
- [unit] a clean install resolves from the lockfile without floating ranges

#### CK-44: Do asset, speech and storage failures degrade gracefully?
- [e2e] a blocked asset request leaves the current guide texts visible; the shell remains navigable

#### CK-45: Does each launch game own `docs/game/<slug>/` with all four artifacts?
- [unit] documentation-structure audit finds `design.md`, `business-rules.md`, `use-cases.md`, and `test-cases.md` under both `docs/game/volcano/` and `docs/game/teach-cog/`
- [unit] the checker reports a missing-artifact violation for a synthetic game folder that lacks `business-rules.md`

#### CK-46: Do platform docs contain no game-specific gameplay sections?
- [unit] platform docs contain no game-specific gameplay headings (stage flow, scoring, target words, host/guide usage) and reference games only through the catalogue/links
- [unit] the checker flags a synthetic platform design that reintroduces a "Stage flow" section

#### CK-47: Is every business-rule, use-case, and test-case definition and ID defined exactly once?
- [unit] every BR, use-case feature, and TC ID is defined in exactly one document; platform `business-rules.md` defines BR-1..BR-24 with no gaps or duplicates; platform docs define no `BR-VOL-*`, `BR-COG-*`, `TC-GAM-*`, or `TC-MAN-03` IDs
- [unit] the checker reports a duplicate rule/use-case/test-case ID when a synthetic second document redefines the same ID

#### CK-48: Do cross-doc links resolve and does `CLAUDE.md` match the layout?
- [unit] every relative Markdown link in platform docs (including `asset-provenance.md`), game docs, and `README.md` resolves to an existing file
- [unit] `CLAUDE.md` describes both `docs/features/<slug>/` and `docs/game/<slug>/` with the no-duplication rule

#### CK-49: Are the moved IDs traceable?
- [unit] `TC-GAM-01` and `TC-MAN-03` are defined only in `docs/game/volcano/test-cases.md`, and `TC-GAM-02` only in `docs/game/teach-cog/test-cases.md`
- [unit] platform `test-cases.md` links to both game test-case inventories so the moved IDs are reachable

#### CK-50: Does production deploy as a static bundle on Cloudflare Workers Static Assets from the repository root?
- [unit] `wrangler.jsonc` declares an assets-only Worker with `assets.directory: "./dist"` and `not_found_handling: "single-page-application"`, and no `main`/server entry
- [unit] Vite config sets `base: '/'`, and a subpath base fails the deployment-config audit
- [unit] environment documentation records distinct production and preview origins and states that an origin change requires a JSON backup, reinstall, and import
- [integration] the production build served at the root origin loads the shell and registers a service worker with scope `/`; asset URLs and `start_url` resolve from `/`
- [integration] the build output contains no URL bound to a second deployment origin

#### CK-51: Does the GitHub Actions CI pipeline run the full gate on a clean runner?
- [unit] the committed CI workflow runs `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run build:e2e`, and `npm run test:e2e` on a clean runner
- [unit] the workflow marks these stages as required before merge to `main` and before deploy, and deploys only from the production branch
- [unit] no `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` value appears in the client bundle or any `VITE_*` value; deploy credentials are referenced only from secrets

#### CK-52: Are headers, caching, and the manifest served correctly with SPA fallback?
- [unit] `public/_headers` sets `Cache-Control: no-cache` for `/sw.js`, `/workbox-*`, `/index.html`, and `/`; `public, max-age=31536000, immutable` for `/assets/*`; `application/manifest+json` for `/manifest.webmanifest`; and `X-Content-Type-Options: nosniff`
- [integration] `npm run build` copies `_headers` into `dist/` and emits hashed filenames under `/assets/`
- [integration] unknown paths resolve to the SPA entry through the configured fallback; no subpath entry exists
- [e2e] the production preview serves the web manifest with the manifest MIME and registers the service worker at `/`

#### CK-53: Does every build carry a matching build stamp and a complete release/rollback procedure?
- [unit] the build stamp exposes app version from `package.json`, git SHA, build time in UTC ISO 8601, storage schema version, and environment
- [e2e] the parent About tab shows a build stamp whose version and schema version match the artifact
- [unit] the release checklist documents the full gate, build-stamp verification, deploy/version record, post-deploy smoke, release tag/notes, and previous-artifact retention
- [unit] the rollback documentation states host rollback is not client rollback, the schema is forward-only, a schema change requires a parent backup and rehearsal, and a newer-schema app never migrates or deletes data

#### CK-54: Are install and update paths documented and parent-controlled?
- [unit] install guidance documents Android Chrome install prompt/Add to Home screen and iPad Safari Share → Add to Home Screen
- [e2e] the parent area shows the running version and an update indicator when a newer build is waiting
- [e2e] an update available during play does not reload the game; confirming in the parent area applies it, and declining keeps the current version

#### CK-55: Does the provenance manifest and test gate every bundled asset?
- [unit] provenance test: every file under `public/assets/**` and `public/icons/**` appears exactly once in `files[]` and every listed file exists and is non-empty (set equality)
- [unit] provenance test rejects an unknown license value and a missing required field for each origin
- [unit] provenance test recomputes SHA-256 and fails on a mismatch; every `sourceFile` exists and is retained
- [unit] provenance test finds zero franchise terms in filenames, SVG content, manifest/UI strings, and game content
- [unit] provenance test finds no `fetch`/XHR/WebSocket/beacon/remote asset URL/font/stylesheet and no audio file under `public/`; every audio-recipe ID resolves to a source module
- [unit] provenance test rejects an AI origin; every concept reference has tool, terms URL, terms date, and reviewer, and no shipped file
- [unit] Kenney CC0 entries are allowed only for generic filler/placeholder with pack/source/license evidence; character files are exactly `pip`, `cog`, and `sprout`
- [unit] a missing or stale owner sign-off blocks the release check

#### CK-56: Does the parent area export/import a validated backup with durability warnings?
- [integration] export produces a versioned JSON document with app/schema version, export date, settings (languages, volumes), and progress (enabled games, stars, exposures), and no PIN hash
- [integration] import of a valid backup restores stars, word bank, enabled games, and settings and requires a new PIN
- [integration] import of an older export runs forward migrations; import of a newer-schema file is rejected without changing existing data
- [integration] export → clear → import restores the same profile and settings state with no cross-namespace writes
- [unit] the storage port accepts only serializable values and stable keys, and a future sync adapter can implement the same interface; no cloud or network code ships in v1
- [unit] denied `navigator.storage.persist()`, quota pressure, and a write failure each set a parent-visible warning while play continues
- [e2e] the parent exports a backup from About, clears site data, imports the file, sets a new PIN, and sees restored stars and words

#### CK-57: Does the About tab provide diagnostics, privacy, notices, FAQ, and recovery?
- [e2e] the About tab shows app version, git SHA, build time, schema version, storage kind/persistence, voice status, last error, and service-worker/update state
- [e2e] opening and using the About tab makes no network request
- [unit] the privacy statement names host request logs and the device/OS network-TTS caveat; no analytics or external error reporting is referenced
- [unit] third-party notices list dependency licenses and asset credits/CC0 sources; the parent FAQ covers install, update, backup/restore, storage warnings, voices, and offline behavior
- [unit] PIN recovery guidance warns of data loss and instructs export → clear site data → reinstall → import → set a new PIN

#### CK-58: Is the device/performance baseline documented and measured?
- [unit] the device/browser support matrix documents iPad Safari, Android Chrome, and desktop best effort, and marks private/incognito as unsupported
- [e2e] the CK-32 cold-start measurement and the play-surface frame-rate measurement satisfy the documented 3 000 ms and 60 fps budgets at the reference viewport
- [unit] localization checks cover `en` and `vi` through the two language settings, and accessibility checks record 96 px targets, display-before-mother text order, overlay `aria-live`, and keyboard/mouse alongside touch

CK-27 through CK-31 are verification gates satisfied by the Regular Checks and the Test Matrix above, not additional behavioural test cases. CK-36 and CK-45 through CK-49 are documentation-architecture checks implemented by one read-only documentation-structure audit (artifact presence, platform-doc purity, unique rule/use-case/test IDs, link resolution, and moved-ID traceability). CK-37 through CK-42 are anti-pattern signals traced to explicit test groups in the table below. CK-50 through CK-58 are deployment, release, operations, provenance, backup, diagnostics, and device-baseline checks implemented by configuration/static audits, build-output audits, and parent-area e2e; post-deploy host probes that cannot run in CI remain named manual gates in the Regular Checks.

**Anti-pattern traceability (CK-37..CK-42):**

| Checklist item | Covered by |
|----------------|------------|
| **CK-37** | CK-2 static import audit; CK-1 catalogue audit for hardcoded game IDs |
| **CK-38** | CK-6 cross-namespace rejection tests |
| **CK-39** | CK-17 parent-gate bypass e2e cases |
| **CK-40** | CK-9 runtime network scan; CK-55 remote-runtime scan |
| **CK-41** | CK-19 fail-free audit; CK-21 pre-reader audit |
| **CK-42** | CK-26 banned-term scan; CK-55 franchise-term scan |

**Definition of Done:**

- [X] Every `essential` checklist item answers YES
- [X] All Regular Checks pass
- [X] Every test case in **Test Cases to Cover** is implemented and passing
- [X] A valid new game folder appears in the catalogue without shell or registry edits, and a broken game shows the napping screen while the rest of the hub remains playable
- [X] Disabling and re-enabling a game leaves the other game fully playable and restores that game's stars and progress
- [X] Both launch games can be completed using narration and visual targets, with no fail states, fail-causing timers, or reading requirements
- [X] Every kid and parent screen shows the display language large with the mother language directly beneath; helper speech and display-language replay work
- [X] At least 10 distinct English words are collectible in the Word Garden across the two launch games
- [X] Parent settings require the 3-second hold plus PIN, and any failed attempt leaves the child in the clubhouse
- [X] Stars, enabled-game choices, and word-bank history survive reload and schema migration; blocked storage runs in memory with a parent-visible warning
- [X] The app is installable and launches and plays both enabled games offline after first load; updates wait for parent confirmation and never interrupt play
- [X] Zero runtime network requests are made, and no licensed franchise content or lookalike art is present
- [X] Platform docs remain authoritative for platform behaviour and contain no game-specific gameplay sections (catalogue entries and links only); each launch game owns `docs/game/<slug>/` with design, business rules, use cases, and test cases
- [X] Business-rule, use-case, and test-case definitions and IDs are unique across scopes, the moved IDs (`TC-GAM-01`, `TC-GAM-02`, `TC-MAN-03`) remain traceable, all cross-doc links resolve, and no product docs are duplicated into `.specs/`
- [X] Production runs from an HTTPS root origin on Cloudflare Workers Static Assets with committed `wrangler.jsonc`, SPA fallback, and `_headers`; preview and production origins stay separate and no subpath hosting is used
- [ ] GitHub Actions CI runs install, typecheck, lint, unit/integration/docs+asset audits, build, and e2e on a clean runner; all checks are required before merge and deploy, and no client secret exists
- [ ] The deployed artifact carries a build stamp (app version, git SHA, build time, schema version) visible in the parent area; the release checklist, post-deploy smoke, and rollback procedure are documented and executed
- [X] Android and iPad install instructions are documented; updates are parent-confirmed only, never mid-play, and the running version is visible in the parent area
- [X] Every bundled asset has a provenance entry with retained source, the provenance test passes, and the owner sign-off is current; only original in-house SVG, Web Audio synthesis, device TTS, and Kenney CC0 filler ship — no AI-generated, remote, or audio-file assets
- [X] The parent area exports/imports a validated versioned JSON backup (PIN excluded; new PIN after import; newer-schema rejected without overwrite), requests persistent storage, and warns on quota/eviction/write failure; storage stays behind the sync-ready port and no cloud sync ships
- [X] The About tab shows local diagnostics, the privacy statement (host logs and network-TTS caveat), third-party notices, the parent FAQ, and PIN recovery with a data-loss warning
- [X] The supported device matrix is documented; cold start and frame rate are measured within budget; localization and accessibility checks are recorded
- [X] No cloud DB/accounts/co-op or world map is present in v1

---

# Architecture

## References

- **Skill**: `.claude/skills/vite-phaser-minigame-platform/SKILL.md` — verified stack pins, glob discovery, Phaser lifecycle, PWA/update, deployment, headers, and asset-provenance patterns.
- **Codebase Analysis**: `.specs/analysis/analysis-science-pups-platform.md` — greenfield inventory; runtime contract gaps and integration map.
- **Lifecycle Gap Audit**: `.specs/analysis/lifecycle-gap-audit.md` — development/build/CI/deployment/release/operations/provenance gaps now resolved by design §14 and this architecture.
- **Platform documentation (platform-only authority)**: `docs/features/science-pups-platform/design.md` (including §14 Deployment & Release, lines 261–440), `business-rules.md` (BR-1..BR-24; BR-21..BR-24 at lines 39–42), `use-cases.md`, `test-cases.md` (TC-DEP-01..03, TC-REL-01..03, TC-OPS-01..03, TC-ASSET-01..02 at lines 52–78; TC-MAN-04 at line 50), and `asset-provenance.md` (§5.1 schema lines 46–146; §7 enforcement lines 209–226).
- **Extension documentation (game authority)**: `docs/game/volcano/{design,business-rules,use-cases,test-cases}.md` and `docs/game/teach-cog/{design,business-rules,use-cases,test-cases}.md`.
- **Delivery and first-run guide**: `README.md` — prerequisites, scripts, full gate, Cloudflare deploy, install/update, assets, privacy (lines 14–102).
- **Repository layout rule**: `CLAUDE.md` — `docs/features/<slug>/`, `docs/game/<slug>/`, no cross-scope duplication, no product documentation under `.specs/`.

**Path supersession**: the analysis-era `src/platform/content/types.ts` and `src/platform/storage/storageApi.ts` paths are superseded by `src/platform/contract/*` and `src/platform/storage/namespace.ts`; this architecture uses the latter.

## Solution Strategy

**Approach**: Keep the runtime as a Microkernel (plugin) + Hexagonal (ports and adapters) system with Clean Architecture dependency direction, and add a separate **static-artifact delivery plane**. The shell is a thin kernel; every mini-game is a folder extension discovered by Vite `import.meta.glob` (eager manifest, lazy module). Games receive a capability-limited `GameHost` (namespaced storage, narration, guide, progress, asset URL, exit, fail) and import only `src/platform/contract/*`. All business rules live in pure TypeScript modules (catalogue, guide escalation, word bank, migrations, backup format, game logic) unit-tested without React, Phaser, IndexedDB, or the network. React, Phaser, Zustand, `idb-keyval`, Web Speech, Web Audio, Web Crypto, and Workbox are adapters at the edge. Navigation remains a guarded screen state machine, not a router.

The delivery plane wraps that runtime without changing runtime contracts: GitHub Actions runs the full gate, produces an immutable `dist/` artifact with a build stamp, and deploys it to **Cloudflare Workers Static Assets** at a fixed HTTPS root origin. `wrangler.jsonc` declares an assets-only Worker with SPA fallback; `public/_headers` sets cache, MIME, and security headers. Releases are semver-tagged and parent-confirmed; rollback distinguishes host rollback from installed-client update. Data stays local with a versioned JSON backup/restore, persistent-storage requests, quota/eviction warnings, and a parent About tab for diagnostics, privacy, notices, FAQ, and PIN recovery. Every shipped asset is gated by `assets-src/provenance.json`, `src/platform/content/assetProvenance.test.ts`, and owner sign-off.

Documentation mirrors both boundaries: the platform doc set (`docs/features/science-pups-platform/`, platform-only, including §14 and `asset-provenance.md`) is the kernel and delivery specification; each `src/games/<id>/` extension owns a `docs/game/<id>/` set with the same four artifact types; `README.md` owns first-run/delivery instructions. The platform catalogue and test inventory link to the game folders, every rule/use-case/test ID is defined exactly once per scope, and a read-only `src/platform/documentationStructure.test.ts` audit inside `npm test` enforces artifact presence, platform-doc purity, ID uniqueness, link resolution, and moved-ID traceability (CK-36, CK-45..CK-49).

**Key Decisions** (each labeled `Key Decision #n`; distinct from `Gap #n` and `AD-n`):

1. **Key Decision #1 — Microkernel + hexagonal runtime** — satisfies BR-1 (folder addition, no shell edits), BR-2 (contract-only game imports), BR-4/BR-5 (non-destructive toggles, immediate hub rearrangement), and the skill's verified glob/Phaser patterns.
2. **Key Decision #2 — Game module export convention** — `src/games/<id>/manifest.ts` default-exports the manifest (eager); `src/games/<id>/index.ts` default-exports `GameModule = { mount, unmount }` (lazy). The registry composes `MiniGame = { manifest, module }`; manifests are never duplicated in game code.
3. **Key Decision #3 — Manifest icon and version semantics** — `GameManifest.icon` is the root-absolute path `/assets/games/<id>/icon.svg` (identical to `assetUrl('icon.svg')`), so the hub renders it before a game is mounted. `GameManifest.version` is the game's own data-schema version for its `game:<id>:*` values; it is independent of the platform `SCHEMA_VERSION` and the app semver.
4. **Key Decision #4 — Guide is a host port** — `GameHost.guide: GuideApi`; prompts carry viewport target rects/resolvers, an action, optional `dragTo`, and return a `GuideStep` handle (`outcome`, `complete()`, `cancel()`). This resolves the design blocker where games must call a guide the host did not expose.
5. **Key Decision #5 — One bilingual rendering rule, type-enforced** — `GameManifest.title`/`blurb` are `{ display, mother }`; one `BilingualText` React component renders display large with mother smaller directly beneath on every kid and parent surface. No text is drawn on the Phaser canvas.
6. **Key Decision #6 — Two storage backends behind one scoped API** — IndexedDB and in-memory implement the same `StorageBackend`; a boot probe selects the fallback and sets one parent-visible warning. Scoped APIs construct `settings:*`, `profile:*`, `game:<id>:*` and reject raw/cross-namespace keys.
7. **Key Decision #7 — First boot is explicit, not inferred** — `Profile.seeded` is a persisted boolean. Empty storage creates defaults with `seeded: false`; boot seeds all valid discovered game IDs exactly once and sets `seeded: true`; a stored profile — including one whose parent disabled every game — migrates with `seeded: true` and is never reseeded.
8. **Key Decision #8 — Original SVG art + Web Audio synthesis + device TTS** — no external asset downloads, no runtime network, original IP, small precache. Recorded voice packs remain a documented future replacement.
9. **Key Decision #9 — Two Playwright builds** — a clean production build (`dist/`, offline, zero-network, cold start) and an E2E-mode build (`vite build --mode e2e --outDir dist-e2e`, `.env.e2e` sets `VITE_E2E=1`; canvas test bridge, broken fixtures). Production discovery uses `[!_]*` globs so `_fixtures-*` never ship.
10. **Key Decision #10 — Hosting** — Cloudflare **Workers Static Assets**, not Pages. `wrangler.jsonc` declares an assets-only Worker (`assets.directory: "./dist"`, `not_found_handling: "single-page-application"`, no `main`/bindings). V1 production lives on the project's `*.workers.dev` origin with `base: '/'`. A custom domain is deferred: it requires a Cloudflare-managed nameserver move, and origin is a data boundary, so changing it requires a JSON backup, reinstall, and import.
11. **Key Decision #11 — CI** — GitHub Actions is the single gate: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test` (unit/integration plus documentation, asset-provenance, network, architecture, and build-output audits), `npm run build` with the build stamp, artifact upload, `npm run build:e2e`, and `npm run test:e2e`. All checks are required before merge to `main` and before deploy. Deploy runs only on the production branch, deploys only the uploaded CI artifact, and uses `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` from GitHub Actions secrets; `VITE_*` values are public and never contain secrets.
12. **Key Decision #12 — Release and rollback** — app semver plus a build stamp (app version, git SHA, UTC build time, storage schema version, environment); release checklist, post-deploy smoke, release tag/notes, and previous-artifact retention. Installed clients update only after parent confirmation. Host rollback is not client rollback; the storage schema is forward-only; a schema-changing release requires a parent backup and rehearsal; the app never migrates, overwrites, or deletes data written by a newer schema.
13. **Key Decision #13 — Local-only data with recoverability** — IndexedDB only; parent-area export/import of one versioned, validated JSON backup (PIN excluded, new PIN after import, older exports migrated forward, newer-schema files rejected without writes); `navigator.storage.persist()`/`estimate()` with quota/eviction/write-failure warnings. `StorageApi` remains sync-ready (serializable values, stable keys, event-record exposures); cloud DB/accounts/sync/co-op are v2.
14. **Key Decision #14 — Operations and provenance** — parent About tab with diagnostics, privacy statement (Cloudflare request logs and the network-TTS caveat, no analytics or external error reporting), third-party notices, parent FAQ, and PIN recovery as clear-site-data with a data-loss warning. `assets-src/provenance.json` plus `assetProvenance.test.ts` and owner sign-off gate every release; in-house SVG, Web Audio synthesis, device TTS, and verified Kenney CC0 packs for generic UI/icon/shape filler only; no AI-generated, remote, or audio-file assets.

**Trade-offs Accepted**:

- More modules and explicit seams than a monolith, in exchange for testability and hard game isolation.
- Two Playwright web servers/builds, in exchange for verifying the real production bundle while still driving canvas and broken extensions deterministically.
- Synthesized audio instead of recorded packs, in exchange for zero external assets and offline simplicity.
- No router, in exchange for guaranteed kid-safe navigation and no deep-link bypass of the parent gate.
- A delivery/operations surface (CI, hosting config, release runbook, backup UX) added to a family app, in exchange for reproducible releases and recoverability of the child's progress.
- `workers.dev` avoids an immediate nameserver move; a later custom domain is treated as a data migration, not a DNS tweak.
- Post-deploy host probes remain a named manual gate because they cannot run inside CI.
- Manual backup is easy to forget; mitigated by the About export, update reminders, and durability warnings, not by cloud sync.
- Provenance upkeep adds per-asset overhead, enforced by the test and release gate.
- The clubhouse is the v1 world: no world map, cloud sync, accounts, co-op, public/commercial distribution, or custom domain in v1; they are v2 concerns.

### Resolved Specification Gaps

These decisions are binding and must be reflected in the owning authoritative document before implementation — platform contracts in `docs/features/science-pups-platform/design.md`, game-specific detail in the owning `docs/game/<slug>/design.md` — (see Expected Changes).

| ID | Gap | Decision |
|---|-----|----------|
| Gap #1 | `GameHost` omits `guide` though games call it | Add `guide: GuideApi`, `fail(error)`, optional `test?: GameTestAdapter` |
| Gap #2 | Prompt target has no geometry | Viewport CSS-px `TargetRect` or resolver; `dragTo` for drag demos; `contract/geometry.ts` converts Phaser `Scale.FIT` coordinates |
| Gap #3 | "Shorter line" has no field | `GuideLine.repeat?: BilingualText`; derive from the first sentence/clause when omitted |
| Gap #4 (Description decision #4) | Teach Cog names 4 words vs BR-13's 6–8 | Teach Cog declares `robot`, `learn`, `shape`, `sort`, `color`, `toy` (6); Volcano declares `magma`, `hot`, `volcano`, `lava`, `boom`, `rock` (6); union = 12. The four-word list still present in `docs/game/teach-cog/design.md` is a draft and must be replaced in that owning game doc; no requirement may reintroduce it |
| Gap #5 | Manifest title/blurb monolingual vs BR-10 | `title` and `blurb` are `BilingualText` objects |
| Gap #6 | Word Garden has no screen | Hub overlay opened from a garden hotspot; sticker wall is a separate celebration overlay |
| Gap #7 | `awardStar(max)` semantics | Increment by 1, cap at max (3), replay-safe, persist immediately |
| Gap #8 | Reset scope ambiguous | Progress reset clears stars only; word-bank history is preserved |
| Gap #9 | Supported languages undefined | Exactly `en` and `vi`; roles swappable through the two dropdowns |
| Gap #10 | PWA update UI/location undefined | The About tab owns the update state and the parent-confirmed apply action; the Games tab may show a non-interactive banner. Never rendered while a game is mounted |
| Gap #11 | `MiniGame` lazy export convention | `index.ts` default-exports `{ mount, unmount }`; registry pairs the eager manifest |
| Gap #12 | New-game default enabled/disabled and first boot | Persist `Profile.seeded`. Empty storage defaults to `seeded: false, enabledGameIds: []`; boot seeds every valid discovered ID once and sets `seeded: true`. Later-added games are absent-from-list and therefore disabled, visible in the parent catalogue for opt-in. A stored profile with `enabledGameIds: []` and `seeded: true` (parent disabled every game) is never reseeded; a v0 stored profile migrates with `seeded: true` even when its enabled list is empty |
| Gap #13 | PIN reset mentioned but unspecified | No reset screen; parent-facing clear-site-data recovery documented with a data-loss warning; no kid-bypassable reset |
| Gap #14 | No router specified | Zustand screen machine with `splash`, `hub`, `game`, and `parent` screens; parent area requires in-memory unlock; reload returns to splash |

**Decision terminology**: the task Description's "decision #4" refers to **Resolved Specification Gap #4** (Teach Cog target words), not Key Decision #4. Use "Gap #n" for resolved specification gaps, "Key Decision #n" for the strategy decisions above, and "AD-n" for Architecture Decisions.

## Architecture Decomposition

**Architecture Pattern**: Microkernel (plugin) + Hexagonal (ports and adapters) for the runtime, with Clean Architecture dependency direction inside the platform. The **delivery plane** is a static-artifact release pipeline, not a runtime layer: source → CI gate → immutable `dist/` + build stamp → Cloudflare Workers Static Assets → post-deploy smoke. It has no server code and no runtime dependency on the app.

**Layer map**:

| Layer | Modules | Dependency Rule |
|-------|---------|-----------------|
| 1 Entities/Domain | `src/platform/contract/{types,geometry}.ts`, `content/lexicon/*`, `content/validateContent.ts`, `guide/{helperLine,shortLine,GuideEngine,WordBank}.ts`, `storage/{defaults,migrations}.ts`, `build/buildStamp.ts`, `hub/HubStationLayout.ts`, `games/volcano/logic.ts`, `games/teach-cog/classifier.ts` | Pure TS; no React, Phaser, Zustand, `idb-keyval`, IndexedDB, DOM, speech, Web Audio, or network imports |
| 2 Use Cases | `registry/{manifestSchema,discovery,registry}.ts`, `storage/{namespace,backup}.ts` | Imports Layer 1 + contract, plus pure schema libraries (Zod); no React, Phaser, Zustand, `idb-keyval`, DOM, or browser APIs |
| 3 Adapters | Shell/hub/parent React components (including `shell/parent/AboutTab.tsx`), Phaser scenes, `registry/glob.ts` (Vite glob), `storage/{backend,db}.ts` (memory + `idb-keyval` backends and boot probe), `storage/{settingsStore,profileStore}.ts` (Zustand-backed), `guide/{NarrationQueue,speech}.ts`, `audio/{AudioManager,sfx}.ts`, `content/BilingualText.tsx`, `pwa/usePwaUpdate.ts`, `diagnostics/localDiagnostics.ts`, backup file download/upload handlers, service-worker status | Imports Layers 1–2; may use React/Phaser/Zustand/`idb-keyval`/browser APIs |
| 4 Frameworks | React 19, Phaser 3.90, Vite 8/Workbox, IndexedDB, Web Speech, Web Audio, Web Crypto, DOM, Cloudflare static hosting and headers | Configured at the edge only |

`storage/backend.ts` (memory and `idb-keyval` implementations), `storage/db.ts` (boot probe), and the Zustand-backed `settingsStore`/`profileStore` are **edge adapters**, not use cases. The `StorageBackend` port is declared in `storage/namespace.ts` (Layer 2), so Layer 2 never imports an adapter. The same rule puts `registry/glob.ts` (Vite `import.meta.glob`) in Layer 3. Layer 2 keeps only pure orchestration and policy: catalogue composition, folder/ID validation, the storage port and scoped-key construction, and backup format/validation/restore planning.

**Documentation map** (single ownership definition; mirrors the extension boundary and the delivery guides):

| Scope | Location | Owns | Must not contain |
|-------|----------|------|------------------|
| Platform runtime + delivery | `docs/features/science-pups-platform/` | Platform design including §14, BR-1..BR-24, platform use cases, platform TC IDs (including TC-DEP/REL/OPS/ASSET), launch-game catalogue and links, asset provenance policy/schema | Stage flows, scoring, per-game word lists, game scenarios, game test definitions |
| Delivery guides | `README.md`, `THIRD-PARTY-NOTICES.md` | First-run, scripts, full gate, deploy, install/update, assets, privacy; dependency licenses and asset credits | Duplicated BR/UC/TC definitions or gameplay content |
| Volcano Lab extension | `docs/game/volcano/` | Stage flow, scoring, host Pip, six target words, BR-VOL-1..6, game use cases, TC-GAM-01, TC-MAN-03 | Platform rules or platform TC IDs, Teach Cog detail |
| Teach Cog extension | `docs/game/teach-cog/` | Phase flow, host Cog, six resolved target words, BR-COG-1..6, game use cases, TC-GAM-02 | Platform rules or platform TC IDs, Volcano detail |
| Layout + audit | `CLAUDE.md`, `src/platform/documentationStructure.test.ts` | Two-scope layout rule; mechanical verification of presence, purity, unique IDs, links, and moved IDs | Product documentation duplicated into `.specs/` |

**Components**:

| Component | File Path | Responsibility | Reuses From |
|-----------|-----------|----------------|-------------|
| Contract + geometry | `src/platform/contract/{types,geometry,index}.ts` | Single dependency-free game-facing contract; manifest icon/version semantics; Phaser-to-viewport rect math | New foundation; imported by every game and platform module |
| Manifest schema | `src/platform/registry/manifestSchema.ts` | Zod strict manifest validation; bilingual text; icon path convention; 6–8 unique resolvable word IDs; hex accent; id regex | Zod 4 `strictObject`; skill pattern |
| Discovery adapter | `src/platform/registry/discovery.ts` | Pure builder over glob records; folder-id equality; icon/id consistency; quarantine invalid; deterministic order; `_` fixture gate | New shared adapter; unit-testable with synthetic records |
| Vite glob binding | `src/platform/registry/glob.ts` | Only `import.meta.glob` calls: eager `games/[!_]*/manifest.ts`, lazy `games/[!_]*/index.ts`; E2E-only `_*` globs; Layer 3 adapter | Skill `import.meta.glob` pattern |
| Registry/loader | `src/platform/registry/registry.ts` | Compose catalogue; filter enabled; lazy `loadGame(id)`; module shape check | `discovery.ts`, contract |
| Storage port + scoped API | `src/platform/storage/namespace.ts` | `StorageBackend` port declaration; `settings:`/`profile:`/`game:<id>:` prefixing; reject cross keys; scoped factories | New port; skill fallback pattern |
| Storage adapters | `src/platform/storage/{backend,db,settingsStore,profileStore}.ts` | Memory + `idb-keyval` backends; boot probe/fallback selection; Zustand-backed settings/profile state; `seeded`-gated seeding; stars, enabled IDs, exposures; derived garden; shared-ID accumulation | `idb-keyval`; Zustand `useShallow`; scoped storage |
| Defaults + migrations | `src/platform/storage/{defaults,migrations}.ts` | Current schema defaults (`seeded: false`); ordered idempotent migrations; preserve stars/enabled/words; stored profiles migrate to `seeded: true`; write version last | New pure modules; fabricated v0 fixtures in tests |
| Backup/restore | `src/platform/storage/backup.ts` plus `AboutTab` file handlers | Versioned JSON format; validation; forward migration of older exports; newer-schema rejection; PIN exclusion; restore plan; no network | Defaults/migrations; scoped store contract |
| Bilingual renderer | `src/platform/content/BilingualText.tsx` | Display-large/mother-small pair in DOM order; size variants; test ids; used on every screen | New shared abstraction; CSS tokens |
| Languages + UI strings + lexicon | `src/platform/content/{languages,ui-strings}.ts`, `lexicon/{index,science,ai}.ts` | Exactly two languages/defaults; bilingual shell/parent strings including About/privacy/FAQ copy; stable word records; duplicate guard; ≥10 word images | Contract `BilingualText`/`WordEntry` |
| Content validator + dev check | `src/platform/content/{validateContent,devCheck}.ts` | Line completeness; line/word/target ID resolution; duplicate rejection; 6–8 target words; dev boot log | Pure; reused by content lint, dev boot, registry |
| Guide engine + short line | `src/platform/guide/{GuideEngine,shortLine}.ts` | Escalation state machine with injected clock/scheduler; prompt handle; 6 s/12 s; auto-advance/cheer; critical wait; timer cleanup | Contract; both games; hub naming |
| Helper-line builder | `src/platform/guide/helperLine.ts` | Mother sentence + display key-word segments; explicit helper preserved; display replay string | Lexicon; narration/overlay |
| Narration queue + speech adapter | `src/platform/guide/{NarrationQueue,speech}.ts` | Ordered per-language segments; voice selection; generation token; cancel; duck callbacks; one voice-warning event | New shared abstraction; skill speech patterns |
| Narration/guide providers + overlay/word card | `src/platform/guide/{NarrationProvider,GuideProvider,GuideOverlay,WordCard,ReplayBubble}.tsx`, `guide.css` | Wire engine to speech/audio; bubble/pulse/ghost hand; both pronunciations; 2–3 picture find-it; replay | `GuideEngine`, `NarrationQueue`, `BilingualText`, `WordBank`, `AudioManager` |
| Audio manager | `src/platform/audio/{AudioManager,sfx}.ts`, `AudioProvider.tsx` | Splash unlock; synthesized original music/SFX; volumes; duck while speaking | New shared abstraction; Web Audio; settings store |
| PWA update | `src/platform/pwa/{usePwaUpdate.ts,PwaUpdatePrompt.tsx}` | Prompt-mode registration; `needRefresh`; service-worker/update state; parent-only apply from About; never mid-play | `vite-plugin-pwa` `useRegisterSW`; skill config |
| Build stamp | `src/platform/build/buildStamp.ts` plus Vite `define` | Typed app version, git SHA, UTC build time, storage schema version, and environment; read-only About display; no network | `package.json` version; git; Vite define |
| Local diagnostics | `src/platform/diagnostics/localDiagnostics.ts` | Aggregate build stamp, storage kind/persistence, estimated usage/quota, voice status, bounded last-error buffer, service-worker/update state | Build stamp; stores; PWA hook |
| Shell kernel | `src/shell/{Shell,AppProviders}.tsx`, `src/shell/{store,navigation}.ts` | Bootstrap hydration; screen state machine; guarded transitions; provider composition | Stores, registry, guide/audio providers |
| Splash | `src/shell/SplashScreen.tsx` | First tap; unlock audio; voice warm-up; enter hub | `AudioManager`, narration |
| Hub | `src/hub/{HubScreen,HubOverlay,StickerWall,WordGarden}.tsx`, `src/hub/{HubStationLayout,ClubhouseScene}.ts`, `src/hub/hub.css` | One Phaser hub instance; room/pups/stations; DOM gear/bubble/garden/sticker; rearrangement; garden cards | `HubStationLayout`, `BilingualText`, `WordBank`, `WordCard`, guide/audio |
| Game hosting + failure containment | `src/shell/{GameScreen,GameErrorBoundary}.tsx`, `src/shell/useGameMount.ts` | Lazy load; compose `GameHost`; mount try/catch; window error listeners; napping screen + home; safe unmount | Contract, registry; shared harness for both games |
| Parent gate + PIN | `src/shell/{ParentGate,PinPad}.tsx`, `src/shell/{useHoldToActivate,pin}.ts` | 3 s pointer hold/progress ring; first-run set/confirm; PBKDF2 hash/verify; failure stays in hub | Web Crypto; skill gate pattern |
| Parent area tabs | `src/shell/{ParentArea,StorageWarning}.tsx`, `src/shell/parent/{Games,Language,Audio,Progress,About}Tab.tsx` | Games toggles + word preview; two dropdowns + one voice warning; volumes; stars/reset; About diagnostics including service-worker/update state, backup export/import with last-export date, privacy statement (Cloudflare request logs, network-TTS caveat, no analytics), third-party notices, parent FAQ (install/update, backup, storage, voices, offline), PIN recovery | Stores, registry, `BilingualText`, `WordCard`, backup, diagnostics, build stamp, PWA state |
| Volcano Lab | `src/games/volcano/{manifest,index,logic}.ts`, `content/{lines,steps,targets}.ts`, `scenes/{VolcanoScene,HeatStage,EruptionStage,CoolDownStage}.ts` | Manifest; own container + Phaser instance; pure stage state machine; three stage controllers reusing pre-created objects; 6 words; 3 stars | Contract/guide/word APIs; `logic.ts` pure; `assetUrl` |
| Teach Cog | `src/games/teach-cog/{manifest,index,classifier}.ts`, `content/{lines,steps,targets}.ts`, `scenes/{TeachScene,TeachPhase,GuessPhase,CorrectPhase}.ts` | Manifest; drag-only teach/guess/correct; deterministic sometimes-wrong classifier; 6 words | Contract/guide/word APIs; pure `classifier.ts`; `BilingualText` overlay |
| Test bridge + fixtures | `src/platform/testing/bridge.ts`, `src/games/_{fixtures-broken,fixtures-invalid}/*`, `src/platform/registry/__fixtures__/*` | E2E-only state/target/step hooks; broken-mount and invalid-manifest fixtures; pure discovery/manifest fixtures | Stores, registry, guide, `host.test` |
| Tests | `src/platform/**/*.test.ts(x)`, `src/platform/contentLint.integration.test.ts`, `src/shell/**/*.test.ts(x)`, `src/hub/HubStationLayout.test.ts`, `src/games/**/{logic,classifier}.test.ts`, `e2e/*.spec.ts` | TC and CK coverage across unit, integration, e2e, including contract, static-audit, lifecycle, and About tests | All modules; `e2e/fixtures.ts`; `src/test/setup.ts` |
| Documentation sets + structure audit | `docs/features/science-pups-platform/{design,business-rules,use-cases,test-cases,asset-provenance}.md`, `docs/game/{volcano,teach-cog}/{design,business-rules,use-cases,test-cases}.md`, `README.md`, `CLAUDE.md`, `THIRD-PARTY-NOTICES.md`, `src/platform/documentationStructure.test.ts` | Platform docs own platform behaviour, BR-1..BR-24 and platform TC IDs and link to game folders; each game doc set owns its gameplay detail; README owns delivery; notices own licenses/credits; the audit enforces presence, purity, unique IDs, links, moved IDs, and `.specs/` purity | New documentation architecture; read-only static-audit pattern (`architectureBoundary.test.ts`) and Node `fs` |
| Delivery pipeline | `.github/workflows/ci.yml`, `package.json` scripts | Clean-runner install, typecheck, lint, unit/integration + docs/provenance/network/architecture/build-output audits, build with stamp, artifact upload, E2E; required checks; production-branch deploy; secrets-only credentials | npm scripts; build stamp; skill CI patterns |
| Deploy configuration | `wrangler.jsonc`, `public/_headers`, `vite.config.ts` (`base: '/'`) | Assets-only Worker; `dist/` directory; SPA fallback; no subpath; no-cache SW/entry; immutable hashed assets; manifest MIME; nosniff; CSP baseline | Cloudflare Workers Static Assets; design §14.2–§14.4 |
| Asset provenance | `assets-src/provenance.json`, `assets-src/franchise-terms.txt`, `src/platform/content/assetProvenance.test.ts`, `docs/features/science-pups-platform/asset-provenance.md` | Manifest of every shipped asset; set equality; license allowlist; SHA-256; source retention; franchise-term scan; remote-runtime/audio/AI exclusion; Kenney CC0 filler rule; lexicon image resolution; owner sign-off | In-house SVG; Web Audio recipes; `fs`/`crypto`; design §14.11 |
| Build/config/assets | `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `index.html`, `src/test/setup.ts`, `public/{icons,assets}`, `README.md`, `THIRD-PARTY-NOTICES.md` | Pinned deps/scripts; strict TS; PWA precache; jsdom + fake-indexeddb setup; two Playwright builds; original assets; first-run/delivery guide; notices | Skill verified pins; original IP; design §14 |

**Interactions** (runtime + operations):

```
Splash ──► Shell store ──► HubScreen ──► station tap ──► registry.loadGame(id)
                                                               │ lazy import
                                                               ▼
                                                     GameScreen + GameHost
                                                      │       │        │
                                                      │       │        └──► profile:* (stars/exposures)
                                                      │       └───────────► guide/narration/audio
                                                      └───────────────────► game:<id>:* (storage)
                                                               │
                                                               ▼
                                              GameErrorBoundary / napping screen

ParentGate ──► ParentArea ──► AboutTab ──► backup.ts ──► settingsStore/profileStore
                                   │              │
                                   │              └──► versioned JSON download/upload
                                   └──► localDiagnostics + buildStamp + PWA update state + notices/FAQ
```

**Delivery interactions**:

```
commit ──► GitHub Actions gate ──► dist/ + build stamp artifact ──► wrangler deploy
              │                                                          │
              ├── npm test: docs/provenance/network/architecture/build audits
              ├── npm run build:e2e + npm run test:e2e                   ▼
              └── required checks before merge/deploy        Cloudflare Workers Static Assets
                                                                    root origin + _headers + SPA fallback
                                                                              │
                                                                              ▼
                                                                  post-deploy smoke (manual gate)

assets-src/provenance.json ◄──set equality── public/assets/** + public/icons/**
              │                                      │
              └── assetProvenance.test.ts ──► npm test ──► CI/release gate ──► owner sign-off
```

**Documentation interactions** (authoring and verification, not runtime):

```
platform design §10 catalogue ──link──► docs/game/volcano/design.md
platform test inventory       ──link──► docs/game/{volcano,teach-cog}/test-cases.md
docs/game/<slug>/             ──link──► platform docs for platform rules
README.md                     ──link──► platform design §14 + asset-provenance.md
CLAUDE.md layout rule         ──audited by──► documentationStructure.test.ts
```

## Expected Changes

```
paw-patrol-game/
├── package.json / package-lock.json        # NEW: pinned deps + scripts; generated lockfile (CK-43)
├── tsconfig.json / vite.config.ts          # NEW: strict TS; React + PWA prompt precache; base '/'; build-stamp define
├── vitest.config.ts / playwright.config.ts # NEW: jsdom + fake-indexeddb + setup file; two e2e builds/servers/lanes
├── index.html                              # NEW: root shell, viewport/theme meta
├── wrangler.jsonc                          # NEW: assets-only Worker, dist, SPA fallback, no main/server (CK-50)
├── .github/workflows/ci.yml                # NEW: install/typecheck/lint/test/build/build:e2e/e2e; required checks; deploy (CK-51)
├── README.md                               # UPDATE: first-run, scripts, full gate, Cloudflare deploy, install/update, assets, privacy (design §14)
├── THIRD-PARTY-NOTICES.md                  # NEW: dependency licenses + asset credits/CC0 sources; rendered in About
├── .gitignore                              # UPDATE: node_modules, dist*, coverage, test-results, playwright-report, dist-audit
├── .env.e2e                                # NEW: VITE_E2E=1 for build:e2e (step 01)
├── CLAUDE.md                               # VERIFY: docs/features/<slug>/ + docs/game/<slug>/ layout, no-duplication rule, commands/deploy pointer
├── assets-src/
│   ├── provenance.json                     # NEW: machine provenance manifest (asset-provenance.md §5.1)
│   ├── franchise-terms.txt                 # NEW: banned-term source for the provenance/content scans
│   └── receipts/                           # NEW as needed: license snapshots/commission receipts; never deployed
├── public/
│   ├── _headers                            # NEW: no-cache SW/workbox/index; immutable hashed assets; manifest MIME; nosniff; CSP (CK-52)
│   ├── icons/                              # NEW: SVG master + 192/512/maskable/apple PNGs
│   ├── assets/hub/                         # NEW: public/assets/hub/ — clubhouse, Pip/Cog/Sprout, stations, gear/home/bubble/ghost/garden, stickers
│   ├── assets/words/                       # NEW: public/assets/words/ — 12 word-card SVGs matching lexicon IDs
│   └── assets/games/{volcano,teach-cog}/   # NEW: public/assets/games/<id>/ — per-game icons and scene art
├── src/main.tsx                            # NEW: React root (step 01)
├── src/vite-env.d.ts                       # NEW: Vite/PWA virtual-module types (step 01)
├── src/styles/global.css                   # NEW: tokens, 96 px targets, landscape letterbox (step 01)
├── src/test/setup.ts                       # NEW: jest-dom, fake-indexeddb, WebCrypto, speech/audio stubs (step 01)
├── src/platform/
│   ├── contract/{types,geometry,index}.ts  # NEW: game-facing contract; icon/version semantics; FIT geometry
│   ├── contract/{contract,geometry}.test.ts  # NEW: contract shape and geometry/BVA tests
│   ├── build/buildStamp.ts                 # NEW: typed build stamp model/format
│   ├── build/buildStamp.test.ts            # NEW: stamp fields, semver, UTC time, schema version
│   ├── content/{languages,ui-strings,validateContent,devCheck}.ts + BilingualText.tsx + lexicon/
│   ├── content/assetProvenance.test.ts     # NEW: provenance gate (schema, set equality, hash, license, franchise, audio, AI, lexicon images)
│   ├── content/{contentLint.test.ts,BilingualText.test.tsx}  # NEW: content lint and bilingual rendering unit tests
│   ├── registry/{manifestSchema,discovery,glob,registry}.ts
│   ├── registry/{discovery,registry}.test.ts  # NEW: discovery/quarantine and registry/filter unit tests
│   ├── registry/__fixtures__/              # NEW: synthetic manifest/glob records and pure discovery fixtures
│   ├── storage/{backend,namespace,db,defaults,migrations,backup,settingsStore,profileStore}.ts
│   ├── storage/{namespace,persistence,fallback,migrations,backup,durability}.test.ts
│   ├── diagnostics/localDiagnostics.ts     # NEW: build/storage/voice/last-error/SW status aggregation
│   ├── guide/{GuideEngine,shortLine,helperLine,WordBank,NarrationQueue,speech}.ts
│   ├── guide/{helperLine,GuideEngine,WordBank,NarrationQueue}.test.ts  # NEW: helper/escalation/word-bank/narration unit tests
│   ├── guide/{GuideProvider,GuideOverlay,WordCard,ReplayBubble,NarrationProvider}.tsx + guide.css
│   ├── audio/{AudioManager,sfx}.ts + AudioProvider.tsx
│   ├── audio/AudioManager.test.ts          # NEW: unlock/duck/volume tests
│   ├── pwa/{usePwaUpdate.ts,PwaUpdatePrompt.tsx}
│   ├── testing/bridge.ts
│   ├── documentationStructure.test.ts
│   ├── architectureBoundary.test.ts
│   ├── networkAudit.test.ts
│   ├── playSurfaceAudit.test.ts
│   ├── centralization.test.ts
│   ├── pinnedDependencies.test.ts
│   ├── buildOutput.test.ts
│   ├── deploymentConfig.test.ts            # NEW: wrangler/_headers/base-path/SPA-fallback audit (CK-50, CK-52)
│   ├── ciWorkflow.test.ts                  # NEW: CI stage/required-check/secret audit (CK-51)
│   └── contentLint.integration.test.ts     # NEW: real-game content union/refs/duplicates
├── src/shell/
│   ├── {Shell,SplashScreen,GameScreen,GameErrorBoundary,ParentGate,PinPad,ParentArea,StorageWarning,AppProviders}.tsx
│   ├── {store,navigation,pin,useHoldToActivate,useGameMount}.ts
│   ├── {pin,useHoldToActivate}.test.ts     # NEW: PIN hashing and hold-timing BVA tests
│   ├── parent/{GamesTab,LanguageTab,AudioTab,ProgressTab,AboutTab}.tsx
│   └── parent/{GamesTab,LanguageTab,AudioTab,ProgressTab,AboutTab}.test.tsx
├── src/hub/
│   ├── {HubScreen,HubOverlay,StickerWall,WordGarden}.tsx
│   ├── {HubStationLayout,ClubhouseScene}.ts + hub.css
│   └── HubStationLayout.test.ts
├── src/games/volcano/{manifest,index,logic}.ts + content/{lines,steps,targets}.ts + scenes/{VolcanoScene,HeatStage,EruptionStage,CoolDownStage}.ts + logic.test.ts
├── src/games/teach-cog/{manifest,index,classifier}.ts + content/{lines,steps,targets}.ts + scenes/{TeachScene,TeachPhase,GuessPhase,CorrectPhase}.ts + classifier.test.ts
├── src/games/_{fixtures-broken,fixtures-invalid}/   # TEST-ONLY; excluded by `[!_]*` production glob
├── e2e/
│   ├── fixtures.ts                         # NEW: shared PIN, seeded-storage, speech-stub, viewport, and failure helpers
│   ├── {parentGate,extensions,persistence,volcano,teachCog,offline,pwaUpdate,language,usability,failure,hub,network,performance}.spec.ts
│   └── {backupRestore,aboutDiagnostics,deployment}.spec.ts   # TC-OPS-01/03, TC-DEP-02/SW scope, build-stamp display
├── docs/features/science-pups-platform/
│   ├── design.md                # UPDATE/VERIFY: §14 lifecycle contracts; §4.3 host/guide, §6.1 repeat, §9 seeded/backup, §14.3 build stamp, §14.6 release, §14.7 rollback
│   ├── business-rules.md        # VERIFY: BR-1..BR-24 platform-only; no BR-VOL-*/BR-COG-* definitions
│   ├── use-cases.md             # VERIFY: install/update, backup/restore, deploy/rollback scenarios already exist (lines 140/159/178/197); launch-game section is links only
│   ├── test-cases.md            # UPDATE: TC-MAN-04 PIN recovery = clear site data with data-loss warning (no reset screen); TC-DEP/REL/OPS/ASSET and game-inventory links
│   └── asset-provenance.md      # UPDATE/VERIFY: policy, JSON schema, license allowlist, enforcement test, owner sign-off
├── docs/game/volcano/
│   ├── design.md                # UPDATE: confirm heat→eruption→cool-down, six words, one star per stage (BR-20), links resolve
│   ├── business-rules.md        # VERIFY: BR-VOL-1..6 owned here; no platform-rule duplication
│   ├── use-cases.md             # VERIFY: game scenarios owned here
│   └── test-cases.md            # VERIFY: TC-GAM-01 and TC-MAN-03 defined exactly once; link to the platform inventory
├── docs/game/teach-cog/
│   ├── design.md                # UPDATE: replace the four-word draft with robot, learn, shape, sort, color, toy (decision #4 = Resolved Gap #4)
│   ├── business-rules.md        # VERIFY: BR-COG-1..6 owned here
│   ├── use-cases.md             # VERIFY: game scenarios owned here
│   └── test-cases.md            # VERIFY: TC-GAM-02 defined exactly once; link to the platform inventory
```

`.specs/` remains task-management only: no product design, business-rule, use-case, or test-case document is added or moved there.

## Building Block View

```
┌──────────────────────────────────────────────────────────────┐
│ Shell kernel: screen machine, GameScreen, ParentGate/Area    │
│ Zustand: screen, settings, profile (Layer 3 adapters)        │
├──────────────┬──────────────┬──────────────┬─────────────────┤
│   Registry   │    Guide     │  Narration    │     Audio       │
│ manifests    │ escalation   │ queue/voices  │ unlock/duck     │
│ quarantine   │ word moments │ replay        │ music/sfx       │
│ lazy loaders │ helper lines │ warnings      │ volumes         │
├──────────────┴──────────────┴──────────────┴─────────────────┤
│      Contract (types + geometry) — games import ONLY this    │
├──────────────────────────────────────────────────────────────┤
│   Volcano Lab extension  │  Teach Cog extension             │
│   own container + Phaser │  own container + Phaser          │
├──────────────────────────┴───────────────────────────────────┤
│ Storage adapters: idb-keyval db + Zustand stores             │
│ settings:* / profile:* (incl. seeded) / game:<id>:*          │
├──────────────────────────────────────────────────────────────┤
│ Backup/restore · local diagnostics · build stamp · About     │
└──────────────────────────────────────────────────────────────┘
```

**Delivery plane** (no runtime coupling; configuration + gate):

```
┌──────────────────────────────────────────────────────────────┐
│ GitHub Actions (.github/workflows/ci.yml)                    │
│ npm ci → typecheck → lint → npm test (docs/provenance/       │
│ network/architecture/build audits) → build+stamp → artifact  │
│ → build:e2e → test:e2e → deploy on main (secrets only)       │
└──────────────────────────────┬───────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────┐
│ Cloudflare Workers Static Assets                             │
│ wrangler.jsonc: dist/ + SPA fallback, no main/bindings       │
│ public/_headers: no-cache SW/entry · immutable hashed assets │
│ manifest MIME · nosniff · CSP baseline · root origin only    │
└──────────────────────────────┬───────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────┐
│ Post-deploy smoke (manual): load · SW scope / · offline ·    │
│ install · PIN · both games · parent-confirmed update         │
└──────────────────────────────────────────────────────────────┘
```

**Data durability and provenance loops**:

```
Parent > About ──export──► versioned JSON (settings + profile, no PIN)
JSON ──import──► backup.ts validate ──► older? forward migrate
                              │
                              ├─ newer schema ──► reject, no writes
                              └─ valid ──► settingsStore/profileStore, new PIN required

public/assets/** + public/icons/** ◄──set equality── assets-src/provenance.json
              │                                             │
              └── assetProvenance.test.ts ── license/hash/source/ ──► npm test + CI
                                                franchise/audio/AI/lexicon
```

**Documentation architecture** (same boundary, no runtime dependency):

```
┌──────────────────────────────────────────────────────────────┐
│ Platform docs: docs/features/science-pups-platform/          │
│ design (incl. §14) · BR-1..BR-24 · platform UCs · platform   │
│ TC IDs (DEP/REL/OPS/ASSET) · catalogue (links only) ·        │
│ asset-provenance.md                                          │
│            │ links                        │ links            │
│            ▼                              ▼                  │
│ docs/game/volcano/                docs/game/teach-cog/       │
│ design · BR-VOL-1..6 · UCs ·     design · BR-COG-1..6 · UCs ·│
│ TC-GAM-01, TC-MAN-03              TC-GAM-02                  │
└──────────────────────────────────────────────────────────────┘
             ▲ enforced by
┌──────────────────────────────────────────────────────────────┐
│ src/platform/documentationStructure.test.ts (read-only)      │
│ four artifacts + provenance doc · platform purity · unique   │
│ IDs · links · moved-ID traceability · no product docs in     │
│ .specs/                                                      │
└──────────────────────────────────────────────────────────────┘
```

## Runtime Scenarios

**Scenario: First boot seeds once; an all-disabled profile is never reseeded**

```
empty storage ─► defaults { seeded:false, enabledGameIds:[] }
                        │ boot
                        ▼
              migrate → profile.seeded === false
                        │
                        └─► seed all valid discovered IDs → seeded:true

stored profile { enabledGameIds:[], seeded:true } ─► no reseed (parent disabled every game)
v0 stored profile (no seeded field) ─► migrate with seeded:true, even if enabled list is empty
```

**Scenario: Kid plays Volcano Lab**

```
Splash tap ─► unlock audio ─► Hub ─► tap station ─► Lumi names game
                                                        │
                                                        ▼
                         lazy load volcano chunk ─► mount ─► heat stage
                                                        │
                    3 stone drags ─► eruption button ─► cool-down water
                                                        │
                              star per stage ─► Word Garden cards ─► home
```

**Scenario: Parent disables Volcano Lab**

```
Gear hold 3 s ─► PIN verify ─► ParentArea/Games ─► toggle Volcano off
                                                         │
        profile.enabledGameIds persists (no game:* delete)
                                                         ▼
    Hub rerenders: Volcano station removed, pups rearrange, Teach Cog playable
    Parent re-enables ─► stars restored from profile.stars.volcano
```

**Guide escalation state machine**:

```
INTRODUCE ──6 000 ms──► REPEAT+PULSE ──12 000 ms──► DEMO (ghost hand)
     │                        │                         │
     │ complete/acted         │ complete/acted          ├─ non-critical ─► AUTO+CHEER
     └────────────► RESOLVED ◄┴─────────────────────────┴─ critical ─► WAIT (no timeout)
```

**Failure and offline**:

```
mount throw / host.fail / window error ─► napping screen + home ─► hub intact
invalid manifest ─► quarantine + dev log ─► catalogue excludes it
blocked IndexedDB ─► memory backend + parent warning ─► play continues
missing voice ─► both texts visible + one Language-tab warning
first online load ─► SW precache ─► offline reload ─► hub + both games
```

**Scenario: Release and deploy**

```
merge to main ─► CI: npm ci → typecheck → lint → npm test
                (docs/provenance/network/architecture/build-output audits)
             ─► npm run build (build stamp) ─► dist/ artifact
             ─► npm run build:e2e → npm run test:e2e
             ─► deploy CI artifact with wrangler deploy (secrets only)
             ─► Cloudflare Workers Static Assets (root origin, _headers, SPA fallback)
             ─► post-deploy smoke ─► tag/release notes; keep previous artifact
```

**Scenario: Parent applies an update**

```
SW detects a new sw.js ─► needRefresh (parent area only)
        │
        ├─ kid is playing ─► no UI over the game; update waits
        └─ parent opens About ─► sees running version + update state
                              ─► confirms
                              ─► updateServiceWorker(true) ─► reload
                              ─► About shows the new build stamp
```

**Scenario: Rollback and newer-schema data**

```
bad release ─► identify last known-good version
        │
        ├─ no schema change ─► host rollback ─► smoke
        │                     └─ installed clients update only on parent confirmation
        └─ schema change ─► do not roll back in place
                          ─► forward-fix or restore from JSON backup

stored schema > running code ─► parent-visible warning
                             ─► no migrate, overwrite, or delete
                             ─► update to newer build or import backup
```

**Scenario: Backup and restore**

```
About ─► export { format, formatVersion, appVersion, schemaVersion,
                  exportedAt, settings (no PIN), profile (incl. seeded) }
      ─► parent clears site data / changes origin ─► import
      ─► validate ─► older? forward-migrate ─► write settings/profile
      ─► set a new PIN ─► restored stars, words, enabled games, languages, volumes
      ─► newer-schema file? reject without changing existing data
```

**Scenario: Provenance failure blocks release**

```
asset added/changed ─► provenance test:
  set equality · required fields · license allowlist · SHA-256 ·
  retained source · franchise terms · no remote runtime URL ·
  no audio file · no AI shipped asset · lexicon image resolution
        │
        ├─ pass ─► owner sign-off current ─► release allowed
        └─ fail ─► CI red ─► release blocked until manifest/source/sign-off fixed
```

## Architecture Decisions

| ID | Decision | Rationale | Consequences |
|----|----------|-----------|--------------|
| AD-1 | Eager manifest + lazy module via `import.meta.glob`; folder id == manifest id | BR-1, platform design §4.4 | Build-time extensions only (v1 scope); no shell edits; fixture folders gated by `[!_]*` |
| AD-2 | Games import only `src/platform/contract/*` | BR-2, CK-2 | Architecture test scans raw game sources for forbidden imports; shared UI arrives via host APIs |
| AD-3 | `GameHost` = root, storage, narration, guide, progress, assetUrl, fail, exit, optional test adapter | Resolved Gap #1 | Platform `design.md` updated; stable capability surface for future games |
| AD-4 | Prompt target = viewport `TargetRect`/resolver; `dragTo`; geometry helper | Resolved Gap #2 | Games own coordinate conversion; overlay never imports Phaser; Playwright reuses rects |
| AD-5 | Bilingual manifest + one `BilingualText` renderer; no canvas text | BR-10/BR-14 | Parent Games tab and all screens obey the rule; platform design/content updated |
| AD-6 | Scoped storage API over IDB/memory; reject cross-namespace keys | BR-16/BR-17 | Games cannot escape `game:<id>:*`; one parent warning on fallback; `db.ts` and Zustand stores are Layer 3 adapters |
| AD-7 | `SCHEMA_VERSION` + ordered idempotent migrations; write version last; `Profile.seeded` first-boot marker | BR-19, CK-7 | A stored profile migrates with `seeded: true` even when its enabled list is empty; only absent storage yields `seeded: false`; future upgrades preserve stars/enabled/words; v0 fixtures |
| AD-8 | Pure guide engine with injected clock; `GuideStep` handle | BR-8/CK-14 | Fake-timer boundaries; games report success; navigation cancels timers |
| AD-9 | Lexicon IDs + `heard`/`tapped`/`found` exposures; garden derived from `found` | BR-13/CK-16 | Shared IDs accumulate; duplicates rejected; Word Garden is a projection |
| AD-10 | 3 s hold + custom 4-digit pad + PBKDF2-SHA256 (random salt, 210k iterations, base64) | BR-15 | `crypto.subtle` required; insecure context refuses parent access; no reset screen; clear-site-data recovery |
| AD-11 | PWA `registerType:'prompt'`, 6 MiB precache limit, parent-only update apply | BR-18/CK-25 | Offline after first load; no update UI over a game |
| AD-12 | Original SVG art + Web Audio-synthesized music/SFX + device TTS; no AI/audio-file/remote assets | BR-9/CK-26 | No external assets/network; small precache; recorded packs future |
| AD-13 | Vitest unit/integration + Playwright against the production build and the E2E-mode build (`dist-e2e`, `.env.e2e` sets `VITE_E2E=1`) | CK-27..CK-31 | Canvas driven deterministically; production bundle stays clean |
| AD-14 | Zustand screen machine; parent area only with in-memory unlock; no router | BR-15/CK-39 | Direct URL/back cannot open parent area; reload returns to splash |
| AD-15 | Two-scope documentation: platform docs own platform behaviour, BR-1..BR-24 and platform TC IDs; each extension owns `docs/game/<slug>/`; README owns delivery | CK-36, CK-45..CK-49; `CLAUDE.md` layout | Platform docs stay reusable as games are added; game docs travel with `src/games/<slug>/`; IDs are defined exactly once |
| AD-16 | Documentation checks are one read-only Vitest + Node `fs` audit under `npm test`; no new package script and no production checker module | CK-45..CK-49; no new gate | Docs changes are verified by the existing unit gate; synthetic doc maps prove every violation path; no runtime code is added |
| AD-17 | Host on Cloudflare Workers Static Assets, not Pages; assets-only Worker; v1 origin is the project `*.workers.dev` domain; custom domain deferred | BR-21, CK-50, design §14.2 | `wrangler.jsonc` + `_headers`; root origin only; origin change is a data migration requiring backup, reinstall, and import |
| AD-18 | GitHub Actions is the single gate; deploy only the CI-built immutable artifact from `main`; required checks; deploy token only in secrets | BR-21/CK-51, design §14.3 | No artifact reaches production without the gate; no `VITE_*` secret; caching for npm/Playwright; deploy only from the production branch |
| AD-19 | Semver app version + build stamp; release checklist, post-deploy smoke, release tag/notes; parent-confirmed updates; host rollback is not client rollback; schema forward-only; pre-migration backup and rollback rehearsal; newer-schema warning never mutates | BR-22, CK-53/CK-54, design §14.6–§14.7 | Immutable stamped releases; installed clients update only on confirmation; failed migration recovery by forward-fix or backup; rehearsal result recorded with the release |
| AD-20 | Local-only versioned JSON backup/restore; `navigator.storage.persist()`/`estimate()` warnings; About diagnostics/privacy/notices/FAQ/PIN recovery; `StorageApi` stays sync-ready | BR-24, CK-56/CK-57 | PIN excluded and re-created after import; newer-schema rejected; no cloud/accounts/analytics; future sync adapter can implement the same port |
| AD-21 | Provenance manifest is a release gate: `assets-src/provenance.json` + `assetProvenance.test.ts` + owner sign-off | BR-23, CK-55, design §14.11 | Set equality, license allowlist, SHA-256, retained source, franchise/audio/AI/remote scans, lexicon images, Kenney-filler-only; one provenance test, no duplicate checker |

## Contracts

**Extension contract** (authoritative addition; the platform `design.md` §4.3 must be updated to match, while game-specific detail lives in the owning `docs/game/<slug>/design.md`):

```ts
type BilingualText = { display: string; mother: string };
type TargetRect = { x: number; y: number; width: number; height: number }; // viewport CSS px
type GameManifest = {
  id: string;                             // folder name; storage/toggle key
  title: BilingualText;
  blurb: BilingualText;
  icon: string;                           // root-absolute: `/assets/games/<id>/icon.svg`
  accent: string;
  version: number;                        // game-owned data schema version for game:<id>:*
  targetWordIds: string[];
};
type GameModule = { mount(host: GameHost): Promise<void>; unmount(): Promise<void> };
type MiniGame = { manifest: GameManifest; module: GameModule };
```

- `icon` is a root-absolute public path, not a Vite-imported URL, so the hub can render it before a game is mounted. It must equal `assetUrl('icon.svg')` for the same game; the registry rejects a mismatch. The file must exist at `public/assets/games/<id>/icon.svg`, and the provenance set-equality test covers it.
- `GameManifest.version` is **not** the app semver or the platform storage `SCHEMA_VERSION`. It is the game's own data-schema version for values under `game:<id>:*`; only that game interprets it.
- Manifests remain pure data (no side effects, no Phaser/DOM imports, no throwing at module evaluation).

**Host contract**:

```ts
type GameHost = {
  root: HTMLElement;
  storage: StorageApi;                   // transparently game:<id>:*
  narration: NarrationApi;
  guide: GuideApi;
  progress: { getStars(): number; awardStar(max: number): void };
  assetUrl(path: string): string;        // /assets/games/<id>/<path>
  fail(error: unknown): void;            // triggers the napping screen
  exit(): void;
  test?: GameTestAdapter;                // only in VITE_E2E builds
};
type StorageApi = {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>; keys(): Promise<string[]>;
};
type NarrationApi = {
  sayLine(line: GuideLine): Promise<void>;
  sayWord(wordId: string): Promise<void>;
  replayLastDisplay(): void; cancel(): void;
};
type GuideApi = {
  prompt(prompt: GuidePrompt): GuideStep;
  say(line: GuideLine): Promise<void>;
  celebrate(): void;
  word(wordId: string): Promise<boolean>;
  cancelAll(): void;
};
type GuideStep = {
  id: string;
  outcome: Promise<'acted' | 'auto' | 'cancelled'>;
  complete(): void; cancel(): void;
};
type GuidePrompt = {
  id: string; target: TargetRect | (() => TargetRect);
  action: 'tap' | 'drag' | 'hold';
  dragTo?: TargetRect | (() => TargetRect);
  line: GuideLine; wordIds?: string[]; critical?: boolean;
};
type GuideLine = {
  display: string; mother: string; helper?: string;
  repeat?: BilingualText; keyWords?: string[];
};
type GameTestAdapter = {
  state(): unknown;
  targetRect(id: string): TargetRect | null;
  complete(id: string): void;
};
```

**Data model**:

```ts
type Settings = {
  schemaVersion: number;
  displayLanguage: 'en' | 'vi';          // default 'en'
  motherLanguage: 'en' | 'vi';           // default 'vi'
  musicVolume: number; effectsVolume: number;
  pin?: { v: 1; alg: 'PBKDF2-SHA256'; iterations: number; salt: string; hash: string };
};
type Profile = {
  schemaVersion: number;
  seeded: boolean;                       // false only when no profile has ever been stored
  enabledGameIds: string[];
  stars: Record<string, number>;         // 0..3 per game
  wordExposures: Array<{ wordId: string; type: 'heard' | 'tapped' | 'found'; at: number }>;
};
```

First-boot rules:

- Empty storage creates `Profile` defaults with `seeded: false` and `enabledGameIds: []`.
- `createDefaultProfile()` is an in-memory default, not a persisted stored profile. The seed action persists `enabledGameIds` plus `seeded: true`; an import persists the imported profile. A stored profile therefore always has `seeded: true`.
- Boot seeds all valid discovered game IDs only when `seeded === false`, writes the IDs and `seeded: true` in one update, and never repeats the seed.
- A stored profile with `enabledGameIds: []` and `seeded: true` is a valid all-disabled choice and is never reseeded.
- A v0 stored profile (no `seeded` field) migrates with `seeded: true`, including when its enabled list is empty. Only absent storage yields `seeded: false`.
- A backup import writes `seeded: true` (the imported data counts as an existing profile).

**Storage keys**: `settings:schemaVersion|displayLanguage|motherLanguage|musicVolume|effectsVolume|pin`; `profile:schemaVersion|seeded|enabledGameIds|stars|wordExposures` (the first-boot key is `profile:seeded`); `game:<id>:*` (owned solely by that game's scoped API).

**Backup/export contract** (About tab; local file only):

```ts
type BackupFile = {
  format: 'science-pups-backup';
  formatVersion: 1;
  appVersion: string;                    // semver from package.json at export
  schemaVersion: number;                 // storage schema at export
  exportedAt: string;                    // UTC ISO 8601
  settings: Pick<Settings, 'displayLanguage' | 'motherLanguage' | 'musicVolume' | 'effectsVolume'>;
  profile: Pick<Profile, 'seeded' | 'enabledGameIds' | 'stars' | 'wordExposures'>;
};
```

Validation and import rules:

- Reject an unknown `format`/`formatVersion` and a structurally invalid document.
- Never include the PIN credential; after a successful import the parent sets a new PIN.
- An older `schemaVersion` migrates forward with the same ordered, idempotent migration functions.
- A newer `schemaVersion` is rejected without writing anything; existing data stays intact.
- Validate the whole document before writing; require an explicit parent overwrite confirmation; write only through the `settings:*`/`profile:*` scoped stores; never touch `game:<id>:*`.
- Export excludes `game:<id>:*` game-private state in v1. On the same origin those namespaces are untouched by an import; a full site-data clear removes them, which is why the backup restores the platform profile (stars, enabled choices, exposures) and settings.

**Build-stamp contract**:

```ts
type BuildStamp = {
  appVersion: string;                    // semver from package.json
  gitSha: string;                        // full or abbreviated commit SHA
  buildTime: string;                     // UTC ISO 8601
  schemaVersion: number;                 // platform storage schema
  environment: 'development' | 'e2e' | 'preview' | 'production';
};
```

- Injected at build time (Vite `define`) and read-only at runtime; never fetched.
- The production build fails if the stamp still contains development placeholders.
- The parent About tab displays app version, git SHA, build time, schema version, and environment.
- The app version is independent of `SCHEMA_VERSION` and each `GameManifest.version`.

**Asset-provenance contract**: the JSON Schema and enforcement rules are defined once in `asset-provenance.md` §5–§7. `assets-src/provenance.json` is the machine source of truth; every file under `public/assets/**` and `public/icons/**` appears exactly once; no second hand-maintained inventory is created. Required `files[]` fields are `path`, `sha256`, `kind`, `origin`, `author`, `license`, `sourceFile`, `date`, `modifications`, `attribution`, `reviewedBy`, and `status`; `sourceUrl` is required for CC0, `receiptRef` for commission; `audioRecipes[]`, `conceptReferences[]`, and release `signOff` are top-level. The license allowlist is `LicenseRef-Project-Authored`, `LicenseRef-Commission-Assignment`, `LicenseRef-Synthesized`, and `CC0-1.0`. Every `sourceFile` must exist and be retained outside `public/` when it is not the shipped file. The owner records `signOff` before release; any asset change invalidates it.

**Deployment and headers contract**:

| Surface | Contract |
|---------|----------|
| `wrangler.jsonc` | Assets-only Worker; `assets.directory: "./dist"`; `not_found_handling: "single-page-application"`; no `main`, bindings, or server code |
| Vite base | `base: '/'` only; a subpath base fails the deployment-config audit |
| `public/_headers` | `/sw.js`, `/workbox-*`, `/index.html`, `/` → `Cache-Control: no-cache`; `/assets/*` (hashed) → `public, max-age=31536000, immutable`; `/manifest.webmanifest` → `application/manifest+json` and `no-cache`; `/*` → `X-Content-Type-Options: nosniff`; CSP baseline per design §14.4, verified against Phaser/Workbox at the first production deploy with the final policy recorded |
| Origin | HTTPS root origin; production `*.workers.dev`; preview is a separate origin with separate IndexedDB/SW; custom domain deferred and treated as a data migration |
| SPA fallback | Host `not_found_handling` for unknown paths; Workbox `navigateFallback: 'index.html'` for offline navigation; no router in v1 |

**Documentation ownership** is defined once in the Architecture Decomposition table above. Cross-scope references are relative Markdown links only; no rule, use case, test case, scenario, or ID is copied across a boundary.

**Build and test commands** (must exist and pass):

| Script | Command |
|--------|---------|
| `dev` | `vite` |
| `build` | `tsc --noEmit && vite build` (injects the build stamp) |
| `build:e2e` | `vite build --mode e2e --outDir dist-e2e` (after typecheck; `.env.e2e` defines `VITE_E2E=1`) |
| `preview` | `vite preview` |
| `typecheck` | `tsc --noEmit` |
| `lint` | `oxlint` |
| `test` | `vitest run` |
| `test:e2e` | `playwright test` |

## Shared Abstractions (Build First)

Existing reusable code is zero (greenfield). These shared abstractions must be built before their consumers; building them per game/screen would duplicate logic and violate BR-2/BR-17.

| Abstraction | Location | Consumers | Build Phase |
|-------------|----------|-----------|-------------|
| Contract types + geometry | `src/platform/contract/` | Every game, shell, hub, guide, storage, tests | 1 |
| `BilingualText` | `src/platform/content/BilingualText.tsx` | Every kid/parent screen, word cards, parent tabs | 1 |
| `validateContent` | `src/platform/content/validateContent.ts` | Content lint, dev boot, registry | 1 |
| Build stamp | `src/platform/build/buildStamp.ts` + Vite define | About diagnostics, build-output/CI assertions | 1 define; 4 About |
| Scoped storage + backends | `src/platform/storage/{namespace,backend,db}.ts` | Both games, settings/profile stores | 2 |
| Migrations + defaults + `seeded` | `src/platform/storage/{defaults,migrations}.ts` | Bootstrap, persistence tests, backup | 2 |
| `WordBank` | `src/platform/guide/WordBank.ts` | Both games, Word Garden, parent previews, tests | 2 |
| Manifest schema + discovery | `src/platform/registry/{manifestSchema,discovery,glob,registry}.ts` | Shell, hub, parent area, tests | 3 |
| `GuideEngine` + overlay + helper/repeat | `src/platform/guide/` | Both games, hub naming, tests | 4 |
| `NarrationQueue` + `speech` | `src/platform/guide/` | Hub, games, word cards, voice warning | 4 |
| `AudioManager` | `src/platform/audio/` | Splash, hub, guide ducking, parent volumes | 4 |
| Backup/restore format + validation | `src/platform/storage/backup.ts` | About tab, persistence tests | 2 format; 4 UI |
| Local diagnostics | `src/platform/diagnostics/localDiagnostics.ts` | About tab, e2e diagnostics | 4 |
| Game error harness | `src/shell/{GameScreen,GameErrorBoundary}.tsx`, `src/shell/useGameMount.ts` | Both games | 7 |
| `HubStationLayout` | `src/hub/HubStationLayout.ts` | Hub rearrangement after toggles | 5 |
| E2E fixtures + bridge | `e2e/fixtures.ts`, `src/platform/testing/bridge.ts` | All Playwright specs | 7 |
| Provenance manifest + test | `assets-src/provenance.json`, `src/platform/content/assetProvenance.test.ts` | CI/release gate, asset changes | 1 assets; 6 extended |

## Test Topology and Traceability

| Layer | Tool | Files | Coverage |
|-------|------|-------|----------|
| Documentation structure | Vitest + Node `fs` (read-only; no jsdom) | `src/platform/documentationStructure.test.ts` (pure checker + synthetic doc maps) | CK-36, CK-45..CK-49: four-artifact presence, provenance-doc presence, platform-doc purity, unique BR/UC/TC IDs, relative-link resolution, moved-ID traceability, and no product docs in `.specs/` |
| Unit | Vitest + jsdom + fake-indexeddb | `src/platform/contract/{contract,geometry}.test.ts`, `src/platform/registry/{discovery,registry}.test.ts`, `src/platform/storage/{namespace,persistence,fallback,migrations,backup,durability}.test.ts`, `src/platform/guide/{helperLine,GuideEngine,WordBank,NarrationQueue}.test.ts`, `src/platform/content/{contentLint.test.ts,BilingualText.test.tsx,assetProvenance.test.ts}`, `src/platform/{architectureBoundary,networkAudit,playSurfaceAudit,centralization,pinnedDependencies,deploymentConfig,ciWorkflow}.test.ts`, `src/platform/build/buildStamp.test.ts`, `src/platform/audio/AudioManager.test.ts`, `src/shell/{pin,useHoldToActivate}.test.ts`, `src/shell/parent/{GamesTab,LanguageTab,AudioTab,ProgressTab,AboutTab}.test.tsx`, `src/hub/HubStationLayout.test.ts`, `src/games/volcano/logic.test.ts`, `src/games/teach-cog/classifier.test.ts` | TC-EXT-01..05, TC-GUI-01..03, TC-WRD-01..02, TC-LAN-01..02, TC-CNT-01..03, TC-PER-01..02, TC-RES-01..02, TC-ASSET-01..02, TC-OPS-02 + CK gap tests |
| Integration | Vitest + fake-indexeddb + real game folder globs + build output | `src/platform/registry/discovery.test.ts`, `src/platform/storage/{persistence,backup}.test.ts`, `src/platform/contentLint.integration.test.ts`, `src/platform/buildOutput.test.ts` | Catalogue over real folders, mount/unmount with mocked Phaser, migrations, namespace isolation, backup export→clear→import, content across both games, lazy chunks/precache/no fixture, `_headers` copied into `dist/` |
| E2E | Playwright (production and E2E-mode `dist-e2e` builds) | `e2e/{parentGate,extensions,persistence,volcano,teachCog,offline,pwaUpdate,language,usability,failure,hub,network,performance,backupRestore,aboutDiagnostics,deployment}.spec.ts` | TC-EXT-06/07, TC-PAR-01..03, TC-PER-03, TC-GAM-01/02 (game-owned definitions), TC-RES-03/04, TC-OPS-01/03, TC-DEP-02, TC-REL-01 + CK e2e rows |
| Manual | Real tablet + iOS/Android + production host | TC-MAN-01, TC-MAN-02, TC-MAN-04 (platform); TC-MAN-03 (Volcano game doc); TC-DEP-01, TC-DEP-03, TC-REL-02, TC-REL-03 (post-deploy) | Kid usability, voices, PIN recovery, headers/MIME, origin isolation, post-deploy smoke, rollback/newer-schema behavior |

**Lifecycle traceability (CK-50..CK-58, TC-DEP/REL/OPS/ASSET)**:

| Requirement | Automated evidence | Manual evidence |
|-------------|--------------------|-----------------|
| CK-50, TC-DEP-02 | `deploymentConfig.test.ts` (wrangler assets-only, SPA fallback, no `main`, `base: '/'`); `buildOutput.test.ts` (no second origin, root URLs); `e2e/deployment.spec.ts` (preview at root, SW scope `/`) | TC-DEP-03 origin isolation |
| CK-51 | `ciWorkflow.test.ts` (install/typecheck/lint/test/build/build:e2e/e2e; required checks; production-branch deploy; secrets only; no `VITE_*` secret) | Manual workflow review until CI is live |
| CK-52, TC-DEP-01 | `deploymentConfig.test.ts` (`_headers` rules, manifest MIME, nosniff, CSP baseline); `buildOutput.test.ts` (`_headers` copied, hashed `/assets/`, manifest emitted, SPA fallback); `e2e/deployment.spec.ts` (manifest MIME, SW at `/`) | `curl -I` on production for `/sw.js`, `/index.html`, a hashed asset, `/manifest.webmanifest` |
| CK-53, TC-REL-01 | `buildStamp.test.ts` (fields, semver, UTC, schema version, environment); `e2e/aboutDiagnostics.spec.ts` (About stamp matches artifact) | TC-REL-02 post-deploy smoke; TC-REL-03 rollback/newer-schema |
| CK-54 | `e2e/pwaUpdate.spec.ts` (update waits, parent confirms/declines, never mid-play); `e2e/aboutDiagnostics.spec.ts` (running version + update indicator) | Install guidance in README/design §14.8; TC-REL-02 |
| CK-55, TC-ASSET-01/02 | `assetProvenance.test.ts` (schema, set equality, required fields, license allowlist, SHA-256, source retention, franchise terms, remote runtime, audio files, AI exclusion, Kenney-filler-only, character names, lexicon image resolution); owner sign-off check in the release gate | Owner review/sign-off before release |
| CK-56, TC-OPS-01/02 | `backup.test.ts` (format, validation, forward migration, newer-schema reject, PIN exclusion); `backup` integration round-trip (export → clear → import); `durability.test.ts` (persist denied, quota pressure, write failure warnings); `namespace` sync-ready port test; `e2e/backupRestore.spec.ts` | Store reinstall flow on real devices |
| CK-57, TC-OPS-03 | `AboutTab.test.tsx` (diagnostics, privacy, notices, FAQ, PIN recovery); `e2e/aboutDiagnostics.spec.ts` (version/SHA/time/schema/storage/voice/last error/SW state; no network) | Parent review of privacy statement and FAQ |
| CK-58 | `e2e/performance.spec.ts` (cold start <3 000 ms, 60 fps measurement); `e2e/usability.spec.ts` (96 px, 16:9/4:3, touch/mouse); localization/accessibility checks recorded | TC-MAN-01/02; device matrix in design §14.10 |

The documentation-structure audit is read-only, runs inside `npm test`, and adds no package script.

**Test bridge contract** (E2E build only): `window.__sciencePups` exposes `getScreen()`, `getCatalogue()`, `getSettings()`, `getProfile()`, `getBuildStamp()`, `getGuideState()`, `getTargetRect(id)`, `completeGuideStep(id)`, `forceMountFailureOnce(id)`, `setNeedRefresh(boolean)`, and per-game `state()`. Games register `host.test`; the shell passes it only when `import.meta.env.VITE_E2E === '1'`.

**Failure fixtures**: `src/games/_fixtures-broken` (valid manifest, throwing mount) and `src/games/_fixtures-invalid` (invalid manifest) are matched only by E2E globs; the production glob `[!_]*` excludes them, and a build-output test asserts no `_fixtures` chunk or precache entry exists in `dist/`. `src/platform/registry/__fixtures__/` holds pure discovery/manifest fixtures used by unit tests; those fixtures are not games and never ship.

---

### Shared Ownership Map

One owner per shared concept. Later steps import or extend the owner's module; they never re-declare it. Shared files touched by more than one step are sequenced by the dispatch groups in the Parallelization Overview.

| Concept | Single owner | Consumers | Rule |
|---------|--------------|-----------|------|
| Extension contract + geometry | `src/platform/contract/{types,geometry,index}.ts` (step 02) | every game, shell, hub, guide, storage, tests | Games import only `src/platform/contract/*`; no second copy of the contract types |
| Bilingual renderer | `src/platform/content/BilingualText.tsx` (step 03) | every kid/parent screen, word cards, parent tabs | One renderer; display large above mother; no canvas text |
| Lexicon, word IDs and word images | `src/platform/content/lexicon/{science,ai,index}.ts` (step 03) | guide, `WordBank`, `WordCard`, game `targetWordIds`, asset audit (step 22) | One lexicon record; 12 unique IDs; image path `/assets/words/<id>.svg`; no per-game lexicon |
| UI strings | `src/platform/content/ui-strings.ts` (step 03) | all screens; step 30 appends About/privacy/FAQ/recovery copy | No inline UI literals elsewhere; step 30 appends only |
| Content shapes + validator | `src/platform/content/validateContent.ts` (step 05) | registry, both games, content lint | One `StepContent`/`GameContent` definition; one validator |
| Storage port + scoped namespaces | `src/platform/storage/{namespace,backend,db}.ts` (step 07) | stores, shell, game host, PWA, About | Only `settings:*`, `profile:*`, `game:<id>:*`; no raw or cross-namespace keys |
| Defaults, migrations and backup format | `src/platform/storage/{defaults,migrations,backup}.ts` (step 07) | stores, boot, final verification, About | `SCHEMA_VERSION` is the single source; migrations ordered and idempotent; backup excludes the PIN and `game:<id>:*` |
| Settings/profile stores + `WordBank` | `src/platform/storage/{settingsStore,profileStore}.ts`, `src/platform/guide/WordBank.ts` (step 08) | guide UI, shell, hub, parent area, game host, PWA, About | One owner of `seeded`, stars, enabled IDs and exposures; all writes through store setters |
| `settings:lastUpdateCheckAt` | **TBD — resolve before implementation** | step 21 writes it; step 30 diagnostics reads it | Add the field/setter to step 08's settings store and have step 21 call it; do not write a raw key from the PWA hook |
| Manifest schema, discovery and registry | `src/platform/registry/{manifestSchema,discovery,glob,registry}.ts` (step 09) | shell, hub, parent area, game host, both games, audits | Only `registry/glob.ts` calls `import.meta.glob`; no game-ID literals in shell/registry |
| Guide engine + helper/short lines | `src/platform/guide/{GuideEngine,helperLine,shortLine}.ts` (step 10) | guide providers, both games | One escalation state machine; injected clock; no duplicate timers |
| Narration queue + speech | `src/platform/guide/{NarrationQueue,speech}.ts` (step 11) | guide providers, shell, hub, both games | One speech path; one warning per language; replay uses the full display sentence |
| Audio manager + synthesized SFX | `src/platform/audio/{AudioManager,sfx}.ts` (step 12) | guide, shell, hub, both games | No audio files; one `audioRecipes[]` block in the provenance manifest; no second SFX table |
| Guide providers, overlay and word card | `src/platform/guide/{NarrationProvider,GuideProvider,GuideOverlay,WordCard,ReplayBubble}.tsx` (step 13) | shell, hub, both games | One shell-level overlay; games use host guide/narration APIs; no per-game overlay |
| Shell screen machine, slots and bridge registry | `src/shell/{store,navigation,Shell,AppProviders}.tsx`, `src/shell/screens/*Slot.tsx`, `src/platform/testing/bridgeRegistry.ts` (step 14) | hub, parent area, game host, test bridge | `Shell.tsx` is frozen after step 14; 15/16/17 each replace one slot; shell/host import `bridgeRegistry.ts` only, never `bridge.ts` |
| Hub layout and scene | `src/hub/{HubStationLayout,ClubhouseScene}.ts`, hub screens (step 15) | play-surface audit, hub e2e | One Phaser hub instance; enabled-only stations; no per-frame allocation |
| Parent gate and PIN | `src/shell/{pin,useHoldToActivate,ParentGate,PinPad}.tsx` (step 16) | parent-gate e2e, About | One PBKDF2 credential path; memory-only unlock; no reset route; no second gate |
| Parent tab contract | `src/shell/parent/parentTabs.ts` (step 14) | parent area (step 16), About composition (step 30) | Exactly five tabs in fixed order; no step renames, removes or reorders a tab |
| About tab composition | step 16 owns the tab frame; step 29 owns `AboutVersionSection`; step 30 owns the content sections | parent area, final verification | Steps 29/30 add their own sections only; no step rewrites another owner's section |
| Game host + failure containment | `src/shell/{useGameMount,GameScreen,GameErrorBoundary}.tsx` (step 17) | both games, test bridge, e2e | One host composition; games receive contract capabilities only |
| Test bridge, fixtures and e2e helpers | `src/platform/testing/bridge.ts`, `src/games/_fixtures-*`, `e2e/fixtures.ts` (step 20) | static audits, e2e suites, final verification | E2E-only; one shared `e2e/fixtures.ts`; only step 20 edits it |
| PWA update state | `src/platform/pwa/{usePwaUpdate,pwaOptions}.ts`, `PwaUpdateStatus.tsx` (step 21) | Games banner (optional), About status, operational e2e | One `needRefresh` field; parent-only apply; no update UI over a game |
| `UpdateAvailableBanner.tsx` | **TBD (optional) — step 21 creates it** | parent Games tab | Either name step 21 as the owner of its Games-tab mount or omit the banner; it must stay non-interactive |
| Static audits | `src/platform/*Audit.test.ts`, `src/platform/documentationStructure.test.ts`, extended provenance/deploy/CI tests (step 22) | final verification | One audit per invariant; step 22 extends the step-04/27/28 test files, never duplicates them |
| E2E specs | steps 23/24/25, disjoint files | final verification | No spec edits another spec; lane-specific ports/output dirs; `e2e/fixtures.ts` is read-only |
| CI workflow | `.github/workflows/ci.yml`, `src/platform/ciWorkflow.test.ts` (step 27) | static audit, final verification | One workflow; deploy only from `main`; secrets only; no `VITE_*` secret |
| Deploy config and headers | `wrangler.jsonc`, `public/_headers`, `deploymentConfig.test.ts`, `buildOutput.test.ts` deployment assertions (step 28) | static audit, operational e2e, final verification | Root origin only; one header policy; step 22 extends the tests |
| Build stamp and release runbook | `src/platform/build/buildStamp.ts` (step 01 seeds, step 29 completes), `README.md` Release section, `AboutVersionSection.tsx` | PWA version display, About, final verification | One stamp source; no second version source; step 29 owns the release runbook |
| Diagnostics, backup UI and notices | `src/platform/diagnostics/localDiagnostics.ts`, About content sections, `THIRD-PARTY-NOTICES.md` (step 30) | final verification | One section per concern; no network; backup through `backup.ts` |
| `README.md` | section owners: step 27 (CI/required checks), step 28 (preview/production), step 29 (release) | — | No step rewrites another owner's section; 27 → 28 → 29 are sequential groups |
| `assets-src/provenance.json` | step 04 creates; step 12 adds `audioRecipes[]`; step 29 updates `signOff` | provenance test, release gate | One inventory; no second hand-maintained table |
| Build-stamp `define` seam | step 01 | step 29, About, PWA | One Vite `define` seam; later steps complete it, never re-declare it |
| `src/main.tsx` and `src/vite-env.d.ts` | step 01 creates; step 20 adds the E2E bootstrap and global types | app boot, bridge | E2E additions stay behind `VITE_E2E === '1'` |
| `vite.config.ts` | step 01 creates; step 21 finalizes PWA config through `pwaOptions.ts` | build, PWA | No later step edits the config |
| Extended shared test files | `assetProvenance.test.ts` (step 04), `deploymentConfig.test.ts`/`buildOutput.test.ts` (step 28), `ciWorkflow.test.ts` (step 27) | step 22 extends them | Step 22 adds assertions; it does not create a second checker |

---

## Implementation Process

You MUST launch for each step a separate agent, instead of performing all steps yourself. And for each step marked as parallel, you MUST launch separate agents in parallel.

**CRITICAL:** For each agent you MUST:
1. Use the **Model** and **Agent** type specified in the step's sub-task file (e.g., `haiku`, `sonnet`, `tech-writer`)
2. Provide the path to THIS task file AND the path to that step's sub-task file
3. Require agent to implement exactly that step, not more, not less, not other steps

**CRITICAL:** Verification is done at PHASE level, not per step. When every step of a phase is complete, you MUST launch the code reviewer ONCE for that phase, at the **Reviewer model** named for that phase in the Phase Overview. Use the `sdd:code-reviewer` agent for every phase review.

**CRITICAL:** The delivery lane (`27-ci-pipeline`, `28-deploy-config-headers`, `29-release-version-smoke`, `30-ops-diagnostics-backup`) is part of Phase 3 and runs **before** Phase 4. The Phase 4 audits read the committed CI/deploy/release/About files, and the Phase 4 e2e suites exercise the About/backup/config surfaces; starting them earlier produces false failures. Within Phase 4, `26-final-verification` is the LAST step: it runs after the audits and e2e suites and is covered by the same Phase 4 review.

**CRITICAL:** This Phase Overview is the authoritative build-phase assignment. Where the Architecture's "Shared Abstractions (Build First)" table names a numeric "Build Phase", read it against this section; the phase order, steps, dependencies, and reviewer models below govern.

### Parallelization Overview

```
PHASE 1 — FOUNDATION, CONTENT & PERSISTENCE                    ═══ review: opus ═══
  Group 1:  01-scaffold-toolchain [sonnet]  ‖  06-design-contract-docs [sonnet]
  Group 2:  02-contract-types-geometry [sonnet]  ‖  04-original-assets [sonnet]
  Group 3:  03-content-foundation [sonnet]  ‖  07-storage-layer [opus]
  Group 4:  05-content-validation [sonnet]  ‖  08-stores-wordbank [sonnet]
  Group 5:  09-extension-registry [sonnet]
════════ end of Phase 1 (review: opus) ════════

PHASE 2 — GUIDE, SHELL, PARENT GATE & LAUNCH GAMES             ═══ review: opus ═══
  Group 1:  10-guide-engine [sonnet]  ‖  11-narration-queue [sonnet]  ‖  12-audio-manager [sonnet]
  Group 2:  13-guide-ui [sonnet]
  Group 3:  14-shell-splash [sonnet]      (screen slots + frozen five-tab parent contract)
  Group 4:  15-clubhouse-hub [sonnet]  ‖  16-parent-gate-area [opus]  ‖  17-game-hosting [sonnet]
  Group 5:  18-volcano-lab [sonnet]  ‖  19-teach-cog [sonnet]
════════ end of Phase 2 (review: opus) ════════

PHASE 3 — HARNESS, PWA & DELIVERY (delivery lane)              ═══ review: opus ═══
  Group 1:  20-test-bridge-fixtures [sonnet]  ‖  21-pwa-offline-updates [sonnet]
  Group 2:  27-ci-pipeline [sonnet]
  Group 3:  28-deploy-config-headers [sonnet]
  Group 4:  29-release-version-smoke [sonnet]
  Group 5:  30-ops-diagnostics-backup [opus]
════════ end of Phase 3 (review: opus) ════════

PHASE 4 — STATIC AUDITS, E2E & FINAL VERIFICATION               ═══ review: sonnet ═══
  Group 1:  22-static-audits [sonnet]  ‖  23-e2e-platform-suite [sonnet]  ‖
            24-e2e-kid-flows [sonnet]  ‖  25-e2e-operational-suite [sonnet]   (width 4)
  Group 2:  26-final-verification [sonnet]   (LAST; CK-1..CK-58 + release checklist)
════════ end of Phase 4 (review: sonnet) ════════

Critical paths: 01 → 02 → 03 → 05 → 09 → 14 → 17 → 18/19 → 20 → 27 → 28 → 29 → 30 → 22 → 26
             and 01 → 02 → 07 → 08 → 13 → 14 → 16 → 21 → 27 → 28 → 29 → 30 → 22 → 26
             and 18/19 → 20 → 24 → 26 (kid-flow e2e lane)
Dependency notes: 04 → 15/16/17/21 (icons and screen art); 09 → 18 (discovery fixture); 07 → 29 (`SCHEMA_VERSION`). The dependency graph is unchanged; review checkpoints are consolidated in the Phase Overview below. Cross-phase parallelism does not occur — the phase is the review checkpoint. Within a phase, dispatch groups run in order.
Source-order note: Phase 2 keeps the source order of old Phases 3–5, so `18/19` follow `17`. Phase 3 keeps old Phases 6–7 in order, so `21` follows the games it must precache. `27-ci-pipeline` and `28-deploy-config-headers` are serialized (Groups 2 and 3) even though both are ready after Group 1, because both edit `README.md`; `29-release-version-smoke` follows `28`, and `30-ops-diagnostics-backup` follows `29`. Section ownership is in the Shared Ownership Map. Sub-task `**Phase:**`/`**Parallel with:**` frontmatter keeps the original numbers; this Phase Overview and the step table govern.
Max parallel width: 4 (Phase 4, Group 1); Phase 2 reaches 3; all other groups are ≤2.
```

| Step | Phase | Model | Agent | Depends on | Parallel with | Sub-Task File |
|------|-------|-------|-------|------------|---------------|---------------|
| `01-scaffold-toolchain` [DONE] | Phase 1 | sonnet | sdd:developer | None | `06-design-contract-docs` | `.specs/sub-tasks/implement-science-pups-platform.feature/01-scaffold-toolchain.md` |
| `02-contract-types-geometry` [DONE] | Phase 1 | sonnet | sdd:developer | `01-scaffold-toolchain` | `04-original-assets` | `.specs/sub-tasks/implement-science-pups-platform.feature/02-contract-types-geometry.md` |
| `03-content-foundation` [DONE] | Phase 1 | sonnet | sdd:developer | `02-contract-types-geometry` | `07-storage-layer` | `.specs/sub-tasks/implement-science-pups-platform.feature/03-content-foundation.md` |
| `04-original-assets` [DONE] | Phase 1 | sonnet | sdd:developer | `01-scaffold-toolchain` | `02-contract-types-geometry` | `.specs/sub-tasks/implement-science-pups-platform.feature/04-original-assets.md` |
| `05-content-validation` [DONE] | Phase 1 | sonnet | sdd:developer | `02-contract-types-geometry`, `03-content-foundation` | `08-stores-wordbank` | `.specs/sub-tasks/implement-science-pups-platform.feature/05-content-validation.md` |
| `06-design-contract-docs` [DONE] | Phase 1 | sonnet | sdd:tech-writer | None | `01-scaffold-toolchain` | `.specs/sub-tasks/implement-science-pups-platform.feature/06-design-contract-docs.md` |
| `07-storage-layer` [DONE] | Phase 1 | opus | sdd:developer | `02-contract-types-geometry` | `03-content-foundation` | `.specs/sub-tasks/implement-science-pups-platform.feature/07-storage-layer.md` |
| `08-stores-wordbank` [DONE] | Phase 1 | sonnet | sdd:developer | `07-storage-layer` | `05-content-validation` | `.specs/sub-tasks/implement-science-pups-platform.feature/08-stores-wordbank.md` |
| `09-extension-registry` [DONE] | Phase 1 | sonnet | sdd:developer | `02-contract-types-geometry`, `05-content-validation` | None | `.specs/sub-tasks/implement-science-pups-platform.feature/09-extension-registry.md` |
| `10-guide-engine` [DONE] | Phase 2 | sonnet | sdd:developer | `02-contract-types-geometry`, `03-content-foundation` | `11-narration-queue`, `12-audio-manager` | `.specs/sub-tasks/implement-science-pups-platform.feature/10-guide-engine.md` |
| `11-narration-queue` [DONE] | Phase 2 | sonnet | sdd:developer | `02-contract-types-geometry`, `03-content-foundation` | `10-guide-engine`, `12-audio-manager` | `.specs/sub-tasks/implement-science-pups-platform.feature/11-narration-queue.md` |
| `12-audio-manager` [DONE] | Phase 2 | sonnet | sdd:developer | `02-contract-types-geometry` | `10-guide-engine`, `11-narration-queue` | `.specs/sub-tasks/implement-science-pups-platform.feature/12-audio-manager.md` |
| `13-guide-ui` [DONE] | Phase 2 | sonnet | sdd:developer | `10-guide-engine`, `11-narration-queue`, `12-audio-manager`, `03-content-foundation`, `05-content-validation`, `08-stores-wordbank` | None | `.specs/sub-tasks/implement-science-pups-platform.feature/13-guide-ui.md` |
| `14-shell-splash` [DONE] | Phase 2 | sonnet | sdd:developer | `09-extension-registry`, `13-guide-ui`, `08-stores-wordbank`, `07-storage-layer`, `05-content-validation`, `12-audio-manager` | None | `.specs/sub-tasks/implement-science-pups-platform.feature/14-shell-splash.md` |
| `15-clubhouse-hub` [DONE] | Phase 2 | sonnet | sdd:developer | `14-shell-splash`, `13-guide-ui`, `09-extension-registry`, `08-stores-wordbank`, `04-original-assets` | `16-parent-gate-area`, `17-game-hosting` | `.specs/sub-tasks/implement-science-pups-platform.feature/15-clubhouse-hub.md` |
| `16-parent-gate-area` [DONE] | Phase 2 | opus | sdd:developer | `14-shell-splash`, `13-guide-ui`, `08-stores-wordbank`, `09-extension-registry`, `03-content-foundation`, `04-original-assets` | `15-clubhouse-hub`, `17-game-hosting` | `.specs/sub-tasks/implement-science-pups-platform.feature/16-parent-gate-area.md` |
| `17-game-hosting` [DONE] | Phase 2 | sonnet | sdd:developer | `14-shell-splash`, `13-guide-ui`, `09-extension-registry`, `08-stores-wordbank`, `07-storage-layer`, `04-original-assets` | `15-clubhouse-hub`, `16-parent-gate-area` | `.specs/sub-tasks/implement-science-pups-platform.feature/17-game-hosting.md` |
| `18-volcano-lab` [DONE] | Phase 2 | sonnet | sdd:developer | `09-extension-registry`, `13-guide-ui`, `17-game-hosting`, `04-original-assets`, `05-content-validation`, `02-contract-types-geometry` | `19-teach-cog` | `.specs/sub-tasks/implement-science-pups-platform.feature/18-volcano-lab.md` |
| `19-teach-cog` [DONE] | Phase 2 | sonnet | sdd:developer | `13-guide-ui`, `17-game-hosting`, `04-original-assets`, `05-content-validation`, `02-contract-types-geometry` | `18-volcano-lab` | `.specs/sub-tasks/implement-science-pups-platform.feature/19-teach-cog.md` |
| `20-test-bridge-fixtures` [DONE] | Phase 3 | sonnet | sdd:developer | `09-extension-registry`, `14-shell-splash`, `16-parent-gate-area`, `17-game-hosting`, `18-volcano-lab`, `19-teach-cog` | `21-pwa-offline-updates` | `.specs/sub-tasks/implement-science-pups-platform.feature/20-test-bridge-fixtures.md` |
| `21-pwa-offline-updates` [DONE] | Phase 3 | sonnet | sdd:developer | `01-scaffold-toolchain`, `04-original-assets`, `14-shell-splash`, `16-parent-gate-area` | `20-test-bridge-fixtures` | `.specs/sub-tasks/implement-science-pups-platform.feature/21-pwa-offline-updates.md` |
| `27-ci-pipeline` [DONE] | Phase 3 | sonnet | sdd:developer | `01-scaffold-toolchain`, `20-test-bridge-fixtures`, `21-pwa-offline-updates` | None | `.specs/sub-tasks/implement-science-pups-platform.feature/27-ci-pipeline.md` |
| `28-deploy-config-headers` [DONE] | Phase 3 | sonnet | sdd:developer | `01-scaffold-toolchain`, `21-pwa-offline-updates` | None | `.specs/sub-tasks/implement-science-pups-platform.feature/28-deploy-config-headers.md` |
| `29-release-version-smoke` [DONE] | Phase 3 | sonnet | sdd:developer | `01-scaffold-toolchain`, `07-storage-layer`, `28-deploy-config-headers` | None | `.specs/sub-tasks/implement-science-pups-platform.feature/29-release-version-smoke.md` |
| `30-ops-diagnostics-backup` [DONE] | Phase 3 | opus | sdd:developer | `07-storage-layer`, `08-stores-wordbank`, `14-shell-splash`, `16-parent-gate-area`, `21-pwa-offline-updates`, `29-release-version-smoke` | None | `.specs/sub-tasks/implement-science-pups-platform.feature/30-ops-diagnostics-backup.md` |
| `22-static-audits` [DONE] | Phase 4 | sonnet | sdd:developer | `01-scaffold-toolchain`, `04-original-assets`, `05-content-validation`, `18-volcano-lab`, `19-teach-cog`, `20-test-bridge-fixtures`, `21-pwa-offline-updates`, `27-ci-pipeline`, `28-deploy-config-headers`, `29-release-version-smoke`, `30-ops-diagnostics-backup` | `23-e2e-platform-suite`, `24-e2e-kid-flows`, `25-e2e-operational-suite` | `.specs/sub-tasks/implement-science-pups-platform.feature/22-static-audits.md` |
| `23-e2e-platform-suite` [DONE] | Phase 4 | sonnet | sdd:developer | `07-storage-layer`, `16-parent-gate-area`, `20-test-bridge-fixtures`, `21-pwa-offline-updates`, `29-release-version-smoke`, `30-ops-diagnostics-backup` | `22-static-audits`, `24-e2e-kid-flows`, `25-e2e-operational-suite` | `.specs/sub-tasks/implement-science-pups-platform.feature/23-e2e-platform-suite.md` |
| `24-e2e-kid-flows` [DONE] | Phase 4 | sonnet | sdd:developer | `17-game-hosting`, `18-volcano-lab`, `19-teach-cog`, `20-test-bridge-fixtures` | `22-static-audits`, `23-e2e-platform-suite`, `25-e2e-operational-suite` | `.specs/sub-tasks/implement-science-pups-platform.feature/24-e2e-kid-flows.md` |
| `25-e2e-operational-suite` [DONE] | Phase 4 | sonnet | sdd:developer | `14-shell-splash`, `20-test-bridge-fixtures`, `21-pwa-offline-updates`, `27-ci-pipeline`, `28-deploy-config-headers`, `29-release-version-smoke`, `30-ops-diagnostics-backup` | `22-static-audits`, `23-e2e-platform-suite`, `24-e2e-kid-flows` | `.specs/sub-tasks/implement-science-pups-platform.feature/25-e2e-operational-suite.md` |
| `26-final-verification` [DONE] | Phase 4 | sonnet | sdd:developer | `22-static-audits`, `23-e2e-platform-suite`, `24-e2e-kid-flows`, `25-e2e-operational-suite`, `27-ci-pipeline`, `28-deploy-config-headers`, `29-release-version-smoke`, `30-ops-diagnostics-backup` | None | `.specs/sub-tasks/implement-science-pups-platform.feature/26-final-verification.md` |

### Review Strategy

Review mode: **Guarded** (risk score **10/10**: shared extension/storage/guide kernel; parent-gate auth and cloud-origin/privacy boundary; storage schema, migrations and backup format; public extension contract; 30 steps; strict quality gates; cross-cutting lanes).

Checkpoints: four phase reviews — Phase 1 `opus` (foundation + persistence), Phase 2 `opus` (kid-facing runtime + parent gate + games), Phase 3 `opus` (harness + PWA + delivery), Phase 4 `sonnet` (static audits, e2e, final verification only).

Command: `sdd:implement-task .specs/tasks/todo/implement-science-pups-platform.feature.md --max-iterations 1`

Final review: none beyond the Phase 4 `sdd:code-reviewer` run and Workflow Phase 3 (DoD). If Phase 4 fails and debt is accepted, run `/review-local-changes --min-impact high` on the uncommitted tree and record the debt.

Open ownership TBDs: `settings:lastUpdateCheckAt` needs a step-08 settings-store owner; `UpdateAvailableBanner.tsx` needs an owner for its optional Games-tab mount. Both are recorded in the Shared Ownership Map.

### Phase Overview

#### Phase 1: Foundation, Content & Persistence [REVIEWED]
<!-- consolidated from Phase 1 + Phase 2 -->

Steps: `01-scaffold-toolchain`, `02-contract-types-geometry`, `03-content-foundation`, `04-original-assets`, `05-content-validation`, `06-design-contract-docs`, `07-storage-layer`, `08-stores-wordbank`, `09-extension-registry`
Reviewer model: `opus`
Reviewer model rationale: shared contract/kernel plus the storage schema, migrations, backup format, and registry quarantine rules that every later phase imports.
Acceptance Criteria that should be fulfiled:
Checklist items:
- `CK-10` — Is every content line bilingual with non-empty display and mother text, every referenced line/word ID resolvable, and every line and word ID unique?
- `CK-26` — Are all characters, names, art, and audio original or CC0, with no licensed franchise terms, assets, or lookalikes?
- `CK-36` — Are feature docs kept in `docs/features/science-pups-platform/` (no product docs in `.specs/`), and were only small, scope-appropriate cleanups made without scope creep?
- `CK-43` — Are exact dependency versions pinned in the project manifest and lockfile so installs are reproducible?
- `CK-45` — Does each launch game own `docs/game/<slug>/` containing all four artifacts?
- `CK-46` — Do the platform docs contain no game-specific gameplay sections beyond catalogue entries and links?
- `CK-47` — Is every business-rule, use-case, and test-case definition and ID defined exactly once across scopes?
- `CK-48` — Do every relative cross-document link resolve, and does `CLAUDE.md` describe both documentation scopes?
- `CK-49` — Do the moved IDs (`TC-GAM-01`, `TC-GAM-02`, `TC-MAN-03`) appear exactly once in their owning game doc and remain traceable?
- `CK-55` — Is every bundled asset in `assets-src/provenance.json` with origin/author/license/date/checksum/retained source/sign-off, and does the provenance test enforce set equality, the license allowlist, SHA-256, franchise exclusion, no remote runtime assets, no audio files, Kenney-CC0 filler only, and no AI-generated shipped assets? (manifest, checksum, and test land here; the final tree-wide audit is re-run in the final verification phase)
- `CK-1` — Does adding a valid game folder (manifest + mount/unmount) surface it in the hub catalogue without editing the shell, registry, or any other game? (discovery/loader slice with synthetic fixtures; the real-folder catalogue audit completes in the final verification phase)
- `CK-3` — Are manifests Zod-validated at startup, with invalid extensions quarantined, dev-logged, and excluded while every valid game remains in the catalogue?
- `CK-6` — Is all persistence local IndexedDB under `settings:*`, `profile:*`, and `game:<id>:*`, with no game reading or writing another game's namespace?
- `CK-7` — Does schema-versioned migration preserve stars, enabled-game choices, and word-bank history when upgrading from an older schema? (including an all-disabled v0 profile migrating to `seeded: true`)
- `CK-38` — Are settings, profile, or game keys written outside their `settings:*` / `profile:*` / `game:<id>:*` namespace?

Rubrics:
- `Project Guidelines Alignment`
- `Documentation Architecture`
- `Extension Discovery Without Shell Edits`
- `Non-Destructive Opt-Out`
- `Persistence, Privacy and Resilience`

#### Phase 2: Guide, Shell, Parent Gate & Launch Games [REVIEWED]
<!-- consolidated from Phase 3 + Phase 4 + Phase 5 -->

Steps: `10-guide-engine`, `11-narration-queue`, `12-audio-manager`, `13-guide-ui`, `14-shell-splash`, `15-clubhouse-hub`, `16-parent-gate-area`, `17-game-hosting`, `18-volcano-lab`, `19-teach-cog`
Reviewer model: `opus`
Reviewer model rationale: parent-gate auth/PIN security plus the shared guide, narration, audio, shell, and game-host kernel that both launch games import.
Acceptance Criteria that should be fulfiled:
Checklist items:
- `CK-11` — When helper text is omitted, is the helper sentence generated from the mother text plus display-language key words, and is the full display-language sentence replayable from the speech bubble?
- `CK-14` — On idle does the guide repeat a shorter line and pulse the target at ~6 s, show a ghost hand at ~12 s, auto-advance only non-critical steps with a cheer, and leave critical steps waiting?
- `CK-15` — Does a completed word moment play both pronunciations on card tap, pass a 2–3 choice find-it check, add the card to the Word Garden, and record heard/tapped/found exposures?
- `CK-4` — Does a mount or runtime failure show the friendly "this game is napping" screen with a working home button, leaving the hub and other games fully playable?
- `CK-5` — Does disabling a game immediately remove its station and stop its code from loading, retain its `game:<id>:*` data, and restore stars/progress on re-enable without affecting other games? (station removal and non-destructive toggle slice; real-game e2e follows in the final verification phase)
- `CK-8` — Does the app run with in-memory state and show a parent-visible warning when IndexedDB cannot be opened? (the `StorageWarning` becomes visible in the parent area here)
- `CK-12` — Does every kid and parent screen render the display language large with the mother language smaller directly beneath, driven by exactly two settings defaulting to English display and Vietnamese mother? (shell, splash, hub, all five parent tabs, and both game screens are in this phase)
- `CK-13` — Are voices auto-selected per language with no per-voice or speech-mode picker, and when a language voice is unavailable do both texts remain visible with exactly one warning line in the Language tab? (the Language tab and its single warning slot land here)
- `CK-17` — Is the parent area reachable only through a 3-second gear hold plus a correct 4-digit PIN set on first run and stored hashed, with every failure leaving the kid in the clubhouse?
- `CK-18` — Does the parent area provide Games (toggles + target-word preview), Language (two dropdowns + voice warning), Audio (music and effects volume), Progress (per-game stars, reset one/all), and About (version/diagnostics/backup/privacy/FAQ)? (the five-tab area and About shell land here; the Games/Language/Audio/Progress controls are fully verifiable once both real games exist in this phase; About's full content lands in the delivery phase)
- `CK-34` — Does narration cancel on navigation, does music duck while speaking, does the splash tap unlock audio, does hub music loop by default and follow the parent volume, and is the replay bubble always available? (shell/splash/hub and gameplay replay are both covered in this phase)
- `CK-39` — Is the parent area reachable via single tap, direct URL, browser back, or an unguarded route without the 3-second hold and PIN?
- `CK-2` — Does each game mount into its own container with its own Phaser instance destroyed on exit, importing only the extension contract types (no shell internals, no other games)?
- `CK-16` — Do games declare 6–8 target word IDs each, reuse shared IDs across games with accumulated exposures, and yield at least 10 distinct collectible English words?
- `CK-19` — Is every flow free of fail-causing timers, lives, penalties, and dead ends, with every step completable and replayable?
- `CK-20` — Are all interactive controls at least 96×96 CSS px, and does the layout render correctly landscape-first from 16:9 to 4:3 with both touch and mouse?
- `CK-21` — Can both launch games be completed using only narration and visual cues, with no interaction gated on reading text?
- `CK-22` — Does Volcano Lab implement heat, eruption, and cool-down stages, teach its declared words, award one star per stage, and allow replay?
- `CK-23` — Does Teach Cog implement teach, deterministic sometimes-wrong guess, correction, and celebration with drag-only input, and remain playable when Volcano Lab is disabled?
- `CK-24` — Does the hub show three pups and one glowing/bouncing station per enabled game, remove disabled stations entirely with pups rearranging, provide a home button, and trigger a sticker-wall celebration? (real games now populate the stations)
- `CK-33` — Do Phaser play surfaces reuse pre-created scene objects instead of allocating new objects in per-frame update loops?
- `CK-41` — Is any kid-facing interaction text-only, reading-dependent, timed, or punishable by a fail state?
- `CK-44` — Do asset, speech, and storage failures degrade gracefully with both language texts still visible and no shell crash? (game asset failure now reachable)

Rubrics:
- `Guide Escalation`
- `Word Learning and Collection`
- `Failure Containment`
- `Bilingual Rule Fidelity`
- `Child-Safe Usability`
- `Launch-Game Completeness`
- `Play-Surface Efficiency and Load Strategy`

#### Phase 3: Harness, PWA & Delivery [REVIEWED]
<!-- consolidated from Phase 6 + Phase 7 -->

Steps: `20-test-bridge-fixtures`, `21-pwa-offline-updates`, `27-ci-pipeline`, `28-deploy-config-headers`, `29-release-version-smoke`, `30-ops-diagnostics-backup`
Reviewer model: `opus`
Reviewer model rationale: deployment/origin/secrets security, backup/restore storage format, release/rollback policy, and PWA update gating — structural risk that must stay on `opus`.
Acceptance Criteria that should be fulfiled:
Checklist items:
- `CK-25` — Does the PWA precache the shell, hub, and both launch games so the app launches and plays fully offline after first load, expose install metadata, and defer updates to parent confirmation, never mid-play? (precache/installability/update-gating slice; the offline reload e2e lands in the final verification phase)
- `CK-32` — Is game code lazy-loaded so disabled or unvisited games are not in the initial payload? (chunk/precache configuration slice; the cold-start measurement lands in the final verification phase)
- `CK-54` — Are Android Chrome and iPad Safari install paths documented, is the running version visible in the parent area, and is every update applied only after parent confirmation and never during play? (the running-version/update-status slice lands in the PWA step; install-path documentation and the e2e confirmation land in this delivery phase)
- `CK-18` — Does the parent area provide Games, Language, Audio, Progress, and About with version, diagnostics, backup, privacy, and FAQ? (the About tab becomes complete here)
- `CK-43` — Are exact dependency versions pinned in the project manifest and lockfile? (including the pinned Wrangler used by CI)
- `CK-45` — Does each launch game own `docs/game/<slug>/` containing all four artifacts? (re-verified after the release/notices documentation changes)
- `CK-46` — Do the platform docs contain no game-specific gameplay sections beyond catalogue entries and links? (re-verified after the release/notices documentation changes)
- `CK-47` — Is every business-rule, use-case, and test-case definition and ID defined exactly once across scopes? (re-verified after the release/notices documentation changes)
- `CK-48` — Do every relative cross-document link resolve, and does `CLAUDE.md` describe both documentation scopes? (re-verified after `README.md` and `THIRD-PARTY-NOTICES.md` changes)
- `CK-49` — Do the moved IDs appear exactly once in their owning game doc and remain traceable? (re-verified after the release/notices documentation changes)
- `CK-50` — Does production deploy as a static bundle on Cloudflare Workers Static Assets from the repository root with committed `wrangler.jsonc`, `base: '/'`, SPA fallback, and separate preview/production origins?
- `CK-51` — Does the committed GitHub Actions pipeline run install, typecheck, lint, unit/integration/docs+asset audits, build, and e2e on a clean runner with required checks, deploy-only-from-CI, secrets-only credentials, and no secret in the client bundle?
- `CK-52` — Are `sw.js`/`workbox-*`/`index.html` served no-cache, hashed `/assets/*` immutable for a year, the manifest served as `application/manifest+json`, unknown paths served the SPA entry, and subpath hosting rejected?
- `CK-53` — Does every production build carry a build stamp (app version, git SHA, build time, schema version, environment), and does the release procedure define the full gate, post-deploy smoke, release tag/notes, and rollback rules?
- `CK-55` — Is every bundled asset in `assets-src/provenance.json` with origin/author/license/date/checksum/retained source/release sign-off, and does the provenance test gate the release? (the release sign-off and checklist gate land here)
- `CK-56` — Does the parent area export/import one validated, versioned JSON backup (PIN excluded; new PIN after import; newer-schema rejected; older migrated), with persistent-storage and quota/eviction warnings, behind the sync-ready `StorageApi`?
- `CK-57` — Does the About tab show local diagnostics, state the privacy and network-TTS caveats, list third-party notices, provide the parent FAQ, and document PIN recovery as clear-site-data with a data-loss warning?
- `CK-58` — Is the supported device matrix documented, with cold start under 3 s and 60 fps measured, and localization/accessibility checks recorded? (the device matrix and release baseline are documented here; the measurements land in the final verification phase)

Rubrics:
- `Play-Surface Efficiency and Load Strategy`
- `Persistence, Privacy and Resilience`
- `Deployment, Release & Provenance Readiness`

#### Phase 4: Static Audits, E2E & Final Verification [REVIEWED]
<!-- consolidated from Phase 8 (unchanged) -->

Steps: `22-static-audits`, `23-e2e-platform-suite`, `24-e2e-kid-flows`, `25-e2e-operational-suite`, `26-final-verification`
Reviewer model: `sonnet`
Reviewer model rationale: static audits, e2e, and final verification only; test code and evidence, no new product architecture.
Acceptance Criteria that should be fulfiled:
Checklist items (complete end-of-task set):
- `CK-1` — Does adding a valid game folder (manifest + mount/unmount) surface it in the hub catalogue without editing the shell, registry, or any other game?
- `CK-2` — Does each game mount into its own container with its own Phaser instance destroyed on exit, importing only the extension contract types (no shell internals, no other games)?
- `CK-3` — Are manifests Zod-validated at startup, with invalid extensions quarantined, dev-logged, and excluded while every valid game remains in the catalogue?
- `CK-4` — Does a mount or runtime failure show the friendly "this game is napping" screen with a working home button, leaving the hub and other games fully playable?
- `CK-5` — Does disabling a game immediately remove its station and stop its code from loading, retain its `game:<id>:*` data, and restore stars/progress on re-enable without affecting other games?
- `CK-6` — Is all persistence local IndexedDB under `settings:*`, `profile:*`, and `game:<id>:*`, with no game reading or writing another game's namespace?
- `CK-7` — Does schema-versioned migration preserve stars, enabled-game choices, and word-bank history when upgrading from an older schema?
- `CK-8` — Does the app run with in-memory state and show a parent-visible warning when IndexedDB cannot be opened?
- `CK-9` — Does the runtime make zero network requests (no accounts, analytics, or remote assets) after the app loads?
- `CK-10` — Is every content line bilingual with non-empty display and mother text, every referenced line/word ID resolvable, and every line and word ID unique (content lint passes)?
- `CK-11` — When helper text is omitted, is the helper sentence generated from the mother text plus display-language key words, and is the full display-language sentence replayable from the speech bubble?
- `CK-12` — Does every kid and parent screen render the display language large with the mother language smaller directly beneath, driven by exactly two settings defaulting to English display and Vietnamese mother?
- `CK-13` — Are voices auto-selected per language with no per-voice or speech-mode picker, and when a language voice is unavailable do both texts remain visible with exactly one warning line in the Language tab?
- `CK-14` — On idle does the guide repeat a shorter line and pulse the target at ~6 s, show a ghost hand at ~12 s, auto-advance only non-critical steps with a cheer, and leave critical steps waiting?
- `CK-15` — Does a completed word moment play both pronunciations on card tap, pass a 2–3 choice find-it check, add the card to the Word Garden, and record heard/tapped/found exposures?
- `CK-16` — Do games declare 6–8 target word IDs each, reuse shared IDs across games with accumulated exposures, and yield at least 10 distinct collectible English words?
- `CK-17` — Is the parent area reachable only through a 3-second gear hold plus a correct 4-digit PIN set on first run and stored hashed, with every failure leaving the kid in the clubhouse?
- `CK-18` — Does the parent area provide Games (toggles + target-word preview), Language (two dropdowns + voice warning), Audio (music and effects volume), Progress (per-game stars, reset one/all), and About (version/diagnostics/backup/privacy/FAQ)?
- `CK-19` — Is every flow free of fail-causing timers, lives, penalties, and dead ends, with every step completable and replayable?
- `CK-20` — Are all interactive controls at least 96×96 CSS px, and does the layout render correctly landscape-first from 16:9 to 4:3 with both touch and mouse?
- `CK-21` — Can both launch games be completed using only narration and visual cues, with no interaction gated on reading text?
- `CK-22` — Does Volcano Lab implement heat, eruption, and cool-down stages, teach its declared words, award one star per stage, and allow replay?
- `CK-23` — Does Teach Cog implement teach, deterministic sometimes-wrong guess, correction, and celebration with drag-only input, and remain playable when Volcano Lab is disabled?
- `CK-24` — Does the hub show three pups and one glowing/bouncing station per enabled game, remove disabled stations entirely with pups rearranging, provide a home button, and trigger a sticker-wall celebration?
- `CK-25` — Does the PWA precache the shell, hub, and both launch games so the app launches and plays fully offline after first load, expose install metadata (web app manifest and icons), and defer updates to parent confirmation, never mid-play?
- `CK-26` — Are all characters, names, art, and audio original or CC0, with no licensed franchise terms, assets, or lookalikes?
- `CK-27` — Do the project's build, typecheck, unit/content-lint, and Playwright e2e commands run to completion with zero failures?
- `CK-28` — Does every test type selected in the Test Strategy (unit, integration, e2e) have at least one corresponding test?
- `CK-29` — Does every row of the Test Matrix (main + edge + error) have a corresponding test?
- `CK-30` — Does every testable checklist item resolve to at least one real, passing test, with no orphans?
- `CK-31` — Does every entry in the Test Cases to Cover list have an implemented test?
- `CK-32` — Is game code lazy-loaded so disabled or unvisited games are not in the initial payload, and does the production build cold-start within 3 seconds locally?
- `CK-33` — Do Phaser play surfaces reuse pre-created scene objects instead of allocating new objects in per-frame update loops?
- `CK-34` — Does narration cancel on navigation, does music duck while speaking, does the splash tap unlock audio, does hub music loop by default and follow the parent volume, and is the replay bubble always available?
- `CK-35` — Is shared logic and content centralized (one registry, one lexicon/card set, one bilingual pair) instead of copy-pasted per game?
- `CK-36` — Are feature docs kept in `docs/features/science-pups-platform/` (no product docs in `.specs/`), and were only small, scope-appropriate cleanups made without scope creep?
- `CK-37` — Does any game import shell internals or another game, or does the shell hardcode a game import list?
- `CK-38` — Are settings, profile, or game keys written outside their `settings:*` / `profile:*` / `game:<id>:*` namespace?
- `CK-39` — Is the parent area reachable via single tap, direct URL, browser back, or an unguarded route without the 3-second hold and PIN?
- `CK-40` — Does the runtime perform network calls, analytics, remote font/asset loading, or account flows?
- `CK-41` — Is any kid-facing interaction text-only, reading-dependent, timed, or punishable by a fail state?
- `CK-42` — Does any content use licensed franchise characters, names, or lookalike art (Paw Patrol or otherwise)?
- `CK-43` — Are exact dependency versions pinned in the project manifest and lockfile so installs are reproducible?
- `CK-44` — Do asset, speech, and storage failures degrade gracefully with both language texts still visible and no shell crash?
- `CK-45` — Does each launch game (`volcano`, `teach-cog`) own `docs/game/<slug>/` containing all four artifacts?
- `CK-46` — Do the platform design, business rules, use cases, and test cases contain no game-specific gameplay sections, allowing only catalogue entries and links?
- `CK-47` — Is every business-rule, use-case, and test-case definition and ID defined exactly once across scopes, with no duplicates or reused IDs?
- `CK-48` — Do every relative cross-document link resolve, and does `CLAUDE.md` describe both `docs/features/<slug>/` and `docs/game/<slug>/` with the no-duplication rule?
- `CK-49` — Do the moved IDs (`TC-GAM-01`, `TC-GAM-02`, `TC-MAN-03`) appear exactly once in their owning game doc and remain traceable?
- `CK-50` — Does production deploy as a static bundle on Cloudflare Workers Static Assets from the repository root with committed `wrangler.jsonc`, `base: '/'`, HTTPS, SPA fallback, and separate preview/production origins?
- `CK-51` — Does the committed GitHub Actions CI run install, typecheck, lint, unit/integration/docs+asset audits, build, and e2e on a clean runner with required checks, deploy credentials only in secrets, and no secrets in the client bundle?
- `CK-52` — Are `sw.js`/`workbox-*`/`index.html` served no-cache, hashed `/assets/*` immutable, the manifest served as `application/manifest+json`, unknown paths served the SPA entry, and subpath hosting rejected?
- `CK-53` — Does every production build carry a build stamp (app version, git SHA, build time, schema version, environment), and does the release procedure define the full gate, post-deploy smoke, release tag/notes, and rollback rules?
- `CK-54` — Are Android Chrome and iPad Safari install paths documented, the running version visible in the parent area, and every update parent-confirmed and never applied during play?
- `CK-55` — Is every bundled asset listed in `assets-src/provenance.json` with origin, author, license, date, checksum, retained source, and release sign-off, and does the provenance test enforce set equality, the license allowlist, SHA-256, franchise exclusion, no remote runtime assets, no audio files, Kenney-CC0 filler only, and no AI-generated shipped assets?
- `CK-56` — Does the parent area export/import one validated, versioned JSON backup (PIN excluded; new PIN after import; newer-schema rejected; older migrated), with persistent-storage and quota/eviction warnings, behind the sync-ready `StorageApi` boundary?
- `CK-57` — Does About show local diagnostics, state the privacy and network-TTS caveats, list third-party notices, provide the parent FAQ, and document PIN recovery as clear-site-data with a data-loss warning?
- `CK-58` — Is the supported device matrix documented with cold start under 3 s and 60 fps measured, and are localization and accessibility checks recorded?

Rubrics (complete end-of-task set):
- `Extension Discovery Without Shell Edits`
- `Failure Containment`
- `Non-Destructive Opt-Out`
- `Bilingual Rule Fidelity`
- `Guide Escalation`
- `Word Learning and Collection`
- `Child-Safe Usability`
- `Persistence, Privacy and Resilience`
- `Launch-Game Completeness`
- `Verification Quality`
- `Play-Surface Efficiency and Load Strategy`
- `Documentation Architecture`
- `Deployment, Release & Provenance Readiness`
- `Project Guidelines Alignment`
