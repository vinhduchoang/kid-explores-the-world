# Step 23: E2E Platform Suite (Gate, Extensions, Persistence, Updates)

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 8
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `07-storage-layer`, `16-parent-gate-area`, `20-test-bridge-fixtures`, `21-pwa-offline-updates`, `29-release-version-smoke`, `30-ops-diagnostics-backup`
**Parallel with:** `22-static-audits`, `24-e2e-kid-flows`, `25-e2e-operational-suite`
**Note:** The four Playwright spec files MUST be written in parallel by multiple agents; each spec is independent and uses the shared `e2e/fixtures.ts` helpers.

**Goal:** Implement the platform-behavior Playwright specs — parent gate BVA and bypass resistance (including the five-tab area and About), extension opt-out/quarantine/napping, persistence and storage fallback, and parent-gated PWA updates with the running version visible — using the E2E build and shared helpers only (CK-4, CK-5, CK-8, CK-17..CK-19, CK-25, CK-39, CK-54).

Lane environment (these specs use the E2E build and MUST NOT share ports or output directories with steps 24/25, which run in the same wave):

```
PW_PROD_PORT=4183 PW_E2E_PORT=4184 PW_DIST_PROD=dist-23 PW_DIST_E2E=dist-e2e-23 \
npx playwright test e2e/parentGate.spec.ts e2e/extensions.spec.ts e2e/persistence.spec.ts e2e/pwaUpdate.spec.ts \
  --project=e2e-16x9 --project=e2e-4x3
```

Implement in `e2e/`:

- `e2e/parentGate.spec.ts`
  - A 2 999 ms gear press does nothing (parent area closed).
  - A 3 000 ms press followed by a wrong PIN leaves the parent area closed and the kid in the clubhouse.
  - A 3-second hold plus the correct PIN opens the parent area.
  - First-run setup sets and confirms a 4-digit PIN; a 3-digit and a 5-digit attempt are rejected.
  - `page.goto('/')` with a direct parent URL (none exists) and browser back after closing cannot open the parent area; reload returns to splash.
  - The unlocked parent area shows exactly five tabs in order (Games, Language, Audio, Progress, About); About opens and shows the running version/build stamp.
  - The About tab and diagnostics produce no network request (record requests while opening it).
- `e2e/extensions.spec.ts`
  - Parent disables Volcano Lab: its station disappears, Teach Cog's station remains and Teach Cog launches; the hub rearranges.
  - Re-enabling Volcano Lab restores the two previously earned stars (seed two stars, disable, re-enable, assert).
  - The broken fixture station launches and shows "this game is napping"; the home button returns to the hub; the other station still launches.
  - The invalid fixture is absent from the hub while valid stations render.
- `e2e/persistence.spec.ts`
  - Earn a Volcano star, reload, and the star is still shown for Volcano.
  - A blocked-IndexedDB context still reaches the clubhouse; the parent area shows the storage warning.
  - Seeded profile stars/enabled IDs survive a reload (bridge is read-only here where possible).
- `e2e/pwaUpdate.spec.ts`
  - `setNeedRefresh(true)` while a game is mounted shows no update UI over the game.
  - The parent Games tab shows only the non-interactive banner; the actionable status is in About.
  - About shows the running version and the update indicator; declining keeps the current version.
  - Confirming applies the update exactly once (`updateServiceWorker` path); no auto-reload mid-play.

Rules:
- Use `e2e/fixtures.ts` helpers for PIN, seeded storage, speech stubs and viewports; never duplicate setup logic.
- Assert behavior/state through the bridge and visible DOM, not snapshots.
- Each spec must be independent and runnable in parallel with the other two suites.

#### Expected Output

- `e2e/parentGate.spec.ts`
- `e2e/extensions.spec.ts`
- `e2e/persistence.spec.ts`
- `e2e/pwaUpdate.spec.ts`

#### Success Criteria

