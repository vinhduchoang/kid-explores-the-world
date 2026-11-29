# Step 08: Stores and Word Bank

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 2
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `07-storage-layer`
**Parallel with:** None
**Note:** None

**Goal:** Provide the shell's persisted settings and profile state plus a pure word-bank domain module so stars, enabled games, and heard/tapped/found exposures have exactly one owner (BR-4, BR-13, BR-19; CK-5, CK-6, CK-7, CK-38).

Implement:
- `src/platform/guide/WordBank.ts` (pure, no React/IDB):
  - `recordExposure(exposures, { wordId, type, at })` returns a new array; all three types are recorded distinctly and repeated exposures accumulate.
  - `deriveGarden(exposures)` returns the ordered set of word IDs with a `found` exposure (first-found order stable).
  - `getExposureCounts(exposures, wordId)` returns `{ heard, tapped, found }`.
  - Shared word IDs accumulate across games (no per-game partitioning of exposures).
  - `hasFound(exposures, wordId)`.
- `src/platform/storage/settingsStore.ts` (Zustand 5):
  - State: hydrated settings, `storageWarning: boolean`, `voiceWarning: LanguageCode | null`.
  - Actions: `hydrate(settings)`, `setDisplayLanguage`, `setMotherLanguage`, `setMusicVolume`, `setEffectsVolume`, `setPinCredential`, `setStorageWarning`, `setVoiceWarning`.
  - Every setter persists immediately through the scoped settings storage; read-modify-write only, no raw keys.
  - Selectors use `useShallow` where the store exports React hooks.
- `src/platform/storage/profileStore.ts` (Zustand 5):
  - State: hydrated profile (enabled IDs, stars, exposures, `seeded`).
  - Actions: `hydrate(profile)`, `seedEnabledGames(discoveredIds)` (runs only when `profile.seeded === false`; writes the enabled IDs and `seeded: true` in one update and is a no-op when `seeded` is already true), `toggleGame(id)`, `isEnabled(id)`, `awardStar(gameId, max)` (increment by 1, cap at max, replay-safe), `getStars(gameId)`, `resetStars(gameId?)` (stars only; exposures preserved), `recordExposure(wordId, type)`, `getGarden()`, `getExposureCounts(wordId)`.
  - Persist each mutation through the scoped profile storage; never delete `game:<id>:*` data on toggle.
  - New games discovered after first boot are not auto-enabled; they remain absent from `enabledGameIds` and therefore disabled.
  - An empty `enabledGameIds` with `seeded: true` is a valid parent choice (all games disabled) and MUST NOT be reseeded.
  - `applyRestore(plan)` applies a validated `backup.ts` restore plan: writes settings (languages, volumes) and profile (`seeded: true`, enabled IDs, stars, exposures) through the scoped stores, clears the PIN credential so the parent must set a new one, and NEVER writes or removes any `game:<id>:*` key. It is the only store-level import path the About tab may call.
  - `setLastExportAt(iso)` persists the parent-area last-export timestamp under the settings namespace and hydrates it; it is UI metadata, not part of the backup contract.

Tests:
- `src/platform/guide/WordBank.test.ts`: three exposure types are distinct; repeated exposures accumulate; shared ID across two games resolves to one entry; garden derives only `found`; ordering is deterministic.
- `src/platform/storage/settingsStore.test.ts`: language defaults; setters persist and hydrate; voice warning holds one language.
- `src/platform/storage/profileStore.test.ts`: first-boot seeding (`seeded: false`) enables all discovered and sets `seeded: true`; a later-added game stays disabled; an **all-disabled round-trip** (toggle every game off, rehydrate a fresh store from the same persisted profile, run seeding again) leaves `enabledGameIds: []` and `seeded: true` — no reseed; toggle off/on leaves exposures and stars unchanged; `awardStar` caps at max and is idempotent on replay (no double award beyond cap); `resetStars` clears stars for one/all but preserves word exposures; `applyRestore` writes settings/profile, sets `seeded: true`, clears the PIN, leaves every `game:<id>:*` key untouched, and a newer-schema plan is never applied; `setLastExportAt` round-trips through hydration.

