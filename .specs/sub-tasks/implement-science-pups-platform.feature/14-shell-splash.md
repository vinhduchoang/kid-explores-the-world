# Step 14: Shell, Navigation, Bootstrap and Splash

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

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

- [ ] Reload always lands on splash; there is no route that opens the parent area directly
- [ ] Parent area opens only after in-memory unlock
- [ ] Game navigation refuses disabled/unknown games
- [ ] Every navigation cancels narration and guide timers
- [ ] First boot (`seeded: false`) seeds all valid discovered games and persists `seeded: true`; later games default disabled
- [ ] An all-disabled stored profile (`enabledGameIds: []`, `seeded: true`) boots with every game still disabled — no reseed
- [ ] Blocked storage boots in memory with a warning, never a blank screen
- [ ] Persistent storage is requested once and its granted/denied/unsupported result is recorded without blocking boot
- [ ] The five-tab parent contract is frozen (Games, Language, Audio, Progress, About) and the ParentSlot placeholder forwards it
- [ ] Splash tap unlocks audio and voices once and enters the hub
- [ ] One shared `GuideOverlay` is mounted at shell level, so the replay bubble is present on splash, hub, game, and parent screens
- [ ] `Shell.tsx` compiles against the three slot placeholders and renders each screen through its slot; no import points at a screen module built by a later step
- [ ] `bridgeRegistry` is a no-op outside `VITE_E2E=1` and uses a registered provider/installer inside it
- [ ] `npm test src/shell src/platform/testing` passes

#### Subtasks

- [ ] Implement the guarded screen store in `src/shell/store.ts`
- [ ] Implement transition helpers with narration/guide/audio cancellation in `src/shell/navigation.ts`
- [ ] Implement bootstrap hydration, migration, `seeded`-gated seeding, persistence request/result, registry discovery, and `installBridgeIfEnabled()` in `src/shell/AppProviders.tsx`
- [ ] Implement `src/shell/Shell.tsx`, the `data-screen-root` wrapper, the single shell-level `GuideOverlay` mount, and the error fallback
- [ ] Create the three slot placeholders in `src/shell/screens/{HubSlot,GameSlot,ParentSlot}.tsx`
- [ ] Create `src/shell/parent/parentTabs.ts` with the frozen five-tab contract
- [ ] Implement `src/platform/testing/bridgeRegistry.ts` with flag-gated provider/installer access
- [ ] Implement `src/shell/SplashScreen.tsx` with the tap-to-play gesture
- [ ] Write `src/shell/shell.css`
- [ ] Write `navigation.test.ts`, `bootstrap.test.tsx`, `SplashScreen.test.tsx`, `Shell.test.tsx`, `parentTabs.test.ts`, and `bridgeRegistry.test.ts`
- [ ] Run `npm run typecheck` and `npm test src/shell src/platform/testing`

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