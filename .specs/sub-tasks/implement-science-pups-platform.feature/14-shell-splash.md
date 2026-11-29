# Step 14: Shell, Navigation, Bootstrap and Splash

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 4
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `09-extension-registry`, `13-guide-ui`, `08-stores-wordbank`, `07-storage-layer`, `05-content-validation`, `12-audio-manager`
**Parallel with:** None
**Note:** None

**Goal:** Build the guarded screen state machine and boot sequence: open storage (with fallback), request persistent storage and record the result, migrate and hydrate settings/profile, seed enabled games only on an explicit first boot (`seeded: false`), discover the catalogue, unlock audio and voices from the splash, and navigate only through guarded transitions. Also freeze the **five-tab parent contract** (Games, Language, Audio, Progress, About) that step 16 implements and step 30 fills (BR-4, BR-15, BR-16, BR-24; CK-5, CK-12, CK-18, CK-39).

This step also owns the three seams that keep later phases free of forward references:
1. **Screen slots** — `src/shell/screens/{HubSlot,GameSlot,ParentSlot}.tsx`, each rendering a neutral placeholder `<div data-screen-placeholder="hub|game|parent" />` (no user-facing copy). `Shell.tsx` imports only these three slot files. Step 15 replaces `HubSlot.tsx` with a re-export of `HubScreen`, step 16 replaces `ParentSlot.tsx`, step 17 replaces `GameSlot.tsx`. Each later step edits only its own slot file; no two parallel steps touch `Shell.tsx`, and step 14 compiles before any screen exists.
2. **Five-tab parent contract** — `src/shell/parent/parentTabs.ts` exports `PARENT_TABS = ['games', 'language', 'audio', 'progress', 'about'] as const`, the `ParentTabId` union, and a stable order. The `ParentSlot` placeholder accepts/forwards this contract (a typed `ParentSlotContract` with the tab list and no UI copy). Step 16 renders exactly these five tabs in order; step 30 fills the About content. No later step renames, removes, or reorders a tab without updating this module and its test.
3. **Bridge registry** — `src/platform/testing/bridgeRegistry.ts` with `registerHostTestProvider(fn)`, `registerBridgeInstaller(fn)`, `getHostTest(gameId)` and `installBridgeIfEnabled()`; both getters return nothing unless `import.meta.env.VITE_E2E === '1'`. Step 17 consumes `getHostTest`; step 20 registers the provider/installer; boot here calls `installBridgeIfEnabled()` after hydration and catalogue discovery.

Boot also requests persistent storage once, after a successful backend open, using the step-07 `requestPersistence()` probe. Its result is stored as `storagePersistence: 'granted' | 'denied' | 'unsupported' | null` in the shell store so the About tab can display it later; a denied/unsupported result never blocks boot or play.

Implement:
- `src/shell/store.ts` (Zustand): `{ screen: 'splash'|'hub'|'game'|'parent'; currentGameId: string|null; parentUnlocked: boolean; needRefresh: boolean; bootStatus: 'loading'|'ready'|'error'; bootWarning: 'storage'|null; storagePersistence: 'granted'|'denied'|'unsupported'|null }`.
  - Actions: `goSplash`, `goHub`, `goGame(id)` (only for a known, enabled ID), `goParentArea` (only when `parentUnlocked` is true), `requestParentGate`, `unlockParentArea`, `lockParentArea`, `setNeedRefresh`.
  - `parentUnlocked` is memory-only and resets on reload; reloading always returns to splash.
- `src/shell/navigation.ts`:
  - `navigateToHub`, `navigateToGame(id)`, `navigateToParentArea`, `exitParentArea`, `exitGame`.
  - Before each transition: `narration.cancel()`, `guide.cancelAll()`, and the appropriate music transition (hub music on hub, stop on game/parent).
  - No URL/router usage; back/forward cannot change the screen.
