# Step 29: Release Version, Build Stamp, Smoke and Rollback

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 7
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `01-scaffold-toolchain`, `07-storage-layer`, `28-deploy-config-headers`
**Parallel with:** None
**Note:** None

**Goal:** Make every build identifiable and every release repeatable: expose the typed build stamp in the parent area, document the full release checklist with post-deploy smoke and a rollback procedure/rehearsal, and prove with automated checks that a release cannot pass on a placeholder stamp or an incomplete runbook (BR-22; CK-53, CK-54; AD-19; design §14.3, §14.6–§14.7).

Implement:

1. **Build stamp module** — `src/platform/build/buildStamp.ts` was seeded by step 01's Vite `define` plumbing. Complete it here:
   - `BuildStamp = { appVersion; gitSha; buildTime; schemaVersion; environment }` where `environment` is `development | e2e | preview | production`.
   - Read the injected compile-time constants only; never fetch, never read `package.json` at runtime.
   - `assertProductionStamp(stamp)` rejects `0.0.0`, empty/`unknown` git SHA, an invalid UTC ISO timestamp, or a schema version that differs from `SCHEMA_VERSION`.
   - `formatBuildStamp(stamp)` returns the stable display strings used by the About tab.
2. **Vite plumbing verification** — confirm `vite.config.ts` injects app version from `package.json`, git SHA (CI `GIT_SHA` or `git rev-parse --short HEAD` with a documented fallback), build time in UTC ISO 8601, schema version from the storage module, and the mode-derived environment. The production build must fail (`assertProductionStamp`) when the stamp is a development placeholder; the e2e mode maps to `e2e`.
3. **Parent-area version display** — `src/shell/parent/AboutVersionSection.tsx`: app version, git SHA, build time, schema version, environment, rendered with `BilingualText`. It is a section component, not the whole About tab; step 30 composes it into the fifth tab. The PWA running-version/update indicator is supplied by step 21 and placed alongside it in step 30.
4. **Release runbook** — add a `## Release` section to `README.md` that records, in order:
   - version bump and whether `schemaVersion` changes;
   - provenance manifest, owner sign-off, and asset-test currency (BR-23); update `signOff.releaseVersion` to the release semver and `reviewedAt` to the review date, then confirm the provenance test is green;
   - the full gate: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run build:e2e`, `npm run test:e2e`;
   - build-stamp verification (version, SHA, build time, schema version) in the artifact;
   - production deploy and deployment/version ID recording;
   - post-deploy smoke: HTTPS load, SW scope `/`, offline reload, installability/manifest, PIN gate, both games, parent-confirmed update;
   - previous-artifact retention, release tag `v<semver>`, and release notes;
   - rollback decision record: whether a schema change shipped.
5. **Rollback runbook** — the same section states: host rollback is not client rollback; Cloudflare rollback repoints the host within the recent-version window while installed clients move only through a new deploy plus parent-confirmed update; the schema is forward-only; a schema-changing release requires a parent JSON backup and a rehearsal; the app never migrates, overwrites, or deletes newer-schema data; decision order is forward-fix → schema-compatible rollback → restore from backup; never clear site data as a fix. Include a rehearsal procedure (deploy A, deploy schema-compatible B, roll back to A, verify load/SW/data; when B changes the schema, verify the newer-schema warning and backup/restore path) and a record template (date, versions, outcome, schema flag).

Tests:

- `src/platform/build/buildStamp.test.ts`: all five fields; semver shape; UTC ISO 8601; schema version equals `SCHEMA_VERSION`; environment mapping; `assertProductionStamp` rejects each placeholder case (BVA-style list) and accepts a valid production stamp; formatting is stable.
- `src/platform/releaseReadiness.test.ts` (read-only; Node `fs`): `README.md` contains every release-checklist item, the post-deploy smoke list, the rollback statements (host vs client, forward-only, backup-before-schema-change, newer-schema non-mutation), and the rehearsal record fields; `design.md` §14.6/§14.7 still contains the authoritative procedure; a missing item fails the test. It also re-checks the documentation boundary affected by the release edits: every relative link in `README.md`, design §14, and `asset-provenance.md` resolves; both `docs/game/<slug>/` sets still contain all four artifacts; and the release/notices edits introduce no game-specific section, no `BR-VOL-*`/`BR-COG-*`/`TC-GAM-*` definition, and no second definition of a platform rule/use-case/test ID.
- `src/shell/parent/AboutVersionSection.test.tsx`: renders all five stamp fields with display/mother pairs; renders the injected version and schema version; no network call is made.

**Implementation notes (step 29):**

- `AboutVersionSection` is mounted in `AboutTab.tsx`'s Version body beside step 21's `PwaUpdateStatus` (orchestrator integration contract); step 30 still owns the final About composition and can re-arrange it.
- `vite.config.ts` now builds one `BuildStamp` object, asserts it, and injects exactly those values; it imports `SCHEMA_VERSION` from the storage module instead of mirroring it, so the define cannot drift.
- The read-only audit helpers live in `src/test/releaseRunbookChecks.ts` and `src/test/documentationBoundaryChecks.ts` (both under the 200-line module limit); the test file itself is only the assertions.
- A production build with `GIT_SHA=unknown` was executed and failed with `Production build stamp is not release-ready: missing-git-sha`; the emitted `dist/` and `dist-e2e/` bundles were inspected and carry the five fields with `environment: production` and `environment: e2e` respectively.
- Phase-3 review fix: `releaseReadiness.test.ts` now also audits design §14.8 install guidance (CK-54) and §14.10 device matrix/performance baseline (CK-58) via `src/test/deviceSupportChecks.ts`, with synthetic-loss proofs.

#### Expected Output

- `src/platform/build/buildStamp.ts` (completed) and `src/platform/build/buildStamp.test.ts`
- `src/shell/parent/AboutVersionSection.tsx` and its test
- `src/platform/releaseReadiness.test.ts`
- `README.md` Release section (checklist, smoke, rollback, rehearsal template)
- Vite/build stamp verification as needed

#### Success Criteria

- [X] Every production build exposes app version, git SHA, build time (UTC ISO 8601), storage schema version, and environment
- [X] A production build with a placeholder stamp fails, and the e2e build reports `environment: 'e2e'`
- [X] The About version section renders all stamp fields with the bilingual rule
- [X] The release checklist covers gate → stamp verification → deploy record → post-deploy smoke → tag/notes → previous-artifact retention
- [X] The rollback documentation distinguishes host rollback from client rollback, states the schema is forward-only, requires a backup before schema changes, and forbids mutating newer-schema data
- [X] The rehearsal procedure and record template exist, and the manual rehearsal is recorded as a pre-v1 gate
- [X] `npm test src/platform/build src/platform/releaseReadiness.test.ts src/shell/parent/AboutVersionSection.test.tsx` passes

#### Subtasks

- [X] Complete `src/platform/build/buildStamp.ts` with the typed model, placeholder rejection, and formatters
- [X] Verify/extend the Vite `define` values and mode mapping; fail the production build on a placeholder stamp
- [X] Implement `src/shell/parent/AboutVersionSection.tsx` with bilingual stamp fields
- [X] Add the Release section to `README.md` (checklist, smoke, rollback, rehearsal template)
- [X] Write `buildStamp.test.ts`, `releaseReadiness.test.ts`, and `AboutVersionSection.test.tsx`
- [X] Run `npm run build` and inspect the emitted stamp; run the three test files
- [X] Record the manual rehearsal plan as a pre-v1 gate in the release section

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | A real Cloudflare rollback rehearsal needs deployed preview versions and host access | High | Medium | Document the rehearsal and record it as a manual pre-v1 gate; this step automates the stamp, checklist, and runbook, not the host operation |
| Risk | Git SHA unavailable in some build environments | Medium | Medium | CI sets `GIT_SHA`; local builds fall back to `git rev-parse`; production rejects `unknown` |
| Risk | Build time differs between two builds of the same commit | Low | Medium | The stamp records the build time, not the commit time; artifact identity is version + SHA + build time |
| Risk | README release text drifts from design §14.6/§14.7 | High | Medium | `releaseReadiness.test.ts` asserts both, and step 26 re-runs it |
| Risk | Placeholder rejection breaks the e2e build | High | Low | The assertion applies only when `environment === 'production'`; e2e is an explicit allowed value |
| Risk | About version section conflicts with step 30's About composition | Medium | Medium | This step creates a section component only; step 30 owns `AboutTab.tsx` composition and runs after it |