**Implementation notes (completed):**
- `profileStore.ts` was split into `profileStore.ts` (Zustand composition, app singleton, hooks) and `profileMutations.ts` (seeding, toggles, stars, exposures, restore writes); `MAX_STARS_PER_GAME` is re-exported from the store. Behavior is unchanged and every module stays under the project's 200-line file gate.
- The profile-store tests were split into `profileStore.test.ts` (seeding/toggles plus a fake-indexeddb round-trip), `profileProgress.test.ts` (stars/reset/exposures), and `profileRestore.test.ts` (restore/newer-schema/no-game-write plus a fake-indexeddb restore), with shared setup in `profileStoreFixtures.ts`. Every required case is preserved.
- `settings:lastUpdateCheckAt` (the task file's Shared Ownership TBD for this step) was added as `lastUpdateCheckAt` state plus `setLastUpdateCheckAt` in the settings store, so step 21 never writes a raw key.
- `setLastExportAt` lives on the profile store (per the detailed profile-store bullet and its test) and persists under `settings:lastExportAt`; it is hydrated through `hydrate(profile, lastExportAt)`.
- The `seeded` marker is persisted last during first-boot seeding and restore, so an interrupted write cannot mark a profile seeded while its data is missing (a failed first boot reseeds instead of hiding every game).
- Phase-1 review iteration 1: `profileMutations.ts` was one line over the 200-line gate (201 by `wc -l`). The module comment and the first-boot seeding comment were condensed, and `withoutStar` now copies via a destructuring rest (same result, matching the `_clearedPin` pattern in `settingsStore.ts`); the file is 199 lines including a restored trailing newline. Behavior and the exported surface are unchanged; typecheck, lint, the full unit suite (27 files, 319 tests), and the production build are green.
- Phase-3 review iteration 1: `settingsStore.test.ts` now imports the shared `pinCredential` fixture from `profileStoreFixtures.ts` instead of restating it; no test title or assertion changed, and typecheck, lint, the full unit suite, and the build are green.

#### Expected Output

- `src/platform/guide/WordBank.ts` + test
- `src/platform/storage/settingsStore.ts` + test
- `src/platform/storage/profileStore.ts` + test

#### Success Criteria

- [X] Word-bank module is pure, deterministic, and records heard/tapped/found distinctly
- [X] Shared word IDs accumulate exposures in one entry
- [X] Garden is derived only from `found` exposures
- [X] `awardStar` increments by one, caps at max, and never double-awards on replay
- [X] Disabling a game changes only `enabledGameIds`; stars and exposures are untouched
- [X] Reset stars preserves word-bank history
- [X] First boot (`seeded: false`) enables all discovered games and persists `seeded: true`; later games default disabled
- [X] A parent who disables every game keeps an empty enabled list across rehydration; seeding never runs again
- [X] `applyRestore` restores settings/profile, sets `seeded: true`, clears the PIN, and never touches `game:<id>:*`
- [X] `lastExportAt` persists and hydrates
- [X] All three test files pass (plus the two split suites: 44 step tests; the full unit suite is green)

#### Subtasks

- [X] Implement `src/platform/guide/WordBank.ts` with exposures, counts, and garden derivation
- [X] Implement `src/platform/storage/settingsStore.ts` with persisted setters and warnings
- [X] Implement `src/platform/storage/profileStore.ts` with `seeded`-gated seeding, toggles, stars, resets, exposures, and `applyRestore`
- [X] Implement `setLastExportAt` in the settings store (implemented on the profile store per the detailed action list, persisting under `settings:lastExportAt`)
- [X] Write `src/platform/guide/WordBank.test.ts`
- [X] Write `src/platform/storage/settingsStore.test.ts`
- [X] Write `src/platform/storage/profileStore.test.ts` (including restore and no-game-write assertions)
- [X] Run `npm run typecheck` and `npm test src/platform/guide/WordBank.test.ts src/platform/storage/settingsStore.test.ts src/platform/storage/profileStore.test.ts`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Double-persist / stale state in Zustand setters | Medium | Medium | Use read-modify-write against the store, persist the resolved object, and test hydration |
| Risk | Star replay semantics ambiguous | High | Medium | Binding decision: +1 capped at max; no removal on replay; test pins it |
| Risk | Reset accidentally clears word history | High | Medium | `resetStars` touches only `stars`; test asserts exposures unchanged |
| Risk | Seeding treats an empty enabled list as first boot and silently re-enables every game a parent disabled | High | High | Seed only when the persisted `seeded` flag is false; set it to true on the first seed; all-disabled round-trip test |
| Risk | First-boot seeding hides later games forever | Medium | Medium | Later games stay absent from `enabledGameIds` (disabled) but remain visible in the parent catalogue for opt-in |
| Risk | WordBank depends on React/store | Medium | Low | Keep it a pure module; stores call into it |