- `src/shell/AppProviders.tsx`:
  - Composition: AudioProvider (receives `musicVolume`/`effectsVolume` from the settings store as props) → NarrationProvider → GuideProvider → children.
  - Boot effect: `openBackend()` probe → `requestPersistence()` and record `storagePersistence` → `migrateSettings/migrateProfile` from stored version → hydrate stores → if `profile.seeded === false`, `seedEnabledGames(discoveredIds)` (which sets `seeded: true`) → load registry (`glob.ts`) → run the DEV content check (`devCheck`) → `installBridgeIfEnabled()` → set `bootStatus: 'ready'`; set `bootWarning: 'storage'` when the probe used memory. The persistence request is best-effort and never blocks `ready`.
  - On a catastrophic boot error, render a memory-backed shell with a warning rather than a blank screen.
- `src/shell/Shell.tsx`: renders `SplashScreen` or the slot for `hub`/`game`/`parent` by `screen`, inside a wrapper carrying `data-screen-root={screen}`; mounts exactly one shared `<GuideOverlay />` above the screen area so the speech bubble and 96 px replay control are always available on every screen; renders the parent gear only on the hub (through the ParentGate entry); top-level `GameErrorBoundary` fallback; passes the registry catalogue and enabled IDs.
- `src/shell/screens/{HubSlot,GameSlot,ParentSlot}.tsx`: temporary neutral placeholders as described above; `ParentSlot` forwards the five-tab contract.
- `src/shell/parent/parentTabs.ts`: the frozen five-tab ID list, union, and order.
- `src/platform/testing/bridgeRegistry.ts`: the E2E-only registration seam described above.
- `src/shell/SplashScreen.tsx`: full-screen 96 px+ tap area; bilingual "tap to play" pair; on tap: `audio.unlock()`, `speech.warmUp()`, then `navigateToHub()`; prevents double navigation.
- `src/shell/shell.css`: landscape-first layout, letterbox background, 96 px targets, no text selection/callout, safe-area handling.

Tests:
- `src/shell/navigation.test.ts`: parent area cannot be entered without `parentUnlocked`; `goGame` rejects disabled/unknown IDs; reload-equivalent store reset returns to splash; every transition cancels narration/guide.
- `src/shell/bootstrap.test.tsx`: empty storage (`seeded: false`) seeds all discovered games and persists `seeded: true`; a non-empty stored list is not reseeded (later-added game stays disabled); an all-disabled stored profile (`enabledGameIds: []`, `seeded: true`) stays empty after boot; a memory fallback sets the storage warning; granted/denied/unsupported persistence results are recorded without blocking ready; boot reaches splash.
- `src/shell/SplashScreen.test.tsx`: first tap unlocks audio and navigates to hub once; a second tap does not double-navigate.
- `src/shell/Shell.test.tsx`: each screen state renders inside `data-screen-root`, and the hub/game/parent slot placeholders are used until the owning step replaces them (assert by rendered slot component identity, not by placeholder text, so the test survives replacement).
- `src/shell/parent/parentTabs.test.ts`: exactly five tabs in the order games, language, audio, progress, about; the union rejects an unknown ID; the placeholder forwards the same contract.
- `src/platform/testing/bridgeRegistry.test.ts`: `getHostTest`/`installBridgeIfEnabled` are no-ops when the E2E flag is off; a registered provider/installer is used only when it is on; re-registration replaces the previous callback.

#### Expected Output

- `src/shell/store.ts`
- `src/shell/navigation.ts`
- `src/shell/AppProviders.tsx`
- `src/shell/Shell.tsx`
- `src/shell/SplashScreen.tsx`
- `src/shell/screens/{HubSlot,GameSlot,ParentSlot}.tsx`
- `src/shell/parent/parentTabs.ts` + test
- `src/platform/testing/bridgeRegistry.ts`
- `src/shell/shell.css`
- `src/shell/{navigation.test.ts,bootstrap.test.tsx,SplashScreen.test.tsx,Shell.test.tsx}`
- `src/platform/testing/bridgeRegistry.test.ts`

