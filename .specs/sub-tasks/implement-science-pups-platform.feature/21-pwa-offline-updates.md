# Step 21: PWA Offline and Parent-Gated Updates

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 6
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `01-scaffold-toolchain`, `04-original-assets`, `14-shell-splash`, `16-parent-gate-area`
**Parallel with:** `20-test-bridge-fixtures`
**Note:** None

**Goal:** Make the app installable and fully playable offline after the first load by precaching the shell, hub, both game chunks and all assets, while updates stay in prompt mode and are applied only by an explicit parent confirmation, never during play. Expose the running version, update availability, and a non-forcing staleness policy so the About tab can show the parent what is running and what is waiting (BR-18, BR-22; CK-25, CK-54; design §14.8).

Implement:
- `src/platform/pwa/usePwaUpdate.ts`:
  - Wrap `useRegisterSW` from `virtual:pwa-register/react` (mockable in Vitest).
  - Write `needRefresh` into the shell store (the same field the test bridge can set).
  - Expose `applyUpdate()` which calls `updateServiceWorker(true)` only when invoked by the parent UI; no auto-update, no `skipWaiting`/`clientsClaim`.
  - Expose `offlineReady`, `swState` (`unsupported | registering | waiting | active`), `runningVersion` (from `readBuildStamp()`, never fetched), and `availableSince` (the local timestamp when `needRefresh` first became true).
  - `getUpdatePolicy({ needRefresh, availableSince, now })` returns `{ waiting: boolean, daysAvailable: number, severity: 'normal' | 'recommended' }`. It is advisory only: every update, including a critical fix described in the release notes, still requires parent confirmation, and there is no forced or mid-play apply.
  - Persist `settings:lastUpdateCheckAt` when a registration check completes; diagnostics can show it. No network call is made by this module beyond the service worker's own update check.
- `src/platform/pwa/PwaUpdateStatus.tsx`:
  - The actionable update UI for the **About** tab: running version, update availability, available-since/staleness line, and an apply control (96 px+) plus a decline/close path. Renders only inside the parent area.
  - A separate non-interactive `UpdateAvailableBanner.tsx` may render in the parent Games tab (text only, no apply control). No update UI may render in `GameScreen`, `HubScreen`, or `SplashScreen`.
- Verify/finalize the VitePWA configuration from step 01:
  - `registerType: 'prompt'`, `skipWaiting: false`, `clientsClaim: false`.
  - Manifest: name/short_name, `start_url: '/'`, `scope: '/'`, `display: 'standalone'`, `orientation: 'any'`, theme/background colors, 192/512/maskable/apple icons.
  - Workbox: `globPatterns` include `js/css/html/svg/png/webp/mp3/ogg/wav/json/webmanifest`; `maximumFileSizeToCacheInBytes: 6 * 1024 * 1024`; `cleanupOutdatedCaches: true`; `navigateFallback: 'index.html'`.
  - Ensure lazy game chunks are included in the precache (they are emitted JS).
  - Keep the production and E2E build outputs separate (`dist` vs `dist-e2e`); this step must not merge them or make `build:e2e` write `dist/`, because step 22's build-output audit runs after this step and must read the final, unambiguous config.
- Add `src/platform/pwa/pwaManifest.test.ts`:
  - Read the VitePWA manifest config (export a `pwaOptions` object from a separate module so it is testable) and assert start_url/scope/display/orientation and icon sizes.
  - Assert every icon file exists and is a valid PNG of the declared size.
  - Assert `registerType: 'prompt'`, `skipWaiting: false`, `clientsClaim: false`, and the 6 MiB limit.
- Add `src/platform/pwa/updateGating.test.tsx`:
  - `PwaUpdateStatus` renders only inside the parent area; the Games banner is non-interactive (no apply control).
  - `applyUpdate` is not called on mount, on game entry, or on hub navigation.
  - Clicking apply calls `updateServiceWorker(true)` once; declining leaves `needRefresh` true and the running version unchanged.
  - No update UI renders while a game is mounted.
- Add `src/platform/pwa/updatePolicy.test.ts`:
  - `getUpdatePolicy` returns `normal` under the staleness threshold and `recommended` at/over it (BVA at threshold−1/threshold/threshold+1 days); `waiting: false` yields `daysAvailable: 0`.
  - Severity never triggers an apply; the module performs no fetch; `runningVersion` is read from the build stamp.
- Add `src/platform/pwa/PwaUpdateStatus.test.tsx`:
  - Shows the running version and the update indicator; apply is parent-triggered exactly once; decline keeps the current version; no network call.
  - The Games-tab banner has no apply control.

#### Expected Output

- `src/platform/pwa/usePwaUpdate.ts`
- `src/platform/pwa/PwaUpdateStatus.tsx`, `src/platform/pwa/UpdateAvailableBanner.tsx`
- `src/platform/pwa/pwaOptions.ts` (testable exported config, imported by `vite.config.ts`)
- `src/platform/pwa/{pwaManifest,updateGating,updatePolicy}.test.ts(x)` and `PwaUpdateStatus.test.tsx`

#### Delivered Files

- `src/platform/pwa/usePwaUpdate.ts` — registration wrapper, shell-store mirror, `runningVersion`, `swState`, `availableSince`, `getUpdatePolicy`, parent-only `applyUpdate`.
- `src/platform/pwa/PwaUpdateProvider.tsx` — mounts the one registration at the app root and publishes the state to the About status.
- `src/platform/pwa/PwaUpdateStatus.tsx` — About-only running version, waiting indicator, available-since/staleness line, apply, decline, and apply-failure line.
- `src/platform/pwa/UpdateAvailableBanner.tsx` — non-interactive Games-tab banner reading the shared shell-store flag.
- `src/platform/pwa/pwaOptions.ts`, `src/platform/pwa/pwa.css`, and the four required test files.
- `src/test/pwaRegisterStub.ts` — controllable Vitest stand-in for `virtual:pwa-register/react`, wired through a `vitest.config.ts` alias.
- Composed into `AboutTab.tsx` (Version body), `GamesTab.tsx` (banner mount), and `AppProviders.tsx` (provider). `ui-strings.ts` gained the bilingual update copy.

