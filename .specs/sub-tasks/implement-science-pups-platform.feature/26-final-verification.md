# Step 26: Final Verification and Gates

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 8
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `22-static-audits`, `23-e2e-platform-suite`, `24-e2e-kid-flows`, `25-e2e-operational-suite`, `27-ci-pipeline`, `28-deploy-config-headers`, `29-release-version-smoke`, `30-ops-diagnostics-backup`
**Parallel with:** None
**Note:** This is the LAST step of the task. It runs only after every earlier step and both the runtime phases and the delivery lane are complete; it must not be started while any phase review is still open.

**Goal:** Run every gate as one suite, fix cross-step integration defects and flakiness, execute the release checklist and provenance gate, and verify the task's Definition of Done and all CK-1..CK-58 checklist items item by item with recorded evidence.

Execute and fix until green:

1. `npm ci` (or clean install) — lockfile reproducibility.
2. `npm run lint` — zero errors.
3. `npm run typecheck` — zero errors under TS strict.
4. `npm test` — all unit, integration and static audits pass in one non-interactive run.
5. `npm run build` — production build succeeds; inspect the build report for per-game chunks; verify the build stamp (app version, git SHA, build time, schema version, environment) and that `_headers` is copied into `dist/`.
6. `npm run build:e2e` — E2E build succeeds with `VITE_E2E=1`.
7. `npm run test:e2e` — both Playwright servers/projects pass in one run on the default ports 4173/4174 and default output dirs (`dist/`, `dist-e2e/`). This is the only serialized full-suite run; the Phase 8 lanes before it used isolated ports/dirs. Remove or ignore the lane build outputs (`dist-22*`, `dist-23*`, `dist-24*`, `dist-25*`, `dist-audit/`) before the final run.
8. `npm test src/platform/content/assetProvenance.test.ts` — the provenance gate is green, set equality holds, and the `signOff.releaseVersion` matches the release version being verified.
9. Release checklist — execute the `README.md` Release sequence: confirm the version bump/schema decision, current provenance sign-off, artifact stamp, deployment record placeholder, post-deploy smoke plan, previous-artifact retention, release tag/notes, and the rollback decision record. The host deploy and post-deploy smoke are manual gates; record them as executed or explicitly pending with the reason.

Then verify the task file's `**Definition of Done:**` and `**Regular Checks:**` explicitly, and record evidence (command output, test names, measured values) in the final report:

- **Every checklist item CK-1..CK-58 answers YES**, with the implementing step and test file named — including the lifecycle set: CK-50 (root-origin Workers Static Assets), CK-51 (CI gate/secrets), CK-52 (headers/caching/manifest/SPA fallback), CK-53 (build stamp/release/rollback), CK-54 (install/update/parent confirmation), CK-55 (provenance set equality/license/hash/source/franchise/remote/audio/AI/Kenney/sign-off), CK-56 (backup/restore/durability), CK-57 (About diagnostics/privacy/notices/FAQ/recovery), CK-58 (device matrix, cold start, frame rate, localization/accessibility).
- **All 14 rubric dimensions** have evidence named against a phase.
- **Every Regular Check** is green, including the CI-clean-runner check (manual workflow review until CI is live), the documentation-boundary audit, the provenance audit, the production-preview smoke, and the release checklist.
- **The audit inventory is complete**: `architectureBoundary`, `networkAudit`, `playSurfaceAudit`, `contentLint.integration`, `assetProvenance`, `centralization`, `pinnedDependencies`, `buildOutput`, `deploymentConfig`, `ciWorkflow`, `documentationStructure`, `buildStamp`, `releaseReadiness`, plus every storage/guide/shell/parent test.
- **No phase's checklist slice was silently dropped**: re-read each Phase Overview in the task file and confirm every CK and rubric listed there is verifiable now.
- Every test type in the Test Matrix has at least one test; every Test Matrix row (main/edge/error) maps to a test; every Test Cases to Cover entry is implemented; no testable checklist item is orphaned.
- Adding a valid game folder surfaces it without shell edits; a broken game shows the napping screen while the rest of the hub works.
- Disable/enable preserves the other game and restores stars/progress.
- Both games complete with narration and visual targets, no fail states, timers that end a step, or reading requirements.
- Every kid and parent screen shows display large with mother beneath; helper speech and display replay work.
- At least 10 distinct English words are collectible.
- Parent settings require the 3-second hold plus PIN; failed attempts leave the child in the hub.
- Stars, enabled choices and word history survive reload and migration; blocked storage runs in memory with a parent warning.
- The app is installable and plays both games offline after first load; updates wait for parent confirmation.
- Zero runtime network requests; no licensed franchise content or lookalike art.
- Feature docs remain authoritative in `docs/features/science-pups-platform/`; each game owns `docs/game/<slug>/`; no product docs exist under `.specs/`; all cross-doc links resolve.
- No code duplication: shared registry/lexicon/bilingual pair/backup validator/provenance test are reused; Boy Scout fixes stayed in scope.
- Dependency versions pinned in manifest and lockfile; Node/npm pinned by `.nvmrc`/`packageManager`; CI reads them.
- Production deploys from the root origin on Cloudflare Workers Static Assets with committed `wrangler.jsonc`, SPA fallback, and `_headers`; preview and production origins are separate.
- The CI workflow runs the full gate on a clean runner, all checks are required, deploy is main-only, and no secret exists in the client bundle.
- The build stamp matches the artifact and is visible in About; the release checklist, post-deploy smoke, and rollback procedure are complete; a schema change requires a backup and rehearsal.
- Install/update guidance is documented for Android Chrome and iPad Safari; updates are parent-confirmed only.
- The provenance test passes with a current owner sign-off; the backup round-trip works; About shows diagnostics, privacy, notices, FAQ, and PIN recovery; the device/performance baseline is recorded.

