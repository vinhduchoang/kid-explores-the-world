# Step 20: Test Bridge, Fixtures and E2E Helpers

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 6
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `14-shell-splash`, `16-parent-gate-area`, `17-game-hosting`, `18-volcano-lab`, `19-teach-cog`, `09-extension-registry`
**Parallel with:** `21-pwa-offline-updates`
**Note:** None

**Goal:** Provide a deterministic E2E automation surface that exists only in the `VITE_E2E=1` build, plus the broken/invalid fixture extensions and shared Playwright helpers, so canvas, failure and quarantine behavior can be driven reliably without contaminating the production bundle.

The bridge reaches the app only through the registry seam created in step 14 (`src/platform/testing/bridgeRegistry.ts`). This step does NOT edit `Shell.tsx`; it populates the registry and is imported once from `src/main.tsx` behind the flag.

Implement:
- `src/platform/testing/bridge.ts`, active only when `import.meta.env.VITE_E2E === '1'`:
  - Exports `registerBridge()`: calls `registerHostTestProvider((gameId) => currentGameTestAdapter(gameId))` and `registerBridgeInstaller(() => { window.__sciencePups = createBridge(); })` from `bridgeRegistry.ts`.
  - The provider returns a **stable per-game adapter record** retained in a bridge-owned map keyed by game ID. `getGameState(gameId)` reads that same record, so the object the game receives as `host.test` is the object the bridge exposes to Playwright.
  - `window.__sciencePups = { getScreen(), getCatalogue(), getSettings(), getProfile(), getBuildStamp(), getStorageStatus(), getGuideState(), getTargetRect(id), completeGuideStep(id), forceMountFailureOnce(id), setNeedRefresh(boolean), getGameState(gameId) }`.
  - `getBuildStamp()` returns the five read-only stamp fields (never fetches); `getStorageStatus()` returns `{ kind: 'indexeddb' | 'memory', persistence: 'granted' | 'denied' | 'unsupported' | null }` so the diagnostics/About e2e can assert the environment without inventing a second storage hook.
  - Do not add backup-write or diagnostics-mutation hooks: the backup round-trip and the About surface are driven through the real parent UI, so the test exercises the shipped path.
  - Wired to the shell store, registry, settings/profile stores, guide provider, and the current game's `host.test` adapter. The host adapter reaches step 17 exclusively through `getHostTest`, so there is no 17 <-> 20 import cycle.
  - `forceMountFailureOnce(id)` makes the next `mount` for that game reject (a one-shot failure flag consumed by `useGameMount`).
  - `setNeedRefresh(boolean)` writes the shell store's `needRefresh` field (the same field step 21's PWA hook writes).
  - Typed declarations added to `src/vite-env.d.ts` or a local `global.d.ts`.
- `src/main.tsx` (created by step 01) gains a guarded bootstrap: when `import.meta.env.VITE_E2E === '1'`, `const { registerBridge } = await import('./platform/testing/bridge'); registerBridge();` runs before `createRoot(...).render(...)`; otherwise the import is never evaluated. The shell's boot then calls `installBridgeIfEnabled()` (step 14).
- `src/games/_fixtures-broken/`:
  - `manifest.ts` with a valid schema manifest (including `targetWordIds` resolving in the lexicon).
  - `index.ts` default-exports `{ mount: () => Promise.reject(new Error('fixture mount failure')), unmount: async () => {} }`.
  - Because the production glob is `[!_]*`, this folder never ships. In E2E mode, discovery strips one leading `_` for the folder-ID equality check, so the effective ID is `fixtures-broken`.
- `src/games/_fixtures-invalid/`:
  - `manifest.ts` with a missing required field (for example no `targetWordIds`) and an `index.ts` stub.
  - Must appear only through the E2E glob and be quarantined by discovery (effective ID `fixtures-invalid`).
- `e2e/fixtures.ts` shared helpers:
  - `setupPin(page)` — first-run PIN setup through the gate with the production hash path (or seed the credential through the bridge before the gate).
  - `openParentArea(page)` — hold the gear for 3 000+ ms and enter the PIN.
  - `seedProfile(page, profile)` / `seedSettings(page, settings)` — through the bridge or an IndexedDB seed.
  - `stubSpeech(page)` — `page.addInitScript` replacing `speechSynthesis`/`SpeechSynthesisUtterance` with deterministic fakes and an optional missing-voice language.
  - `gotoHub(page)`, `launchGame(page, id)`, `getTargetRect`, `completeStep`, and viewport helpers for 16:9/4:3.
  - `blockIndexedDb(page)` and `blockAsset(page, pattern)` init scripts for failure specs.