#### Implementation Notes

- **Banner mount ownership resolved.** The Shared Ownership Map left the optional Games-tab mount unowned; step 21 now owns it. `GamesTab.tsx` mounts `UpdateAvailableBanner`, which renders only while `needRefresh` is true and contains no control.
- **Staleness threshold.** The sub-task fixes the BVA boundaries but not the number of days; the constant `UPDATE_STALENESS_THRESHOLD_DAYS = 7` is exported and documented as advisory-only. BVA tests cover 6/7/8 days and the sub-day boundary.
- **Virtual module in Vitest.** `vi.mock('virtual:pwa-register/react')` cannot resolve an unregistered virtual module, so `vitest.config.ts` aliases it to `src/test/pwaRegisterStub.ts`. Production still imports the real module (verified in the build: the bundle registers `sw.js` through `workbox-window`).
- **Precache verified against the production build.** `dist/sw.js` has 64 entries: shell (`index.html`, main JS, CSS), the hub chunk (`ClubhouseGame`), both lazy game chunks (`volcano`, `teach-cog`), Phaser, `workbox-window`, all 50 public SVGs, and the five icon files. `includeManifestIcons: false` avoids a second copy of the manifest icons. `npm run build:e2e` emits 67 entries in `dist-e2e/` and leaves `dist/sw.js` byte-identical (hash checked).
- **AboutTab test updated.** Step 16's test asserted all five About bodies were empty; step 21 owns Version, so the test now asserts the Version body holds the update status and the other four stay empty for steps 29/30. The five headings and their order are unchanged.
- **Update copy is bilingual.** New keys were appended to the shared `ui-strings.ts` table (no inline literals), and `PwaUpdateStatus` uses `BilingualText` for every line.
- **Failed update-check metadata writes are DEV-logged.** `recordUpdateCheck` warns with the caught error only when `import.meta.env.DEV`; production stays silent, the in-memory timestamp still updates, and registration continues (`updateCheckLogging.test.tsx` covers both).

#### Success Criteria

- [X] The precache covers shell, hub, both game chunks, icons and public assets
- [X] `npm run build` writes `dist/` and `npm run build:e2e` writes `dist-e2e/`; the config never shares one output directory between the two Playwright servers
- [X] The web app manifest satisfies installability (start_url, scope, display, 192/512 icons)
- [X] Updates use prompt mode; nothing applies automatically, including a `recommended` staleness policy
- [X] The actionable update status renders only in About inside the parent area; the Games banner is non-interactive; neither renders during play
- [X] Parent confirmation calls `updateServiceWorker(true)` exactly once; declining keeps the current version
- [X] The running version comes from the build stamp and is displayed to the parent
- [X] `availableSince` and the staleness severity are computed locally, with no network call
- [X] Icon files are real PNGs at the declared sizes
- [X] `npm test src/platform/pwa` passes

#### Subtasks

- [X] Implement `src/platform/pwa/usePwaUpdate.ts` with the shell-store flag, parent-only apply, `runningVersion`, `swState`, `availableSince`, and `getUpdatePolicy`
- [X] Implement `src/platform/pwa/PwaUpdateStatus.tsx` (About, actionable) and `UpdateAvailableBanner.tsx` (Games, non-interactive)
- [X] Extract the testable `pwaOptions` config and wire it into `vite.config.ts`, preserving the separate `dist`/`dist-e2e` outputs
- [X] Write `pwaManifest.test.ts` (manifest fields, icons, prompt mode, size limit)
- [X] Write `updateGating.test.tsx`, `updatePolicy.test.ts`, and `PwaUpdateStatus.test.tsx`
- [X] Run `npm run typecheck`, `npm run build`, and `npm test src/platform/pwa`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Workbox misses lazy game chunks or public assets | High | Medium | `globPatterns` include all emitted types; step 22 build-output test asserts precache entries; offline E2E in step 25 |
| Risk | `virtual:pwa-register/react` breaks Vitest | Medium | High | Mock the virtual module in the unit test; only the production build imports the real module |
| Risk | Update applies mid-play | High | Medium | No auto-update; actionable status only in About; never mounted in GameScreen; gating test |
| Risk | A `recommended` staleness policy is implemented as a forced update | High | Medium | `getUpdatePolicy` is advisory only; the apply path remains the parent button; test asserts severity never calls `applyUpdate` |
| Risk | Running version is fetched to detect updates | High | Medium | The service worker performs the only update check; the version string comes from the build stamp |
| Risk | `clientsClaim: false` means the first reload is uncontrolled | Medium | High | Documented offline sequence: load → SW ready → reload → controller → offline; E2E follows it |
| Risk | `base: './'` breaks scope/start_url | High | Low | Keep `base: '/'`; assert start_url/scope |
| Risk | Icons still placeholders | Medium | Medium | Step 04 ships real PNGs; manifest test validates dimensions |
| Risk | Update E2E requires a second deployment | Medium | High | Test hook `setNeedRefresh` + gating contract; real update remains a manual check (documented) |
| Risk | This step and step 22 both build while another writer holds `dist/` | High | Medium | Separate `dist`/`dist-e2e`; step 22 depends on this step and builds into its own `dist-audit`; no shared output directory |
| Risk | The PWA config change lands after step 22 already audited | High | Medium | Step 22 lists this step as a dependency and runs in the following wave |