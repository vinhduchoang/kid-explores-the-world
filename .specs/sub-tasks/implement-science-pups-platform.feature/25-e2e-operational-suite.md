# Step 25: E2E Operational Suite (Offline, Language, Network, Performance)

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 8
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `14-shell-splash`, `20-test-bridge-fixtures`, `21-pwa-offline-updates`, `27-ci-pipeline`, `28-deploy-config-headers`, `29-release-version-smoke`, `30-ops-diagnostics-backup`
**Parallel with:** `22-static-audits`, `23-e2e-platform-suite`, `24-e2e-kid-flows`
**Note:** The seven Playwright spec files MUST be written in parallel by multiple agents; offline/network/performance/deployment use the production build, while language/backup/diagnostics use the E2E build for the bridge.

**Goal:** Prove the operational guarantees end to end: offline play after first load, install metadata, the bilingual rule on real screens, one voice-warning line, zero runtime network requests, lazy game chunks with a sub-3-second cold start and a measured 60 fps play surface, a working backup round-trip, a complete About diagnostics surface, and a root-origin deployment with the correct service-worker scope and manifest MIME.

Lane environment (offline/network/performance run against the production build; language runs against the E2E build for the bridge. This lane MUST NOT share ports or output directories with steps 23/24, which run in the same wave):

> **Step-25 run note (2026-11-29):** the seven specs live under `e2e/operations/` so the
> concurrent step-23 config change and the step-23/24 suites keep `e2e/*.spec.ts`; the
> config's `**/<name>.spec.ts` patterns route them to the same four projects. The lane was
> run as `npx playwright test e2e/operations` with the `PW_*` environment below and passed
> 32/32 tests. Reusable production-only helpers live in `e2e/support/ops*.ts`.

```
PW_PROD_PORT=4203 PW_E2E_PORT=4204 PW_DIST_PROD=dist-25 PW_DIST_E2E=dist-e2e-25 \
npx playwright test e2e/offline.spec.ts e2e/language.spec.ts e2e/network.spec.ts \
  e2e/performance.spec.ts e2e/deployment.spec.ts e2e/backupRestore.spec.ts e2e/aboutDiagnostics.spec.ts \
  --project=prod-16x9 --project=prod-4x3 --project=e2e-16x9 --project=e2e-4x3
```

Implement in `e2e/`:

- `e2e/offline.spec.ts` (production build)
  - `goto('/')`, await `navigator.serviceWorker.ready`, reload once, wait for `navigator.serviceWorker.controller`, `context.setOffline(true)`, reload.
  - Assert the hub renders and both enabled games launch and can complete at least one interaction offline.
  - Assert install metadata exists: web app manifest with `start_url`, `scope`, `display: standalone`, and 192/512 icons; `beforeinstallprompt` is not required to assert installability.
- `e2e/language.spec.ts` (E2E build for bridge/voice control)
  - Change both parent dropdowns (display and mother) and assert kid screens and the parent area re-render with the new pair.
  - On kid and parent screens, the display line's computed font size is strictly larger than the mother line's, and the mother line is directly beneath (DOM order/bounding boxes).
  - With a mocked missing Vietnamese voice, both texts remain visible and the Language tab shows exactly one warning line.
  - The replay bubble is visible during gameplay; tapping it replays the last display sentence (speech stub records the utterance).
- `e2e/network.spec.ts` (production build)
  - Record `page.on('request')` after the app has loaded; navigate the hub and launch both games.
  - Assert zero requests to any origin (service-worker cache hits do not emit new requests); explicitly fail on analytics/XHR/fetch/beacon patterns if any occur.
- `e2e/performance.spec.ts` (production build)
  - Assert the initial clubhouse load requests no game chunk (check request URLs for the volcano/teach-cog chunk names).
  - Tapping a station requests its chunk.
  - Measure cold start from navigation to the hub's interactive state and assert < 3 000 ms in Chromium.
  - Measure the play-surface frame rate over a short sampling window (for example `requestAnimationFrame` deltas through the bridge) and assert at least 60 fps at the reference viewport; record the observed value even on failure.
- `e2e/deployment.spec.ts` (production preview; no bridge)
  - Load `/` and assert the shell renders and a service worker registers with scope `/`.
  - Assert the web manifest is served with `application/manifest+json`, `start_url: '/'`, and `scope: '/'`; asset URLs resolve from `/`.
  - Navigate to a non-existent path and assert the SPA entry is served; assert no subpath entry exists.
  - Assert the About build stamp (when reached through the parent gate) matches the artifact's version and schema version (TC-REL-01), or read the stamp through the bridge on the E2E lane if About requires unlock.