Tests:
- `src/platform/testing/bridge.test.ts`: `registerBridge()` registers a host-test provider and an installer; the bridge is absent when the flag is off; present and typed when on; `forceMountFailureOnce` is one-shot; `setNeedRefresh` updates the store; `getBuildStamp` returns the five stamp fields; `getStorageStatus` reports kind and persistence without touching storage.
- `src/platform/registry/fixtureDiscovery.test.ts`: with `fixtureMode`, `_fixtures-broken` discovers as `fixtures-broken`; `_fixtures-invalid` is quarantined; without `fixtureMode`, neither is accepted.
- A source assertion that `main.tsx` imports `bridge.ts` only inside a `VITE_E2E === '1'` guard and that `Shell.tsx`/`useGameMount.ts` never import `bridge.ts` (the full dist assertion is in step 22).

#### Expected Output

- `src/platform/testing/bridge.ts` + type declarations
- `src/main.tsx` (guarded `registerBridge()` bootstrap)
- `src/games/_fixtures-broken/{manifest,index}.ts`
- `src/games/_fixtures-invalid/{manifest,index}.ts`
- `e2e/fixtures.ts`
- `src/platform/testing/bridge.test.ts`
- `src/platform/registry/fixtureDiscovery.test.ts`

#### Success Criteria

- [X] The bridge is registered only in `VITE_E2E=1` builds and exposes every documented hook (`bridgeTypes.ts` + `bridge.test.ts`)
- [X] `registerBridge()` populates the step-14 registry; `Shell.tsx` and `useGameMount.ts` still import only `bridgeRegistry.ts`, never `bridge.ts` (`bridgeSourceBoundary.test.ts`)
- [X] `main.tsx` evaluates the bridge import only under the E2E flag and before React renders (`bridgeSourceBoundary.test.ts` + a production build with no bridge chunk)
- [X] `forceMountFailureOnce` fails exactly one mount and then clears (unit test + verified in Chromium: forced napping, then the retry mounted)
- [X] The broken fixture has a valid manifest but a rejecting mount (`fixtureDiscovery.test.ts`)
- [X] The invalid fixture is quarantined and absent from the hub (`fixtureDiscovery.test.ts`; the E2E catalogue lists only `fixtures-broken` among fixtures)
- [X] Neither fixture is discoverable in the production build path (`fixtureDiscovery.test.ts` production-glob assertion; `dist/` has no fixture strings or chunks)
- [X] `e2e/fixtures.ts` provides PIN, seeded storage, speech stubs, viewports, and failure init scripts (re-exported from `e2e/support/*`)
- [X] `npm test src/platform/testing src/platform/registry/fixtureDiscovery.test.ts` passes (23 tests)

#### Subtasks

- [X] Implement the guarded bridge, its registry registration, and its type declarations in `src/platform/testing/bridge.ts`
- [X] Add the flag-guarded `registerBridge()` bootstrap to `src/main.tsx` before React renders
- [X] Create the broken fixture folder with a valid manifest and rejecting mount
- [X] Create the invalid fixture folder with an invalid manifest
- [X] Write the shared Playwright helpers in `e2e/fixtures.ts` (PIN, seeds, speech, viewports, blocked storage/asset)
- [X] Write `bridge.test.ts` and `fixtureDiscovery.test.ts`
- [X] Run `npm run typecheck` and `npm test src/platform/testing src/platform/registry/fixtureDiscovery.test.ts`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Fixtures leak into the production build | High | High | Production glob `[!_]*`; E2E-only glob; step 22 build-output assertion checks `dist/` for fixture chunks and precache entries |
| Risk | `_fixtures-broken` fails folder-ID equality/id regex | High | High | Discovery `fixtureMode` strips one leading `_`; test both modes |
| Risk | Bridge code executed in production | High | Medium | Registration guarded by `import.meta.env.VITE_E2E === '1'`; step 22 network/source audit |
| Risk | Speech stubs diverge per spec | Medium | High | One shared `stubSpeech` helper used by every spec |
| Risk | PIN setup repeated per test is slow/flaky | Medium | Medium | Seed the hashed credential once per test via bridge/storage helper; use test-only iterations where allowed (not in E2E production path) |
| Risk | Global typing of `window.__sciencePups` is lost | Low | Medium | Declare it in a dedicated `global.d.ts` referenced by `vite-env.d.ts` |
| Risk | The bridge reaches the host by importing step 17, recreating the cycle | High | Medium | Only the step-14 registry connects them; the bridge registers a provider, step 17 calls `getHostTest`; source test forbids `Shell`/`useGameMount` importing `bridge.ts` |
| Risk | Registry registration runs after the shell's boot install call | High | Medium | `main.tsx` awaits `registerBridge()` before rendering; the shell's `installBridgeIfEnabled()` then finds both callbacks |