#### Success Criteria

- [X] Reload always lands on splash; there is no route that opens the parent area directly
- [X] Parent area opens only after in-memory unlock
- [X] Game navigation refuses disabled/unknown games
- [X] Every navigation cancels narration and guide timers
- [X] First boot (`seeded: false`) seeds all valid discovered games and persists `seeded: true`; later games default disabled
- [X] An all-disabled stored profile (`enabledGameIds: []`, `seeded: true`) boots with every game still disabled — no reseed
- [X] Blocked storage boots in memory with a warning, never a blank screen
- [X] Persistent storage is requested once and its granted/denied/unsupported result is recorded without blocking boot
- [X] The five-tab parent contract is frozen (Games, Language, Audio, Progress, About) and the ParentSlot placeholder forwards it
- [X] Splash tap unlocks audio and voices once and enters the hub
- [X] One shared `GuideOverlay` is mounted at shell level, so the replay bubble is present on splash, hub, game, and parent screens
- [X] `Shell.tsx` compiles against the three slot placeholders and renders each screen through its slot; no import points at a screen module built by a later step
- [X] `bridgeRegistry` is a no-op outside `VITE_E2E=1` and uses a registered provider/installer inside it
- [X] `npm test src/shell src/platform/testing` passes

#### Subtasks

- [X] Implement the guarded screen store in `src/shell/store.ts`
- [X] Implement transition helpers with narration/guide/audio cancellation in `src/shell/navigation.ts`
- [X] Implement bootstrap hydration, migration, `seeded`-gated seeding, persistence request/result, registry discovery, and `installBridgeIfEnabled()` in `src/shell/AppProviders.tsx`
- [X] Implement `src/shell/Shell.tsx`, the `data-screen-root` wrapper, the single shell-level `GuideOverlay` mount, and the error fallback
- [X] Create the three slot placeholders in `src/shell/screens/{HubSlot,GameSlot,ParentSlot}.tsx`
- [X] Create `src/shell/parent/parentTabs.ts` with the frozen five-tab contract
- [X] Implement `src/platform/testing/bridgeRegistry.ts` with flag-gated provider/installer access
- [X] Implement `src/shell/SplashScreen.tsx` with the tap-to-play gesture
- [X] Write `src/shell/shell.css`
- [X] Write `navigation.test.ts`, `bootstrap.test.tsx`, `SplashScreen.test.tsx`, `Shell.test.tsx`, `parentTabs.test.ts`, and `bridgeRegistry.test.ts`
- [X] Run `npm run typecheck` and `npm test src/shell src/platform/testing`

#### Implementation Notes