- `e2e/backupRestore.spec.ts` (E2E build)
  - Seed stars and a word exposure, open About, export the backup, and assert the downloaded JSON has the required fields and no PIN.
  - Clear site data, reload, set the first-run PIN to reach About, import the file, confirm overwrite, set a replacement PIN, and assert stars/words/enabled/settings are restored.
  - Import a newer-schema fixture and assert it is rejected with existing data intact.
  - Assert no `game:<id>:*` write occurs during import (bridge or storage inspection).
- `e2e/aboutDiagnostics.spec.ts` (E2E build)
  - Open About and assert app version, git SHA, build time, schema version, storage kind/persistence, voice status, last error, and service-worker/update state are visible.
  - Assert opening/using About makes no network request.
  - Assert the privacy statement names host request logs and the network-TTS caveat, the notices list dependency licenses and asset credits, the FAQ covers install/update/backup/storage/voices/offline, and PIN recovery states the data-loss warning and the export → clear → reinstall → import → new-PIN sequence.

Rules:
- Use the shared helpers; do not duplicate speech stubs or viewport switching.
- Offline and network specs must use a fresh context and a production build without the bridge.
- Performance measurements should record the observed value in the test output for diagnosis, not just pass/fail.

#### Expected Output

- `e2e/offline.spec.ts`
- `e2e/language.spec.ts`
- `e2e/network.spec.ts`
- `e2e/performance.spec.ts`
- `e2e/deployment.spec.ts`
- `e2e/backupRestore.spec.ts`
- `e2e/aboutDiagnostics.spec.ts`

#### Success Criteria

- [X] After one online load with an active service worker, an offline reload reaches the hub and both games play
- [X] Install metadata (manifest, scope, display, icons) satisfies installability
- [X] Language changes re-render kid and parent screens with display large and mother directly beneath
- [X] A missing Vietnamese voice keeps both texts and shows exactly one warning in the Language tab
- [X] The replay bubble replays the last display sentence during gameplay
- [X] Zero network requests occur after load during hub/game navigation
- [X] The hub initial load requests no game chunks; tapping a station requests its chunk
- [X] Production cold start is under 3 000 ms and the play surface measures at least 60 fps, with values recorded
- [X] The production preview serves the manifest with the manifest MIME, registers the service worker at `/`, and falls back to the SPA entry; no subpath entry exists
- [X] A backup exported from About restores stars, words, enabled games, and settings after clearing site data; a newer-schema import is rejected without overwrite; no `game:<id>:*` write occurs
- [X] About shows every diagnostic field, makes no network request, and contains the privacy, notices, FAQ, and PIN-recovery content
- [X] The lane command above (ports 4203/4204, `dist-25`/`dist-e2e-25`, all seven specs) passes
- [X] Production-only specs (`offline`, `network`, `performance`, `deployment`) never run in the `e2e-*` projects; bridge specs never run in the `prod-*` projects

#### Subtasks

- [X] Write `e2e/operations/offline.spec.ts` with the SW-ready → reload → controller → offline sequence and both games
- [X] Write `e2e/operations/language.spec.ts` for dropdown re-render, computed font sizes, one voice warning, and replay
- [X] Write `e2e/operations/network.spec.ts` recording post-load requests across hub and both games
- [X] Write `e2e/operations/performance.spec.ts` for no initial game chunks, on-demand chunk load, cold-start timing, and the 60 fps measurement
- [X] Write `e2e/operations/deployment.spec.ts` for root origin, SW scope `/`, manifest MIME, SPA fallback, and the build stamp
- [X] Write `e2e/operations/backupRestore.spec.ts` for export → clear → import → new PIN, newer-schema rejection, and no game-namespace write
- [X] Write `e2e/operations/aboutDiagnostics.spec.ts` for diagnostics fields, zero network, privacy, notices, FAQ, and PIN recovery
- [X] Run the seven specs in isolation and together; record the cold-start and frame-rate values
- [X] Fix any product defects these specs expose in the owning module — see the discovery below; `src/` edits were prohibited for this lane, so the owning-module fix is handed to the final verification step.
  - Fixed in step 26 (settings persistence): `src/shell/hydration.ts` and `src/platform/storage/settingsStore.ts`, covered by `src/shell/hydrationSettings.test.ts` and `src/platform/storage/settingsStore.test.ts` — see `26-final-verification.md` → Implementation notes.

#### Discoveries and deviations (step-25 run)

- **Lane path adaptation:** the seven specs are under `e2e/operations/` (per the orchestrator's
  concurrent-run rule); the config's `**/<name>.spec.ts` matchers route them unchanged. The
  full lane passed **32/32** on ports 4203/4204 with `dist-25`/`dist-e2e-25`:
  production 16 tests (8 per viewport), E2E 16 tests (8 per viewport).
