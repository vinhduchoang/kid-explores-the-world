# Step 05: Manifest, Design Surface, Scene Config

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 2
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `01-six-shared-words`, `03-content-modules`
**Parallel with:** None
**Note:** `index.ts` and `testAdapter.ts` are DELIBERATELY not part of this step — they import the scene and land in step 11. Between this step and step 11 the registry may log a DEV-only "no matching loader" quarantine record for the manifest-without-index folder at runtime boot (expected transient; no vitest impact — registry tests use fixtures).

**Goal:** Create the game's discovery-critical pure-data entries — `manifest.ts`, `designSurface.ts`, `sceneConfig.ts` + its test — with zero side effects, so the registry can pair this folder with a loader once `index.ts` lands (step 11).

This step MUST run after step 01 (the ordering risk: discovery quarantines a manifest whose words do not resolve in the shared lexicon — `src/platform/registry/discovery.ts:53-59`). Follow `src/games/volcano/manifest.ts` and `src/games/volcano/designSurface.ts` exactly.

#### Expected Output

- `src/games/shadow-puppet/manifest.ts` — pure data `GameManifest`: `id: 'shadow-puppet'`, bilingual `title`/`blurb` (Cô Đèn, Lantern Festival, shadow theater; keep the platform's register), `icon: '/assets/games/shadow-puppet/icon.svg'`, NO `stationArt` (hub draws the icon), `hostPup: 'cog'`, `accent` (a warm lantern tone, `#RRGGBB`), `version: 1`, `targetWordIds: [...SHADOW_WORD_IDS]` importing `SHADOW_WORD_IDS` from `./content/words` — a game-internal, pure, side-effect-free import so the manifest word list EQUALS step 03's canonical list by construction (no duplicated literals, no alternative order allowed). No Phaser import, no side effects, no throw at evaluation (eager-loaded)
- `src/games/shadow-puppet/designSurface.ts` — `FESTIVAL_WIDTH = 1280`, `FESTIVAL_HEIGHT = 720` (split view: cutaway 0–760, audience 780–1280), following the volcano module shape
- `src/games/shadow-puppet/sceneConfig.ts` — `createFestivalGameConfig(parent, scene)` composing `createSurfacePolicy(Phaser.Scale)` + `renderSurfaceSize` from the contract (`src/platform/contract/phaserSurface.ts`) — the scene is passed in as a PARAMETER, so this file imports no scene class yet (it must compile before phase 3)
- `src/games/shadow-puppet/sceneConfig.test.ts` — asserts the config shape (policy, surface size, single scene slot), following `volcano/sceneConfig.test.ts`

#### Success Criteria

- [X] Manifest is pure data: static inspection shows no Phaser/DOM/browser-API usage, no effects, nothing that can throw at module evaluation (HR-3)
- [X] `id === 'shadow-puppet'`, `version: 1`, `hostPup: 'cog'`, valid non-empty icon path, exactly six unique `targetWordIds` that all resolve via `getWord()` (HR-3, HR-4 manifest half)
- [X] `sceneConfig.ts` compiles standalone (no scene import), uses the shared `createSurfacePolicy` — no copied Phaser scale policy (reuse rule)
- [X] `sceneConfig.test.ts` passes; `npx vitest run src/games/shadow-puppet/sceneConfig.test.ts` green
- [X] `npm run typecheck`, `npm run lint` pass; the existing registry tests stay green

#### Subtasks

- [X] Create `src/games/shadow-puppet/manifest.ts` (pure data, per the volcano template)
- [X] Create `src/games/shadow-puppet/designSurface.ts` (1280×720 constants)
- [X] Create `src/games/shadow-puppet/sceneConfig.ts` with the `(parent, scene)` parameterized factory
- [X] Create `src/games/shadow-puppet/sceneConfig.test.ts`
- [X] Run the new test plus `npm run typecheck` and `npm run lint`

**Implementation note:** `src/games/shadow-puppet/manifest.test.ts` was added beyond the Expected Output list. The task's Test Strategy assigns HR-3 two unit cases (pinned fields plus a static purity scan, and a strict registry-schema pass) and no other step owns a pure-manifest test; the file pins both and mirrors the volcano content-test manifest block plus the existing static-source-audit idiom. Verification also ran the full `npm test` (133 files, 1217 tests) and `npm run build`, both green; the lint gate was proven able to fail with a planted `no-unused-vars`/`no-debugger` violation before reverting.

**Deviation note:** `sceneConfig.ts` exports `FESTIVAL_BACKGROUND` (`#1b1128`) for the night colour behind the stage backdrop, mirroring volcano's background constant; the step did not name it.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Manifest created before the lexicon resolves the six IDs → runtime boot quarantine (`discovery.ts:53-59`) | High | Low | Phase ordering guarantees step 01 completed first; verify with a `getWord()` probe during the step |
| Risk | Manifest accidentally imports Phaser or does work at module scope (HR-3 pitfall — one throwing manifest breaks app boot) | High | Low | Static self-check: only type imports from the contract, a const array, and a default export |
| Risk | `sceneConfig.ts` copies the scale policy instead of using `createSurfacePolicy` (reuse rule / CK-7) | Med | Low | Use `createSurfacePolicy(Phaser.Scale)` from `src/platform/contract/phaserSurface.ts` as volcano does |
| Risk | `icon.svg` does not exist yet (lands in step 08) — the manifest references the path as data only | Low | High | Schema only requires a non-empty string; the runtime icon resolves once step 08 ships the file (before any E2E) |
| Risk | `targetWordIds` diverges from step 03's `SHADOW_WORD_IDS` | Low | Low | Eliminated by construction: the manifest imports `SHADOW_WORD_IDS` from `./content/words` instead of restating literals |
| Risk | DEV-only "no matching loader" quarantine record for the manifest-without-index folder until step 11 lands `index.ts` | Low | High | Expected transient (see Note): no vitest impact — registry tests use fixtures; resolved the moment step 11 ships `index.ts` |