- **Decomposition for the 200-line rule:** boot orchestration lives in `src/shell/boot.ts`; stored-record reading/migration/hydration lives in `src/shell/hydration.ts`; `AppProviders.tsx` owns provider composition and the memoized boot effect. The top-level render fallback is `src/shell/ShellFallback.tsx` (`ShellErrorBoundary`), distinct from step 17's per-game `GameErrorBoundary`.
- **`main.tsx` wiring:** the step-01 boot placeholder now renders `<StrictMode><AppProviders><Shell /></AppProviders></StrictMode>`. This is the step where the shell becomes the live app; step 20 adds the flag-guarded `registerBridge()` call before the same render.
- **`requestParentGate` semantics:** it is the hub gear's intent hook and is fail-closed (clubhouse only, and only after an in-memory unlock). Step 16's hold/PIN gate calls `unlockParentArea()` and then `navigateToParentArea()`; `goParentArea()` and `requestParentGate()` share the one `parentUnlocked` guard.
- **Slot contract for steps 15/16/17:** `Shell.tsx` renders each slot as `<Slot catalogue={...} enabledGameIds={...} />`, so each replacement screen component must accept `ScreenSlotProps` (`{ catalogue: readonly GameManifest[]; enabledGameIds: readonly string[] }`). `ParentSlot.tsx` must keep the named `ParentGateEntry` export (the hub gear) when step 16 replaces its default export with `ParentArea`. `GameScreen` reads `currentGameId` from the shell store.
- **Boot seeding vs newer schemas:** `hydrateStores()` reports settings and profile warnings separately. Boot seeds only when the profile warning is `null`, so a newer-schema or partially migrated stored profile is never reseeded or overwritten (BR-22); a migration warning also surfaces as `bootWarning: 'storage'` for the parent area.
- **Dev content check:** boot calls `runDevContentCheck` with `manifests` from the registry catalogue, `lexicon: WORD_ENTRIES`, and `contents: []` because the step-09 glob owner exposes manifests only (the shell must not glob game folders itself). Per-game line/step lint runs in the content-lint integration test once the games ship.
- **Extra test files:** `src/shell/AppProviders.test.tsx` (StrictMode boot-once and splash composition) and `src/shell/hydration.test.ts` (v0/newer-schema stored records) were split out to keep every test file within the 200-line rule.
- **Verification:** `npm run lint`, `npm run typecheck`, `npm test src/shell src/platform/testing` (8 files / 60 tests), `npm test` (45 files / 464 tests), and `npm run build` are green.
- **Phase-2 review fix (iteration 1):** the memory-seeding catch in `src/shell/boot.ts` now logs a DEV-only `console.warn` carrying the caught error (behavior unchanged; covered by `bootstrap.test.tsx` "warns in development when memory seeding fails during recovery"). The unused `PARENT_SLOT_CONTRACT` value was deleted from `src/shell/parent/parentTabs.ts` because a repo-wide grep found no consumer outside its own test and no downstream sub-task names it; `PARENT_TABS`, `ParentTabId`, the `ParentSlotContract` type, `isParentTabId`, and every frozen-tab test remain. No existing test titles or assertions changed except the deleted value's own assertions.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Boot imports the registry before storage is ready | Medium | Medium | Strict boot order in AppProviders: backend → migrate → hydrate → seed → discover → ready |
| Risk | Seeding overwrites a parent's stored disable choices | High | High | Seed only when `profile.seeded === false`; the seed sets `seeded: true`; an all-disabled profile round-trip test |
| Risk | A later screen step edits `Shell.tsx` and breaks the other two parallel steps | High | Medium | Fixed slot files: 15/16/17 each replace exactly one slot; `Shell.tsx` is frozen after this step |
| Risk | A slot placeholder survives into Phase 4 review | High | Medium | Phase 4 exit check greps for `data-screen-placeholder`; each screen step has a replace-slot subtask |
| Risk | The bridge registry or bridge module leaks into the production bundle | High | Low | Both registry getters are flag-gated; the concrete `bridge.ts` is only dynamically imported under `VITE_E2E === '1'` by step 20; step 22 audits the build |
| Risk | Parent gate reachable through browser back/direct URL | High | High | No router; parent only renders with in-memory unlock; reload returns to splash; E2E verifies |
| Risk | StrictMode double boot duplicates hydration | Medium | Medium | Idempotent boot function + cancellation flag; test double-invoke |
| Risk | Voice warm-up outside a gesture is blocked | Medium | Medium | Call inside the splash tap handler only |
| Risk | Registry discovery includes fixtures in production | High | Medium | Production glob `[!_]*`; build-output audit in step 22 |
| Risk | A later step adds a sixth tab or reorders tabs without updating the contract | High | Medium | `parentTabs.test.ts` pins the five IDs/order; steps 16 and 30 consume the constant instead of literals |
| Risk | `navigator.storage.persist()` prompts or rejects during boot | Medium | Medium | Best-effort call after backend open; result recorded, never blocking; denied/unsupported shows as a later parent warning |
| Risk | Persistence request happens before a user gesture and is auto-denied on some browsers | Low | Medium | Record the result rather than asserting success; the About tab can re-request and shows the backup path |