- [X] A 2 999 ms press does nothing; a 3 000 ms press + wrong PIN stays closed; + correct PIN opens
- [X] 3/4/5-digit PIN BVA is covered
- [X] Direct navigation/back/reload cannot open the parent area
- [X] Disabling Volcano removes its station, keeps Teach Cog playable, and preserves data
- [X] Re-enabling restores the earned stars
- [X] The broken fixture shows the napping screen with a working home route and no hub damage
- [X] The invalid fixture is quarantined from the hub
- [X] Stars survive reload; blocked storage reaches the hub and warns the parent
- [X] The parent area has five tabs and About shows the running version with no network request
- [X] Updates never render over a game and apply only after parent confirmation; declining keeps the version
- [X] The lane command above (ports 4183/4184, `dist-23`/`dist-e2e-23`, `--project=e2e-16x9 --project=e2e-4x3`) passes

#### Subtasks

- [X] Write `e2e/parentGate.spec.ts` with hold BVA, PIN BVA, wrong PIN, correct PIN, bypass attempts, five-tab order, About version, and no-network About
- [X] Write `e2e/extensions.spec.ts` with disable/enable, data retention, broken fixture and invalid fixture cases
- [X] Write `e2e/persistence.spec.ts` with star reload and blocked-storage warning
- [X] Write `e2e/pwaUpdate.spec.ts` with mid-play suppression, non-interactive Games banner, About version/indicator, decline, and parent-confirmed apply
- [X] Run the four specs in isolation and then together
- [X] Fix flakiness by using deterministic bridge/state waits, not arbitrary timeouts

#### Implementation Notes

- Specs and their helpers live in `e2e/platform/` per the concurrent-lane coordination note. `playwright.config.ts` routes every suite by basename at any depth, so `e2e/platform/`, `e2e/kid/`, and `e2e/operations/` all match their intended projects; the lane command is identical apart from the folder-qualified spec paths.
- Hold-boundary tests install Playwright's fake clock and **pause** it before pressing the gear. `clock.install()` alone still lets fake time flow with real time (~75 ms of mouse movement), which made a 2 999 ms hold indistinguishable from 3 000 ms.
- Existing-credential specs seed the production PBKDF2 credential via `seedSettings` (the step-20 seed helper and its risk note prescribe this), so the gate verify path runs without re-paying first-run setup per test. The first-run BVA spec and the blocked-storage spec still exercise the real set/confirm path, on the frozen clock.
- The star-persistence spec waits for the `profile:stars` IndexedDB record itself before reloading, so durability is proven rather than racing the in-memory publish.
- Confirmation is observed end to end by shadowing `ServiceWorkerRegistration.prototype.waiting` with an opt-in counting fake: the shipped `updateServiceWorker` → Workbox `messageSkipWaiting` path posts exactly one SKIP_WAITING message, the apply control disables, and no navigation/reload occurs. A real deployed update remains the manual release smoke named in the task.

| Sub-task | Description | Agent | Can Parallel |
|----------|-------------|-------|--------------|
| `parentGate.spec.ts` | Hold/PIN BVA, wrong PIN, bypass attempts | sdd:developer | Yes |
| `extensions.spec.ts` | Disable/enable, data retention, broken/invalid fixtures | sdd:developer | Yes |
| `persistence.spec.ts` | Star reload, blocked storage warning | sdd:developer | Yes |
| `pwaUpdate.spec.ts` | Mid-play suppression, parent-confirmed apply | sdd:developer | Yes |

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Service worker from a previous spec controls the page | High | Medium | Use a fresh browser context per test; `serviceWorkers: 'allow'`; clear storage state between tests |
| Risk | PIN hashing is slow/flaky in E2E | Medium | Medium | Seed the credential once via helper or set up once per spec; avoid repeated 210k derivations |
| Risk | Hold timing is flaky on CI | Medium | High | Use `page.clock` or explicit pointer down/up with a 3 000+ ms wait; assert the ring/state via bridge |
| Risk | Re-enable stars test depends on seeded data | Medium | Medium | Seed through the storage helper, not by playing two stages |
| Risk | Update cannot be fully simulated | Medium | High | Use the bridge `setNeedRefresh` + gating assertions; real update remains a documented manual check |
| Risk | Blocked IndexedDB implementation varies | Medium | Medium | Use `page.addInitScript` to make `indexedDB.open` reject; assert the memory path and warning |
| Risk | This lane collides with steps 24/25 on ports or `dist/` | High | High | Lane-specific `PW_*` env: ports 4183/4184 and `dist-23`/`dist-e2e-23`; only the `e2e-*` projects are run |