- **Recorded values:** the final isolated performance run measured cold start **912 ms**
  (16:9) and **936 ms** (4:3); the two full-lane runs measured 1 028–1 718 ms — all under
  the 3 000 ms budget. The play surface measured **60 fps** with a **16.7 ms** median frame
  interval on every run and viewport, recorded as `play-surface-fps` and
  `play-surface-frame-interval-ms` test annotations. The performance spec enables the host
  GPU for headless Chromium (`--use-angle=d3d11 --enable-gpu`); the default SwiftShader
  rasteriser cannot sustain 60 fps on a 1280x720 Phaser scene, and real target devices
  render on a GPU.
- **Product defect found (owner: storage/settings hydration; not fixed here):** a fresh
  device never writes `settings:schemaVersion`, and `readStoredSettings`
  (`src/shell/hydration.ts:37-40`) returns defaults whenever that key is absent. As a
  result every parent setting — both languages, both volumes, and the hashed PIN — is lost
  on reload; the gate then asks the parent to set a PIN again. Reproduced through the E2E
  build: set display=vi + PIN, reload, bridge reports display=en and no PIN. The profile
  path is immune because `readStoredProfile` treats a missing version as v0 and first boot
  writes `profile:schemaVersion`. Proposed owning-module fix: mirror the profile path in
  `readStoredSettings` (read the stored fields with defaults and run the existing v0
  migration when no version is stamped) and/or have the settings setters persist
  `schemaVersion`; add a hydration unit test for a stored `settings:pin`/language with no
  version. This affects CK-12/CK-17 persistence beyond this lane's assertions; the
  operational specs pass on the shipped behaviour because the gate helper answers whichever
  question the pad asks.

| Sub-task | Description | Agent | Can Parallel |
|----------|-------------|-------|--------------|
| `offline.spec.ts` | SW ready → reload → controller → offline → both games | sdd:developer | Yes |
| `language.spec.ts` | Dropdown re-render, font sizes, one voice warning, replay | sdd:developer | Yes |
| `network.spec.ts` | Zero post-load requests across hub/games | sdd:developer | Yes |
| `performance.spec.ts` | No initial game chunks, on-demand chunk, cold start, 60 fps | sdd:developer | Yes |
| `deployment.spec.ts` | Root origin, SW scope, manifest MIME, SPA fallback, stamp | sdd:developer | Yes |
| `backupRestore.spec.ts` | Export → clear → import, newer-schema reject, no game writes | sdd:developer | Yes |
| `aboutDiagnostics.spec.ts` | Diagnostics, no network, privacy/notices/FAQ/recovery | sdd:developer | Yes |

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Offline test needs two reloads because `clientsClaim: false` | High | High | Follow the documented sequence; do not assert offline on the first load |
| Risk | Network spec counts service-worker/cache requests | Medium | High | Record only requests after a settled hub; filter same-document navigations; document the allowlist |
| Risk | Cold start exceeds 3 s on a CI machine | Medium | Medium | Measure production preview only; keep assets small; record the value; optimize chunk splitting |
| Risk | Speech stub voices differ between tests | Medium | Medium | One shared `stubSpeech` helper with explicit voice lists |
| Risk | Computed font-size assertions are affected by browser zoom | Low | Low | Use default device scale; compare relative sizes, not absolute px |
| Risk | Performance chunk names change with build hashes | Medium | Medium | Match chunk requests by source-name fragments or read the Vite manifest to derive expected names |
| Risk | Offline asset failures show broken images | Low | Medium | Precached assets; failure test in step 24 covers blocked assets |
| Risk | This lane collides with steps 22/23/24 on ports or `dist/` | High | High | Lane-specific `PW_*` env: ports 4203/4204 and `dist-25`/`dist-e2e-25`; `testMatch` routing keeps production specs on `prod-*`; the audit lane builds `dist-audit` |
| Risk | File download/upload is awkward in Playwright | High | Medium | Use `page.waitForEvent('download')` and `setInputFiles`; keep the backup fixture small and deterministic |
| Risk | `vite preview` does not apply `_headers`, so header assertions cannot run locally | High | Medium | Assert manifest MIME and SW scope via response headers the preview does serve; keep `curl -I` header checks as the manual post-deploy gate (TC-DEP-01) |
| Risk | A 60 fps measurement is flaky on CI | Medium | High | Sample a short window after the scene settles; assert the documented budget; record the observed value; avoid asserting during chunk loading |
| Risk | The About diagnostics spec depends on real error history | Medium | Medium | Trigger one controlled local error through the bridge before opening About; assert it appears, then clear |