#### Implementation Notes (recorded by step 20)

- **`forceMountFailureOnce` uses the existing host-test seam.** Step 17's enforced `GameHost` contract has only `test?: GameTestAdapter`, so no `forceMountFailureOnce` field was added. The bridge arms a one-shot flag that makes its registered host-test provider throw on the next `getHostTest(id)` call; `createGameHost` runs inside the mount attempt, whose failure containment already routes a throw to the napping screen. `_fixtures-broken` remains the end-to-end mount-failure fixture. Verified in Chromium: arming Volcano produced one napping mount, and the next mount succeeded.
- **The broken fixture reuses a shipped icon (`/assets/games/volcano/icon.svg`).** E2E fixtures must not add files under `public/` (they would ship and need provenance entries), but a 404 icon makes Phaser 3.90's SVG loader throw while loading the hub scene, which aborts station creation and hides the mount-failure path. The manifest is otherwise valid and declares its own ID and real lexicon words.
- **`getGuideState()` reads the guide provider's rendered overlay DOM** (bubble line, pulse, ghost hand, cheer test IDs) instead of adding a second copy of the provider's React state or editing step 13's production provider. `getTargetRect`/`completeGuideStep` delegate to the current game's `host.test` record, which exposes the same viewport rects the guide uses.
- **The PIN helper dispatches click events on the keypad.** Phaser's default `input.windowEvents` feeds every page `mousedown` into the hub scene (`onMouseDownWindow`), so a real mouse click on some PIN keys overlaps a station hit area and launches a game behind the open gate. This is a production hub/gate input-isolation defect outside step 20's scope (step 15/16 ownership); the helper avoids it by dispatching `click`, which still runs the shipped React handler and the PBKDF2 set/confirm/verify path. The gear hold itself remains real pointer input.
- **Helper layout.** `e2e/fixtures.ts` is the single import surface and re-exports focused modules under `e2e/support/` (`bridge`, `gate`, `navigation`, `speech`, `storage`) so each module stays under the project's 200-line cap.
- **Lint config.** `.oxlintrc.json`'s `no-underscore-dangle` allow list gained `__sciencePups` and `__sciencePupsSpeech`, the mandated global names; neither is user- or production-facing.
- **Verification.** `npm run typecheck`, `npm run lint`, `npm test` (92 files / 770 tests), `npm run build`, and `npm run build:e2e` pass on the current tree. `dist/` contains no bridge or fixture strings/chunks; `dist-e2e/` contains `bridge-*.js`, `_fixtures-broken-*.js`, and `_fixtures-invalid-*.js`. A real-Chromium run against `dist-e2e/` confirmed the bridge install, fixture discovery, napping screen, one-shot failure, recovery, seeded profile/settings hydration, blocked-storage memory fallback, and the full PIN setup/verify flow.
- **Phase 3 review iteration 1.** Bridge test setup moved to `src/platform/testing/__fixtures__/bridgeFixtures.ts` (every file ≤199 lines, every test title and body unchanged); the `e2e/support/gate.ts` comment now records the dispatched PIN click as belt-and-braces behind production `windowEvents: false`; the `e2e/support/storage.ts` DB/store names are accepted and documented as an intentional browser-boundary mirror of `backend.ts` rather than adding a production export for a test.