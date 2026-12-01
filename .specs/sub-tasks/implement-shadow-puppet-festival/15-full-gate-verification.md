# Step 15: Full Gate Verification and Can-Fail Proof

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 5
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `12-platform-test-integration`, `13-platform-docs-readme`, `14-e2e-suite`
**Parallel with:** None
**Note:** The `npm test` / `test:e2e` runs the Phase 4 tracks performed while their sibling tracks were mid-flight are informational only; this step is the authoritative full-gate run in dependency order.

**Goal:** Run the complete release gate, perform the mandated can-fail proof, close the test-coverage map (CK-9 through CK-12), and fix any fallout — leaving every Regular Check green except the playtest record (step 16).

Verify the named commands can actually fail per the project rule `verification-gates-must-fail` — the projection can-fail proof is HR-17 and is the task's pinned experiment.

#### Expected Output

- Green runs of: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run build:e2e`, `npm run test:e2e` (all viewport projects — run the suite the way CI does; do not narrow the run)
- The can-fail record: temporarily invert the projection formula in `src/games/shadow-puppet/projection.ts` (swap the subtraction terms) OR remove a pinned line → observe the projection test go RED → revert → observe GREEN again (HR-17); record the observed outputs
- The coverage map (CK-9..CK-12): walk the Test Strategy — confirm each test type (unit / integration / e2e) has at least one corresponding implemented test; each Test Matrix row (main + edge + error) maps to a real test; each testable checklist item resolves to at least one passing test; each Test Cases to Cover entry has an implemented test. Record the map in the step's execution notes (not committed), noting any genuinely untestable item with its reason
- Any in-scope fallout fixes (game folder, platform test files, docs, e2e — the files this task owns; NO Volcano Lab / Teach Cog behavior changes, no contract changes — HR-18)
- A final CK-17 read-through: no stale "both games"/"two games"/12-word/2-chunk wording anywhere (src + docs + README + e2e, cross-checking steps 12/13/14)

#### Success Criteria

- [X] All six named commands exit green in order: typecheck → lint → test → build → build:e2e → test:e2e
- [X] The can-fail experiment is performed and recorded: red observed, then green after revert (HR-17)
- [X] Coverage map completes: CK-9/CK-10/CK-11/CK-12 all answer YES with named test files, or list explicit exceptions
- [X] CK-17 final sweep finds zero stale two-game wording where the third game counts
- [X] `Regular Checks` list from the task's Acceptance Criteria is walked item by item in the notes

#### Subtasks

- [X] Run `npm run typecheck` and `npm run lint`; fix fallout in owned files only
- [X] Run `npm test` (unit + integration + static audits including the in-test build); fix fallout
- [X] Run `npm run build` (production bundle) and verify the dist output
- [X] Run `npm run build:e2e` then `npm run test:e2e` (full suite, all projects); fix fallout
- [X] Perform and record the projection can-fail proof (invert → red → revert → green)
- [X] Build the coverage map for CK-9..CK-12 and the case-to-test walk; record in scratchpad notes
- [X] Final CK-17 wording sweep across the repo
- [X] Walk the Regular Checks list and record each verdict

#### Implementation Notes

- **Full gate (final tree):** `npm run typecheck` PASS; `npm run lint` PASS
  (`--deny-warnings`); `npm test` PASS (154 files / 1423 tests); `npm run build`
  PASS (three game lazy chunks: volcano, teach-cog, shadow-puppet);
  `npm run build:e2e` PASS; `npm run test:e2e` PASS at the CI-equivalent
  concurrency — `npx playwright test --workers=2` → 140 passed (15.8m), exit 0,
  all four projects. CI runs `npm run test:e2e` on ubuntu-latest (4 vCPU →
  Playwright default 2 workers); the config sets no worker override.
- **In-scope fallout fixed:** `src/test/playwrightLanes.test.ts` pinned the old
  14-entry E2E matcher list; step 14 registered `shadowPuppet.spec.ts` in
  `playwright.config.ts`, so the pin was updated in config order. This was the
  only `npm test` failure.
- **Local default-worker observation (environment, not regression):** the first
  full `npm run test:e2e` at the local 12-core default of 6 workers failed 21
  timeout-class tests (volcano/usability/failure/shadowPuppet/pwaUpdate). Every
  one passed in the CI-concurrency run; the new spec also passed 20/20 alone.
  The cause is CPU oversubscription of software-WebGL Phaser scenes. No product,
  spec, or config change was made for it, and no Volcano Lab / Teach Cog code or
  spec was touched.
- **Can-fail proof (HR-17):** inverted `projectScale`'s ratio
  (`(screen.x − lamp.x) / lampToPuppet` → `lampToPuppet / (screen.x − lamp.x)`) →
  `npx vitest run src/games/shadow-puppet/projection.test.ts` → exit 1,
  `Tests 9 failed | 52 passed (61)`. Reverted the single line; sha256 matches the
  pristine `0ecb5ec7…` (byte-identical, no stray diff); same command → exit 0,
  `Tests 61 passed (61)`. The lint gate was also proven able to fail: a planted
  `unusedLintProbe` made `npm run lint` exit 1 (`no-unused-vars`); deleting it
  returned exit 0.
- **Coverage map and Regular Checks:** recorded in the gitignored execution
  notes (`.specs/scratchpad/15-full-gate.md`). CK-9/10/11/12 all answer YES with
  named tests; the only exceptions are the manual items by design — HR-17
  (performed here), HR-19 (playtest, step 16), and the HR-20 portrait/pictogram
  visual (static audit pins the module and the no-text rule; the visual is
  playtest evidence).
- **CK-17 sweep:** the hardcoded test/doc wording now says three games (18
  words, 3 lazy chunks, four play surfaces, documented slug). The remaining
  "both games"/"two launch games" occurrences are explicitly v1-pair, historical,
  or general-rule statements (README:3/116, design §3/§6.2/§14.6, teach-cog
  design, e2e titles that iterate `LAUNCH_GAME_IDS`, general WordBank/hub
  comments, and the recorded motionPreference deviation). §14.6 post-deploy
  smoke was left as the v1-pair smoke (not in HR-14's update list; the task
  forbids release/deploy changes).
- **Scope:** only `src/test/playwrightLanes.test.ts` was changed by this step;
  the projection inversion and lint probe were temporary and reverted. `git
  status` shows zero changes under `src/games/volcano`, `src/games/teach-cog`,
  or `src/platform/contract`.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | A gate failure roots in code from an earlier step whose fix touches several owned files | Med | Med | Fix within owned files (game folder, the R11 test list, docs, e2e); if a fix would touch Volcano Lab / Teach Cog / the contract, STOP and report to the orchestrator as a scope exception |
| Risk | E2E suite flaky on a specific viewport (timing) | Low | Low | Re-run once to distinguish flake from regression; if genuinely flaky, fix the spec to wait on bridge signals (never add sleeps) |
| Risk | Can-fail revert leaves a stray diff behind | Low | Low | Diff the projection file after the revert; confirm it matches the committed state |
| Risk | Coverage-map walk claims coverage an orphan test does not really pin | Med | Low | For each checklist item, name the concrete test file + case, and re-run that file as proof |
| Risk | CK-17 sweep surface missed a phrasing variant in a large file | Low | Low | Use the grep variant list from step 12 across the whole repo this time (src + e2e + md) |

This step is the LAST code-touching step. The playtest record (step 16) runs after a green gate so the playtest exercises a verified build.