If a gate fails, fix the owning module (not the test) unless the test itself is wrong; then re-run the full suite. Do not write narrative report files; put evidence in the final response.

#### Expected Output

- All gates green with recorded evidence in the final report
- Minimal fixes across any module exposed by the combined run
- Confirmed DoD and Regular Checks answers

#### Success Criteria

- [ ] `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run build:e2e`, `npm run test:e2e` all pass
- [ ] Every essential checklist item CK-1..CK-58 answers YES with named test evidence
- [ ] The provenance test is green with a current sign-off, and the release checklist is executed or its manual gates are explicitly recorded
- [ ] Every Test Cases to Cover entry (including TC-DEP/REL/OPS/ASSET) is implemented; no orphan testable checklist item
- [ ] Every Test Matrix row/type is covered
- [ ] Both launch games complete unaided, with no fail state and no reading requirement
- [ ] 10+ distinct words are collectible in the Word Garden
- [ ] Parent gate, persistence/migration/backup, offline, zero-network and original-IP conditions are verified
- [ ] Deployment/CI/headers/build-stamp/release/rollback/install requirements are verified
- [ ] Docs remain in their two scopes; `.specs/` contains no product docs; all links resolve
- [ ] All 14 rubric dimensions have evidence
- [ ] No cross-suite flakiness remains after a full combined run

#### Subtasks

- [ ] Run `npm ci` and record the resolved lockfile state; confirm Node/npm match `.nvmrc`/`packageManager`
- [ ] Run `npm run lint` and `npm run typecheck`; fix all errors
- [ ] Run `npm test`; fix unit/integration/audit failures, including deployment/CI/documentation/provenance audits
- [ ] Run `npm run build` and `npm run build:e2e`; inspect chunks, fixture exclusion, the separate `dist`/`dist-e2e` outputs, the build stamp, and the copied `_headers`
- [ ] Clean the Phase 8 lane outputs (`dist-2*`, `dist-audit`) and run `npm run test:e2e` once on the default ports (all four projects); fix flakiness and integration defects
- [ ] Run the provenance test and the release checklist; record the sign-off match and every manual gate (deploy, post-deploy smoke, rollback rehearsal) as done or pending
- [ ] Map every CK-1..CK-58 and Test Cases row to a passing test; identify and close orphans
- [ ] Verify the DoD list and Regular Checks item by item; record evidence in the final response
- [ ] Confirm docs placement, pinned dependencies, and all 14 rubric dimensions one last time

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Parallel E2E suites share storage/service-worker state | High | High | Fresh browser contexts; independent specs; retry only for documented animation timing |
| Risk | A test is wrong rather than the code | Medium | Medium | Fix the test only when it contradicts the task file; record the reason |
| Risk | PBKDF2/first-run setup slows the full suite | Medium | Medium | Reuse seeded credentials per spec; avoid repeated PIN setup |
| Risk | Windows env/script issues appear only in the combined run | High | Medium | `build:e2e` uses mode/env file; verify both builds explicitly |
| Risk | Lane-local ports/outDirs or stale lane builds leak into the final run | Medium | Medium | Final run uses defaults only after cleaning `dist-2*`/`dist-audit`; `PW_*` env is unset for this step |
| Risk | Cold-start or frame-rate measurement is borderline | Medium | Medium | Re-measure and optimize lazy chunks/assets if >3 000 ms or <60 fps; record the observed value |
| Risk | Scope creep while fixing | Medium | Medium | Fix only failures; no new features; Boy Scout changes stay small and touched-code-only |
| Risk | A lifecycle CK is marked YES without a real automated or manual evidence trail | High | Medium | Map each CK-50..CK-58 to a named test or manual gate; a manual gate is recorded with the command/screenshot and date, never inferred |
| Risk | Manual post-deploy gates are skipped and reported as passed | High | Medium | Record them as executed or explicitly pending with the reason; the DoD cannot claim a green release until the host smoke is run |
| Risk | The provenance sign-off is stale relative to the release version | Medium | Medium | Re-run the provenance test and compare `signOff.releaseVersion` to `package.json`; update the sign-off or block the release |