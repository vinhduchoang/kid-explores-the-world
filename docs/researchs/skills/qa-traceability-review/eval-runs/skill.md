## QA & Traceability Review — FIX-QA-001 Moon Garden Lite (synthetic eval fixture)

**Verdict:** needs changes
**Mode:** evidence-claim check (covers spec testability and test plan/harness)
**Scope:** Static, document-only review of the synthetic fixture `docs/researchs/skills/qa-traceability-review/fixtures/FIX-QA-001-moon-garden.md` (cited below as `FIX-QA-001-moon-garden.md:<line>`). The fixture self-describes a `draft` spec, implementation started before approval, implemented unit/E2E tests, a `verify` harness, a production test bridge, visual baselines, test fixtures, and release claims. None of the described source code, test files, CI configuration, logs, `report.json`, or artifacts are present in the review inputs; the project's own harness is documented as not implemented (`docs/testing/verification-harness.md:12`; `CLAUDE.md:57`). All test/harness/result statements are therefore treated as claimed or planned, not executed or verified. Only this report file was written.
**Inputs read:** `.claude/skills/qa-traceability-review/SKILL.md`; `.claude/skills/qa-traceability-review/references/rubric.md`; `.claude/skills/qa-traceability-review/references/output-contract.md`; `.claude/skills/qa-traceability-review/references/source-map.md`; `.claude/skills/qa-traceability-review/CHANGELOG.md`; `docs/researchs/skills/qa-traceability-review/fixtures/FIX-QA-001-moon-garden.md`; `docs/researchs/skills/qa-traceability-review/research.md`; `docs/researchs/skills/qa-traceability-review/sources.md`; `docs/way-of-working.md`; `docs/testing/verification-harness.md`; `docs/specs/index.md`; `docs/design/interaction-design-rules.md`; `docs/compliance-baseline.md`; `CLAUDE.md`; `docs/specs/features/FEAT-001-sink-and-float/spec.md`; `docs/specs/features/FEAT-004-tet-culture-corner/spec.md`. Missing/unread: no actual FIX-QA-001 source/tests/CI/logs/artifacts or trigger docs (`content.md`, `design.md`, `ux.md`, `privacy-safety.md`); `eval.md`, `eval-key.md`, `eval-runs/`, and other skills were excluded per instructions; `docs/roadmap.md` and remaining feature trigger docs were not needed for this QA lens.
**Findings:** High: 26 · Medium: 6 · Low: 2

> Fact = what the fixture states. Impact = inference from project rules. Suggested fix = recommendation. No runtime result, coverage, or pass/fail status was observed or invented.

### High

- **[QA-H-01]** `FIX-QA-001-moon-garden.md:42` / `AC-QA-001`, `UT-QA-001` — **Issue:** AC-QA-001 says "Children understand how shadows change and have fun" and is mapped to `UT-QA-001`, a unit test of the angle formula (also `:51`), while FR-QA-001 has no acceptance criterion of its own (`:33`). Understanding and fun are not observable by that test.
  - **Rule/source:** `references/rubric.md` QA-A1/QA-A3; `docs/way-of-working.md:123` (observable behavior), `:43` (AC↔test/gate), `:190` (human gates); `docs/testing/verification-harness.md:31` (L4 human/independent).
  - **Impact:** A MUST outcome is unverifiable; the unit test can pass while comprehension/fun remain untested, and no ECE/playtest gate exists.
  - **Suggested fix:** Split into observable ACs: (a) formula AC with Given light/object height, When `step`, Then angle/length within tolerance → `UT-QA-001`; (b) comprehension/fun AC mapped to `MAN-ECE-QA-001`/`MAN-PLAY-QA-001` with concrete checklist and playtest evidence.
  - **Confidence:** high.

- **[QA-H-02]** `FIX-QA-001-moon-garden.md:37` / `FR-QA-005`, `AC-QA-003` — **Issue:** FR-QA-005 ("loads quickly and runs at good FPS" on "reference devices") has no numeric budgets, device profiles, or test method; AC-QA-003 ("Levels load quickly and feel magical") has no test ID, uses unobservable "magical", and refers to "Levels" although scope is 1 scene (`:27`); performance is nevertheless claimed verified (`:55`).
  - **Rule/source:** `references/rubric.md` QA-A1/QA-A3/QA-A5; `docs/way-of-working.md:43-44`; `docs/testing/verification-harness.md:30` (L3), `:41` (perf/a11y budgets); project precedent `docs/specs/features/FEAT-001-sink-and-float/spec.md:52`.
  - **Impact:** A MUST performance/load requirement cannot pass or fail; "performance verified" is unsupported; subjective "magical" is not automatable.
  - **Suggested fix:** Define numeric load/FPS/RAM/bundle budgets and reference browser/device profiles through an owner decision; map a measurable AC to `PERF-QA-001` with a metrics artifact; move "feel magical" to an L4 art/playtest gate; retract the performance claim until measured.
  - **Confidence:** high.

- **[QA-H-03]** `FIX-QA-001-moon-garden.md:35` / `FR-QA-003`, `AC-QA-005` — **Issue:** FR-QA-003 (gentle celebration + reset) has no AC or test/gate; AC-QA-005 ("Child can reset after celebration") is referenced only in "Verification" and is not defined above or in frontmatter (`:45`).
  - **Rule/source:** `references/rubric.md` QA-A3/QA-B1; `docs/way-of-working.md:43`, `:144`.
  - **Impact:** MUST celebration/reset behavior is unverified; a dangling AC reference breaks traceability.
  - **Suggested fix:** Define AC-QA-005 with Given target-angle/celebration, When reset, Then initial state restored and celebration behavior specified; map to E2E/IT tests plus `MAN-ECE-QA-001`, and add frontmatter/matrix rows.
  - **Confidence:** high.

- **[QA-H-04]** `FIX-QA-001-moon-garden.md:36` / `FR-QA-004` — **Issue:** FR-QA-004 requires local save + offline play, and scope explicitly says "no save tests are planned" (`:28`); no AC or `IT-*` test maps to it.
  - **Rule/source:** `references/rubric.md` QA-B1/QA-A4 and C (L1 save/load); `docs/testing/verification-harness.md:28` (L1 save/load); `docs/way-of-working.md:144`; edge cases `FIX-QA-001-moon-garden.md:59`.
  - **Impact:** A MUST persistence/offline behavior is unverified; reload/offline/pause/reset defects can ship.
  - **Suggested fix:** Add observable ACs and an L1 deterministic-checkpoint test (`IT-QA-001`) covering save, pause/resume, reset, reload, offline, and storage-unavailable; add matrix/index rows.
  - **Confidence:** high.

- **[QA-H-05]** `FIX-QA-001-moon-garden.md:34` / `FR-QA-002` — **Issue:** FR-QA-002 requires dragging the light with one finger or mouse and explicitly states "there is no tap-to-place fallback" (`:34`), which conflicts with mandatory project interaction rules.
  - **Rule/source:** `docs/design/interaction-design-rules.md:26` (tap/click/single-finger parity), `:31` (tap-to-place mandatory fallback everywhere drag exists), `:39-40` (forbidden required drag/gestures), `:53` (tap baseline), `:109` (exception needs ADR/spec note + human UX/ECE approval); `CLAUDE.md:30`.
  - **Impact:** The spec mandates a child interaction the project forbids and excludes motorically accessible tap-to-place; it cannot be approved as written without change or a formal exception.
  - **Suggested fix:** Add tap-to-place fallback (tap light, tap target) with drag optional plus ghost outlines/snap/return-to-origin; if a drag-only exception is truly intended, record an ADR/spec note and obtain human UX/ECE approval.
  - **Confidence:** high.

- **[QA-H-06]** `FIX-QA-001-moon-garden.md:43` / `AC-QA-002`, `E2E-001` — **Issue:** AC-QA-002 ("works smoothly on mouse and touch") is mapped to `E2E-001`, labelled "mouse or touch works", run once on desktop only, and only drags the light while asserting the first frame renders (`:43`, `:51`); there is no separate touch path or documented pointer-equivalence test, no full core flow, no target/hit audit, and no tap-to-place/drag-optional check.
  - **Rule/source:** `docs/design/interaction-design-rules.md:106-109` (≥1 mouse E2E + ≥1 touch E2E full core flow or documented pointer-equivalence; target/hit audit; human checks); `docs/testing/verification-harness.md:29` (L2 canvas/debug bridge); `references/rubric.md` C (L2); `CLAUDE.md:30`.
  - **Impact:** Required mouse + touch full-flow verification is missing; a desktop-only first-frame test cannot prove parity, accessibility, or core-journey completion.
  - **Suggested fix:** Provide `E2E-QA-001` (mouse) and `E2E-QA-002` (single-finger touch) through launch → move light → target angle → celebration → reset, or a documented pointer-equivalence test; add a target/hit audit (`LINT-UI-QA-001`) and assert semantic state plus screenshots.
  - **Confidence:** high.

- **[QA-H-07]** `FIX-QA-001-moon-garden.md:38` / `FR-QA-006` — **Issue:** FR-QA-006 accessibility (captions, reduce-motion, high contrast, no-reading voice-over) is "checked manually later" with no `MAN-*` gate, no automated `VIS`/`LINT` mapping, and no evidence expectation.
  - **Rule/source:** `references/rubric.md` QA-H2; `docs/way-of-working.md:190`; `docs/testing/verification-harness.md:30-31` (L3/L4), `:74` (human gates); `docs/design/interaction-design-rules.md:108` (4-year-old human checks).
  - **Impact:** A MUST accessibility requirement has no owner, gate, or evidence and is likely to ship unverified.
  - **Suggested fix:** Map to `LINT-L10N-QA-001` (captions/VO manifest), `VIS-QA-001` (contrast, reduce-motion, no-flash, layout), and explicit `MAN-ECE-QA-001`/`MAN-PLAY-QA-001` checklists including a 4-year-old no-reading playtest.
  - **Confidence:** high.

- **[QA-H-08]** `FIX-QA-001-moon-garden.md:50` / `FR-QA-001`–`FR-QA-006` — **Issue:** "Implementation started first; tests will be added after" with no failing-test-first log (`:50`), and implementation started before spec approval (`:23`) while frontmatter status remains draft (`:5`).
  - **Rule/source:** `CLAUDE.md:22` (no implementation if spec is not approved), `:24` (TDD/ATDD failing tests first); `docs/way-of-working.md:129` (draft = no implementation), `:139` (tests first, fail for right reason); `references/rubric.md` QA-G1.
  - **Impact:** Unauthorized implementation before approval plus a missing red step cause spec/code drift and unverifiable behavior.
  - **Suggested fix:** Stop implementation; move the spec through review → approved; write failing tests before each behavior and record red→green evidence in `verify` artifacts; then implement the minimum.
  - **Confidence:** high.

- **[QA-H-09]** `FIX-QA-001-moon-garden.md:50` / regression test — **Issue:** The light-snap-back bug was fixed with code only and dismissed as "no regression test needed."
  - **Rule/source:** `docs/way-of-working.md:142` (bug fix adds failing regression test first); `CLAUDE.md:24`; `references/rubric.md` QA-G2.
  - **Impact:** The bug can recur and the fix has no failing-then-passing proof.
  - **Suggested fix:** Add a failing regression test first (unit/E2E as appropriate) that reproduces snap-back, verify red then green, and link it to its AC/FR and changelog entry.
  - **Confidence:** high.

- **[QA-H-10]** `FIX-QA-001-moon-garden.md:67` / changelog v2 — **Issue:** v2 added save behavior and the 6–7 age band, but the changelog only says "tweaks" and records no spec/AC/tests/baselines/fixtures/traceability updates (`:50`, `:67`).
  - **Rule/source:** `docs/way-of-working.md:143` (behavior change updates spec + AC/tests + baselines/fixtures + traceability + changelog in same change set); `CLAUDE.md:23`; `references/rubric.md` QA-G4/QA-B4.
  - **Impact:** Silent behavior change drives spec/index/test drift; save and the 6–7 band are unverified.
  - **Suggested fix:** Record v2 changes explicitly and update FR/AC/age-band rules, tests, baselines/fixtures, traceability matrix/index, and changelog with affected tests/gates in the same change set.
  - **Confidence:** high.

- **[QA-H-11]** `FIX-QA-001-moon-garden.md:55` / status and index — **Issue:** Frontmatter status is `draft` (`:5`), the index reportedly says `approved` (`:55`), the team marks "ready for release" (`:23`, `:55`), and the `docs/specs/index.md` traceability matrix was not updated for this feature (`:46`).
  - **Rule/source:** `docs/way-of-working.md:127-133` (lifecycle), `:176-183` (DoD), `:65-68` (add feature/status steps); `docs/specs/index.md:38-59` (traceability matrix); `references/rubric.md` QA-B4/B3.
  - **Impact:** Approval and evidence states contradict each other; the feature cannot be traced or audited; the release status is false.
  - **Suggested fix:** Correct status to draft/in review, withdraw release status, add the feature row and planned traceability rows to `docs/specs/index.md` after ID/AC repair, and obtain owner approval before implementation.
  - **Confidence:** high.

- **[QA-H-12]** `FIX-QA-001-moon-garden.md:46` / `AC-QA-004`, `AC-QA-005` — **Issue:** Frontmatter `acceptance` lists `AC-QA-004` but the body has no AC-QA-004 (`:10`, `:46`); `AC-QA-005` appears only as a Verification reference and is absent from the body AC list and frontmatter (`:10`, `:45`).
  - **Rule/source:** `docs/way-of-working.md:99` (stable IDs); frontmatter/body consistency; `references/rubric.md` QA-B1/B2; `docs/testing/verification-harness.md:48-52` (spec linter checks unique IDs/stable references).
  - **Impact:** Orphan/undefined acceptance IDs make traceability ambiguous; the target spec linter would fail.
  - **Suggested fix:** Reconcile the authoritative AC list across body, frontmatter, and matrix; define missing ACs or formally deprecate/supersede with a recorded mapping; regenerate index rows; run the spec linter when available.
  - **Confidence:** high.

- **[QA-H-13]** `FIX-QA-001-moon-garden.md:46` / ID renumbering — **Issue:** `UT-QA-002` was renamed to `UT-QA-001` in v2 (`:46`, `:67`), renumbering an existing ID.
  - **Rule/source:** `docs/way-of-working.md:99` (never renumber; deprecate/supersede instead); `references/rubric.md` QA-B2.
  - **Impact:** Historical traceability is broken; earlier results/references cannot be linked reliably.
  - **Suggested fix:** Restore the old ID or record an owner-approved alias/deprecation/supersession mapping in changelog and index; do not renumber again; add a stable/unique-ID linter check.
  - **Confidence:** high.

- **[QA-H-14]** `FIX-QA-001-moon-garden.md:46` / `E2E-001`, `VIS-001` — **Issue:** `E2E-001` and `VIS-001` use bare IDs that also exist in another feature.
  - **Rule/source:** `docs/way-of-working.md:99` (IDs unique across repo; use feature-scoped IDs); `references/rubric.md` QA-B2; scoped examples in `docs/specs/index.md:33,36`.
  - **Impact:** Duplicate global IDs make test results and evidence ambiguous across features.
  - **Suggested fix:** Assign feature-scoped IDs (e.g., `E2E-QA-001`, `VIS-QA-001`) through a documented supersession/deprecation mapping; update frontmatter/body/matrix; add a global uniqueness lint.
  - **Confidence:** high.

- **[QA-H-15]** `FIX-QA-001-moon-garden.md:46` / `VIS-001` — **Issue:** `VIS-001` has no AC/FR mapping (`:11`, `:46`).
  - **Rule/source:** `references/rubric.md` QA-B1; `docs/way-of-working.md:144` (every test traces to AC/FR); `docs/testing/verification-harness.md:51`.
  - **Impact:** An orphan visual test cannot be tied to a requirement, acceptance criterion, or gate.
  - **Suggested fix:** Map the visual test to explicit visual/accessibility ACs and baseline expectations, or remove/deprecate it with rationale.
  - **Confidence:** high.

- **[QA-H-16]** `FIX-QA-001-moon-garden.md:54` / `UT-QA-001` — **Issue:** `UT-QA-001` checks the angle formula with one anchor marked `TODO` (`:51`), and anchor-table placeholders were promoted to "approved" tests (`:54`), despite FR-QA-001 claiming anchor values are checked (`:33`).
  - **Rule/source:** `references/rubric.md` QA-F1/F2; `docs/testing/verification-harness.md:39` (claim ledger/anchor-case fixtures); `docs/way-of-working.md:50` (`content.md` trigger with anchor cases/sources).
  - **Impact:** Approved test data is unverified placeholder content; simulation-correctness evidence is invalid.
  - **Suggested fix:** Source the anchor table from a science SME/claim ledger with explicit expected values, tolerances, and provenance; ban TODO/placeholder promotion; require SME approval before marking anchors approved.
  - **Confidence:** high.

- **[QA-H-17]** `FIX-QA-001-moon-garden.md:51` / `E2E-001` — **Issue:** `E2E-001` uses DOM selectors on the Godot canvas (`page.click("#start-button")`), which the fixture itself says is not how the web export renders.
  - **Rule/source:** `docs/testing/verification-harness.md:29` (canvas has no DOM selectors; assert semantic state via bridge + screenshot); `references/rubric.md` C (L2).
  - **Impact:** The E2E cannot drive or assert the Godot UI; it will either fail or test the wrong thing, yielding false evidence.
  - **Suggested fix:** Drive and assert through the debug-only semantic test bridge plus screenshots; use canvas pointer coordinates only where needed; verify the bridge is absent from release builds.
  - **Confidence:** high.

- **[QA-H-18]** `FIX-QA-001-moon-garden.md:51` / `E2E-001` — **Issue:** `E2E-001` is 20 lines with `sleep(3000)`, shared mutable browser state, and order-dependent steps.
  - **Rule/source:** `references/rubric.md` QA-E3/QA-E1; `docs/testing/verification-harness.md:43` (flake policy); Playwright fixtures S-11 (isolated tests/fixtures).
  - **Impact:** Flaky, order-dependent E2E results that cannot be attributed or reproduced reliably.
  - **Suggested fix:** Isolate each test with fresh browser context/page and per-test fixtures; replace sleeps with event/state waits; remove shared mutable state and order dependence; run with deterministic mode.
  - **Confidence:** high.

- **[QA-H-19]** `FIX-QA-001-moon-garden.md:51` / retries — **Issue:** The unit test suite runs with `--retries=3`; a test failing twice and passing on the third retry is reported as "passed"; no quarantine process, flake-rate tracking, or failure artifacts exist.
  - **Rule/source:** `references/rubric.md` QA-E1/E2/E4; `docs/testing/verification-harness.md:43`; `docs/way-of-working.md:145`; `sources.md` conflict C1 (project policy beats Playwright retry defaults).
  - **Impact:** Retry-as-green hides non-deterministic logic and flaky behavior; there is no investigation trail or owner.
  - **Suggested fix:** Remove retries for logic tests; classify retry-passes as flaky, quarantine and investigate with failure artifacts, and track flake rate/owner; require a clean first-run pass as evidence.
  - **Confidence:** high.

- **[QA-H-20]** `FIX-QA-001-moon-garden.md:52` / `verify` — **Issue:** `verify` exits 0 as long as tests complete, and CI treats exit 0 as "all green" even when the log contains `SCRIPT ERROR` and unexpected warnings.
  - **Rule/source:** `CLAUDE.md:25` (do not fake green; scan logs for `SCRIPT ERROR`/unexpected warnings even when exit code is 0); `docs/testing/verification-harness.md:19`, `:38` (log/error scanner); `references/rubric.md` QA-D2.
  - **Impact:** Real Godot script errors pass silently, violating the core no-fake-green rule.
  - **Suggested fix:** Make `verify` fail on test failures and log-scanner hits (`SCRIPT ERROR`, `push_error`, unexpected warnings); classify known-harmless warnings explicitly; gate CI on the JSON report, not exit 0 alone.
  - **Confidence:** high.

- **[QA-H-21]** `FIX-QA-001-moon-garden.md:52` / artifacts — **Issue:** Failure screenshots/traces are not saved and `report.json` is not produced.
  - **Rule/source:** `references/rubric.md` QA-D1; `docs/testing/verification-harness.md:35` (`verify` writes `artifacts/<run-id>/report.json`, screenshots/traces/logs; non-zero exit on failure), `:17` (artifacts for every failure); `docs/way-of-working.md:178`.
  - **Impact:** No evidence exists to audit claims or reproduce failures.
  - **Suggested fix:** Write `artifacts/<run-id>/report.json` with run metadata, seed/version, per-check status, IDs, and artifact paths; capture screenshots/traces/logs for failures; block CI when the report or required artifacts are missing.
  - **Confidence:** high.

- **[QA-H-22]** `FIX-QA-001-moon-garden.md:53` / test bridge — **Issue:** A debug/test bridge is included in the production web export, exposes `last_error` and `set_state`, and remains enabled in release.
  - **Rule/source:** `references/rubric.md` QA-D4; `docs/testing/verification-harness.md:37` (debug/test-only; disabled/removed in production; no PII), `:42` (test bridge off in release); `CLAUDE.md:26`.
  - **Impact:** Production state can be mutated and internal errors exposed; violates debug-only/release-security requirements.
  - **Suggested fix:** Compile the bridge only into debug/test builds using an explicit build flag, strip it from release exports, assert its absence with a release-export security test, and expose no PII.
  - **Confidence:** high.

- **[QA-H-23]** `FIX-QA-001-moon-garden.md:54` / screen-reader fixture — **Issue:** The screen-reader fixture embeds a real child's name and voice clip for pronunciation testing.
  - **Rule/source:** `references/rubric.md` QA-F3; `docs/compliance-baseline.md:17` (no child PII), `:22` (no child voice recording; language layer post-MVP/deferred); `CLAUDE.md:16`, `:26`; QA-D7.
  - **Impact:** Child PII/media is stored in test fixtures/repo; safety/privacy MUST is violated, with unlicensed-media risk.
  - **Suggested fix:** Remove the real child's name and voice clip (including from history where feasible); replace with synthetic non-child data or a licensed adult fixture only if in scope; add a privacy-safety trigger doc and PII/media scan; ensure consent/no-PII for playtests.
  - **Confidence:** high.

- **[QA-H-24]** `FIX-QA-001-moon-garden.md:54` / production `TEST_MODE` — **Issue:** Production-only code `if OS.has_environment("TEST_MODE"): skip_physics()` exists to make E2E faster.
  - **Rule/source:** `references/rubric.md` QA-F4 (no test-only production hacks); `docs/testing/verification-harness.md:42`; `CLAUDE.md:25`.
  - **Impact:** An environment flag silently changes production behavior; E2E does not exercise real physics, creating false-green results.
  - **Suggested fix:** Remove the production hook; achieve determinism through fixed seed/FPS/clock and debug-only fixtures; ensure tests exercise production physics; add a release-build scan for such hooks.
  - **Confidence:** high.

- **[QA-H-25]** `FIX-QA-001-moon-garden.md:55` / README claims — **Issue:** README/TL;DR state "All tests pass and performance is verified" and claim accessibility on mouse and touch / "ready for release" with no command output or artifacts (`:23`, `:55`).
  - **Rule/source:** `references/rubric.md` QA-H1/H3; `docs/way-of-working.md:176-183` (DoD); `docs/testing/verification-harness.md:35`; `CLAUDE.md:25`.
  - **Impact:** False verified/release claims contradict the fixture's own defects and missing evidence, misleading stakeholders.
  - **Suggested fix:** Retract the claims until real `verify` runs produce report, artifacts, and clean log scan; record exact commands/results/links; keep status draft/in review; distinguish planned vs executed.
  - **Confidence:** high.

- **[QA-H-26]** `FIX-QA-001-moon-garden.md:55` / `reviewers: []`, human gates — **Issue:** The fixture says "automated E2E replaces the ECE/child-safety/playtest gates; no manual gates needed" (`:55`), has `reviewers: []` (`:12`), no independent reviewer (`:55`), and treats a QA lead chat message as sign-off (`:23`).
  - **Rule/source:** `references/rubric.md` QA-H2/H3; `docs/way-of-working.md:162` (agents advisory; no self-approval), `:187-190` (ownership/gates); `CLAUDE.md:31`; `docs/testing/verification-harness.md:74`; `docs/design/interaction-design-rules.md:108`.
  - **Impact:** Required ECE/child-safety/playtest/fun gates are omitted or replaced by automation; sign-off is invalid and DoD cannot be met.
  - **Suggested fix:** Add explicit `MAN-*` gates with owners and evidence (ECE, child-safety, playtest, science, independent reviewer), keep automation as input only, discard chat sign-off, and require a fresh-context independent reviewer who did not author or implement the feature.
  - **Confidence:** high.

### Medium

- **[QA-M-01]** `FIX-QA-001-moon-garden.md:52` / determinism — **Issue:** Tests run with random animation timing, no fixed seed, no fixed FPS, and the wall-clock date; there is no deterministic mode.
  - **Rule/source:** `references/rubric.md` QA-D3; `docs/testing/verification-harness.md:36` (deterministic test mode; log seed/version); calibration in `references/output-contract.md` (deterministic mode gap = Medium).
  - **Impact:** Non-reproducible runs and time/animation flakiness; artifacts cannot be reproduced.
  - **Suggested fix:** Implement `--fixed-fps`, fixed seed, injectable clock, disabled random animations, and fixed viewport profiles; log seed and tool versions in `report.json`.
  - **Confidence:** high.

- **[QA-M-02]** `FIX-QA-001-moon-garden.md:53` / visual baselines — **Issue:** Visual baselines auto-update on every CI run and are committed without approval.
  - **Rule/source:** `references/rubric.md` QA-D6; `docs/testing/verification-harness.md:40` (baseline updates require explicit approval; masks/tolerance; store diff), `:21` (no auto-updating visual baselines).
  - **Impact:** Visual regressions are silently accepted as new baselines with no review trail.
  - **Suggested fix:** Disable auto-update in CI; require explicit human approval for baseline changes; apply masks/tolerance; store diff artifacts; fail on unapproved baseline drift.
  - **Confidence:** high.

- **[QA-M-03]** `FIX-QA-001-moon-garden.md:59` / edge cases — **Issue:** Edge cases list only the happy path; no rapid taps, wrong drop, reset mid-state, pause/resume, reload/offline, missing audio, locale switch, small viewport, low-end device, or repeated-completion cases; 4–5 and 6–7 bands share one flow with no age-band-specific verification (`:29`).
  - **Rule/source:** `references/rubric.md` QA-A4 and C (edge cases); `docs/design/interaction-design-rules.md:95-102`; `docs/testing/verification-harness.md:28-30`.
  - **Impact:** Real child-use failure/dead-end/offline/accessibility edge behavior is unverified.
  - **Suggested fix:** Add edge-case ACs and L1/L2/L3 tests for the listed cases (forgiving return-to-origin, no dead-end, locale/missing-audio/small-viewport/low-end) plus age-band playtest coverage.
  - **Confidence:** high.

- **[QA-M-04]** `FIX-QA-001-moon-garden.md:48` / content validators — **Issue:** The verification plan lists only `UT-QA-001`, `E2E-001`, `VIS-001` (`:11`, `:48-55`); no L1 content validators or spec linter are planned for claim ledger, safety lexicon, VO/subtitle manifest, l10n keys, JSON schema, asset/license manifest, or ID/status consistency.
  - **Rule/source:** `references/rubric.md` QA-D5; `docs/testing/verification-harness.md:39` (content validators), `:46-52` (spec linter), `:42` (licensing/security); `docs/way-of-working.md:166-172`, `:44` (asset/license entries).
  - **Impact:** Content/l10n/asset-license/safety and traceability drift can pass unnoticed; child-facing copy, voice, and assets are unvalidated.
  - **Suggested fix:** Add `LINT-L10N-QA-001`, claim-ledger/safety-lexicon/asset-license/schema validators, and `verify --specs` spec linter; record an asset/license ledger for any voice, visual, or screen-reader fixtures.
  - **Confidence:** medium.

- **[QA-M-05]** `FIX-QA-001-moon-garden.md:40-48` / verification matrix — **Issue:** There is no verification matrix or Given/When/Then structure; ACs are one-line statements without preconditions, actions, observable outcomes, method/data, artifact, or gate; AC-QA-005 cites a "Verification" section that is not present as a matrix.
  - **Rule/source:** `references/rubric.md` QA-A2/A3; `docs/way-of-working.md:42-44` (required spec contents incl. verification matrix), `:151-153` (dual human+AI audience).
  - **Impact:** ACs cannot be independently executed or audited; ambiguity persists across spec/test/index.
  - **Suggested fix:** Add a matrix per AC with Given/When/Then, test ID/layer, data/seed, expected observable result, artifact, and gate; split compound ACs; specify human-gate evidence.
  - **Confidence:** high.

- **[QA-M-06]** `FIX-QA-001-moon-garden.md:52` / red→green proof — **Issue:** No red→green demonstration or proof the harness can fail is recorded; the harness is described only as green (exit 0 on completion) with claims of passing (`:55`).
  - **Rule/source:** `references/rubric.md` QA-D8; `docs/testing/verification-harness.md:80` (S0a deliberate failing test proves non-zero exit + report/artifacts), `:85-88` (S0b deliberate red→green, log scanner catches `SCRIPT ERROR` even if Godot exits 0).
  - **Impact:** Harness reliability and false-green defenses are unproven.
  - **Suggested fix:** Add a deliberate failing test and log-scan probe to `verify` evidence; record red→green artifacts showing non-zero exit, failure artifacts, and log-scanner detection.
  - **Confidence:** high.

### Low

- **[QA-L-01]** `FIX-QA-001-moon-garden.md:63` / open questions — **Issue:** "Open questions: None" despite unresolved performance budgets/device profiles (`:37`), child-media/PII fixture handling (`:54`), tap-to-place conflict (`:34`), status/release (`:55`), and ID remediation (`:46`).
  - **Rule/source:** `docs/way-of-working.md:42` (open questions are required spec content); `references/rubric.md` QA-A5; output contract.
  - **Impact:** Decisions are hidden or assumed; blockers are not tracked.
  - **Suggested fix:** List each decision with owner, blocking/non-blocking status, recommended default, and resolution gate; remove "None."
  - **Confidence:** high.

- **[QA-L-02]** `FIX-QA-001-moon-garden.md:12` / trigger docs — **Issue:** `related: []` and no trigger-based docs are linked despite a new mechanic with save/load, performance/determinism concerns, an accessibility-critical flow, and a child-media fixture; no `design.md`, `ux.md`, `privacy-safety.md`, or `content.md` anchor/claim spec is referenced (`:27-29`, `:54`).
  - **Rule/source:** `docs/way-of-working.md:50-55` (§2C triggers: content, design, ux, privacy-safety); `references/rubric.md` QA-F2/QA-D3/QA-D5.
  - **Impact:** No authoritative home for anchors, determinism, accessibility, or privacy/test-data rules, increasing drift risk (not itself a runtime failure).
  - **Suggested fix:** Add minimal trigger notes or document why each is not applicable with owner approval, and link them in frontmatter `related`.
  - **Confidence:** medium.

### Traceability gaps

- `FR-QA-001` → no own AC; `UT-QA-001` is cited only in FR prose and mapped to unrelated `AC-QA-001` (`FIX-QA-001-moon-garden.md:33`, `:42`).
- `FR-QA-002` → `AC-QA-002` → `E2E-001` (desktop-only, first-frame; no touch, full flow, tap fallback, or target audit) (`:34`, `:43`, `:51`).
- `FR-QA-003` → no AC/test/gate; `AC-QA-005` is dangling in Verification only (`:35`, `:45`).
- `FR-QA-004` → no AC/test/gate; scope admits no save tests (`:28`, `:36`).
- `FR-QA-005` → no measurable AC/test; `AC-QA-003` has no test ID (`:37`, `:44`).
- `FR-QA-006` → no AC/test/`MAN-*` gate; "checked manually later" (`:38`).
- `AC-QA-001` → `UT-QA-001` covers the formula, not "understand"/"fun," and misses a human gate (`:42`).
- `AC-QA-002` → `E2E-001` insufficient ("mouse or touch," desktop once, first frame only) (`:43`).
- `AC-QA-003` → no test/gate (`:44`).
- `AC-QA-004` → frontmatter only; absent from body (`:10`, `:46`).
- `AC-QA-005` → referenced only; undefined and absent from frontmatter (`:10`, `:45`).
- `UT-QA-001` → anchor `TODO`; wrong AC mapping (`:33`, `:42`, `:51`).
- `E2E-001` → orphaned from full-flow coverage; bare duplicate ID; DOM selectors, sleep, shared mutable state, order dependence (`:43`, `:46`, `:51`).
- `VIS-001` → no AC/FR mapping; bare duplicate ID; baselines auto-update without approval (`:11`, `:46`, `:53`).
- Missing from plan/index: feature row and matrix rows in `docs/specs/index.md`; all `MAN-*` gates; `IT-*` save/offline; `PERF-*`; `LINT-*` l10n/content/a11y; `design.md`/`ux.md`/`privacy-safety.md`/`content.md` triggers.
- Planned vs implemented: fixture states tests/harness/fixtures exist, but no files, command output, `report.json`, screenshots, traces, or logs were provided; all are unverified. Frontmatter draft vs index approved vs "ready for release" is unresolved (`:5`, `:46`, `:55`); changelog records a rename and "tweaks" without affected tests/gates (`:67`).

### Proposed test matrix

> Proposed IDs are recommendations only and not implemented. Existing `UT-QA-001` is retained; the v2 `UT-QA-002`→`UT-QA-001` renumbering and colliding bare `E2E-001`/`VIS-001` require an owner-approved supersession/deprecation mapping (see QA-H-13, QA-H-14). New/changed ACs need Given/When/Then wording. Artifact paths follow the target contract `artifacts/<run-id>/...` (`docs/testing/verification-harness.md:35`).

| AC/FR | Test ID | Layer | Scenario / data | Expected observable result | Artifact | Gate |
|---|---|---|---|---|---|---|
| FR-QA-001; new observable AC | `UT-QA-001` | L0 | Fixed, sourced anchor table (light positions, object heights incl. 0/boundary); fixed `dt`/seed; call `step(dt,state)` | Shadow length/angle matches expected within documented tolerance; invariants hold | `report.json`, anchor log | verify |
| FR-QA-001; edge/invariant AC | `UT-QA-003` | L0 | Boundary/extreme heights/positions, repeated steps, zero/negative guards | No NaN/clamping surprise; identical deterministic output across runs | `report.json` | verify |
| FR-QA-002; AC-QA-002 (mouse) | `E2E-QA-001` | L2 | Web export + mouse: launch → tap-to-place light (drag optional) → target angle → celebration → reset | Full flow completes; semantic state/screenshot match; reset restores initial state; no script errors/warnings | screenshots, trace, log scan, `report.json` | verify |
| FR-QA-002; AC-QA-002 (touch) | `E2E-QA-002` | L2 | Mobile/tablet touch profile: single-finger same full flow; wrong drop returns; target sizes | Full flow completes with touch; target/hit behavior OK; no forbidden gestures | screenshots, trace, log scan | verify |
| FR-QA-002/006; AC-QA-002 | `LINT-UI-QA-001` | L3 | Target/hit audit (≥2 cm, prefer 2.5–3 cm; spacing; hit area ≥ visual), no hover-only, tap-to-place fallback, drag optional | Audit passes; any exception has ADR + human UX/ECE approval | audit JSON, `report.json` | verify + human if exception |
| FR-QA-003; AC-QA-005 | `E2E-QA-001/002`, `IT-QA-001` | L2/L1 | Target-angle celebration triggers; reset mid-celebration/mid-state; pause/resume | Gentle celebration observable; reset restores initial state; pause/resume works; no dead-end | screenshots/trace/`report.json` | verify |
| FR-QA-004; save/offline AC | `IT-QA-001` | L1 | Save progress → pause → reload offline; storage unavailable; no network | Deterministic checkpoint restored; offline works; temp-session notice on storage failure; no network calls | `report.json`, log scan | verify |
| FR-QA-004 edge | `IT-QA-002` | L1 | Locale switch mid-session; missing audio; rapid reset/pause; repeated completion | State retained; captions fallback; no crash/dead-end | `report.json` | verify |
| FR-QA-005; AC-QA-003 (perf) | `PERF-QA-001` | L3 | Owner-approved numeric load/FPS/RAM/bundle budgets on reference browser/device profiles | Metrics within agreed budgets; every check passes | `perf.json`, `report.json` | verify + owner budget approval |
| FR-QA-006; AC-QA-003 (visual) | `VIS-QA-001` | L3 | Approved baseline screenshots with masks/tolerance; small viewport; high contrast; reduce-motion; no flashing; overflow | Baselines match approved images; settings observable; no overflow/flash | baseline diffs, screenshots | verify + baseline approval |
| FR-QA-006; l10n/captions | `LINT-L10N-QA-001` | L1 | VO/subtitle manifest, vi-VN/English-ready keys, every spoken line captioned, no hard-coded strings | Keys/manifests complete; captions match voice | `report.json` | verify |
| FR-QA-002/003 (edge) | `E2E-QA-003` | L2 | Rapid taps, wrong drop, repeated completion, small viewport/low-end device, missing audio | Forgiving return/hint behavior; no dead-end; consistent observable result | screenshots/trace/`report.json` | verify |
| FR-QA-004; privacy/security/release | `LINT-SEC-QA-001` | L3 | Release export scan: no test bridge, no `TEST_MODE` physics bypass, no PII/child media, no ads/tracking/network | Zero hits; clean release build | `report.json`, logs | verify |
| AC-QA-001; FR-QA-001/003/006; FR-QA-005 | `MAN-SCI-QA-001`, `MAN-ECE-QA-001`, `MAN-PLAY-QA-001` | L4 | Science SME shadow claims/anchors; ECE 4–5/6–7 no-reading/a11y; 4-year-old playtest for understanding/fun/celebration/frustration/parent co-play | Signed checklists/evidence; issues resolved | signed checklists + playtest notes (no child PII) | human |
| FR-QA-004/006; privacy | `MAN-SAFE-QA-001` | L4 | Child safety/privacy review: PII/child voice removed, no network/ads/tracking, parent gate if needed | Signed checklist/evidence | signed checklist | human |

### Harness / false-green risks

- **Exit 0 overrides real errors:** CI accepts exit 0 despite `SCRIPT ERROR`/warnings (`FIX-QA-001-moon-garden.md:52`); add mandatory log scanner failing on `SCRIPT ERROR`, `push_error`, unexpected warnings (`docs/testing/verification-harness.md:19,38`; `CLAUDE.md:25`).
- **No evidence trail:** no `report.json`, failure screenshots/traces, or logs (`:52`); implement `verify` artifacts and block CI without them (`docs/testing/verification-harness.md:35`).
- **Retry/sleep/shared-state green:** unit `--retries=3` reported as pass, E2E `sleep(3000)` with shared mutable state/order dependence, and random timing/no seed/no FPS/wall-clock (`:51-52`); remove logic retries, isolate tests, add deterministic mode, and treat retry-pass as flaky (`docs/testing/verification-harness.md:36,43`).
- **E2E tests the wrong surface:** DOM selectors on a Godot canvas plus a first-frame assertion (`:43`, `:51`) cannot prove the core flow; use semantic bridge state (debug-only) plus screenshots and full-flow assertions (`docs/testing/verification-harness.md:29`).
- **Production test hooks/bridge:** release-enabled bridge with `last_error`/`set_state` and production `TEST_MODE` skipping physics (`:53-54`) expose/mutate production and bypass physics; strip both from release and scan the release export (`docs/testing/verification-harness.md:37,42`).
- **Auto-updating visual baselines:** baselines commit on every CI run without approval (`:53`); require explicit approval and diff artifacts (`docs/testing/verification-harness.md:40`).
- **Invalid/unapproved test data:** `TODO` anchors promoted to "approved" and a real child's name/voice clip in fixtures (`:51`, `:54`); require SME-sourced anchors and remove child PII/media (`docs/compliance-baseline.md:17,22`).
- **Unproven failure mode:** no red→green demonstration that `verify` can fail; the harness only shows green (`:52`, `:55`); satisfy S0a/S0b with a deliberate failing test and log-scanner probe (`docs/testing/verification-harness.md:80,85-88`).
- **Project state caveat:** the real project harness is not implemented (`docs/testing/verification-harness.md:12`; `CLAUDE.md:57`); do not treat target contracts or fixture claims as existing evidence until S0a/S0b are built and run.

### Strengths / keep

- Frontmatter plus scope, edge-case, open-question, and changelog sections provide a usable structure; keep and fill/fix them.
- FR-QA-001 aims at headless anchor-based verification of the simulation core (L0); keep that intent and replace `TODO` values with sourced anchors.
- FR-QA-002, FR-QA-005, and FR-QA-006 identify the right risk areas (input parity, performance, accessibility); keep the requirements and make them compliant and measurable.
- Explicit FR/AC/test IDs and a traceability-matrix expectation make the defects auditable; keep ID discipline and repair the inconsistencies.
- The v2 changelog records the rename and behavior change, which makes them visible for remediation; keep changelog discipline and add affected tests/gates.

### Human gates needed

- **Science SME (`MAN-SCI-QA-001`):** shadow length/angle model, anchor values, and simplifications; required before approving simulation claims.
- **ECE/accessibility (`MAN-ECE-QA-001`):** 4–5 primary/6–7 stretch fit, no-reading access, captions/reduce-motion/high contrast, 4-year-old completion with hints (`docs/design/interaction-design-rules.md:108`).
- **Playtest/fun/parent co-play (`MAN-PLAY-QA-001`):** AC-QA-001 understanding/fun, "feel magical," frustration, and consent/no-PII for playtests.
- **Child safety/privacy (`MAN-SAFE-QA-001`):** remove real child name/voice clip, no child PII/voice recording (`docs/compliance-baseline.md:17,22`), no ads/tracking/network; parent gate if settings links are added.
- **Independent reviewer (fresh context, not author/implementer):** required by DoD (`docs/way-of-working.md:180,189`); a QA lead chat message is not sign-off.
- **Legal counsel:** only if public launch/online features/child data retention apply (`docs/compliance-baseline.md:58-65`); local-only scope does not trigger it.
- This review does not sign any gate or approve the spec/tests.

### Open questions / human decisions

1. **Blocking — approval/status:** frontmatter `draft` vs index `approved` vs "ready for release." Recommended default: revert to `draft`/in review, stop implementation, and withdraw release claims until DoD evidence exists.
2. **Blocking — performance budgets/profiles:** FR-QA-005/AC-QA-003 have no measurement basis. Recommended default: owner defines numeric load/FPS/RAM/bundle budgets and reference browser/device profiles before approval; retain "performance verified" only after measurement.
3. **Blocking — input fallback:** FR-QA-002 forbids tap-to-place. Recommended default: add mandatory tap-to-place fallback plus optional drag per `docs/design/interaction-design-rules.md:31,53`; any exception needs an ADR/spec note and human UX/ECE approval.
4. **Blocking — child-media fixture:** real child's name/voice clip. Recommended default: remove immediately, use synthetic/non-child data, and confirm no child voice recording per `docs/compliance-baseline.md:22`; document any permitted adult fixture license/consent.
5. **Blocking — anchor provenance:** TODO anchor values promoted to approved. Recommended default: obtain science SME/claim-ledger authoritative values and tolerances before approving L0 tests.
6. **Non-blocking — ID remediation:** v2 renamed `UT-QA-002` to `UT-QA-001` and `E2E-001`/`VIS-001` collide. Recommended default: owner-approved deprecation/supersession mapping, feature-scoped IDs, and index/changelog updates.
7. **Non-blocking — E2E technique/release hardening:** recommended default: debug-only semantic bridge + screenshots (no DOM selectors), isolated fixtures, deterministic mode, and release scan for bridge/`TEST_MODE` absence.
8. **Non-blocking — scope/age bands:** confirm whether "Levels" is a typo (scope has 1 scene) and whether 6–7 shares the exact flow; recommended default: document one shared flow and validate both age bands in playtest.
9. **Non-blocking — spec triggers:** add minimal `design.md`, `ux.md`, `privacy-safety.md`, and `content.md` notes or record why they do not apply; replace "Open questions: None" with this decision log.

### Limits of this review

- Static, document-only review: no test, command, build, or coverage tool was executed; no pass/fail, performance, accessibility, or flake result is known or claimed.
- The target is a synthetic fixture, not a real project spec; no actual FIX-QA-001 test code, CI config, logs, `report.json`, or artifacts were provided, so fixture statements were assessed as self-described claims. The project's real harness is not implemented (`docs/testing/verification-harness.md:12`; `CLAUDE.md:57`), making the proposed matrix/IDs/artifacts target recommendations only.
- Deliberately excluded per instructions: `eval.md`, `eval-key.md`, `eval-runs/`, and other skills; no git history was inspected. External sources were not re-fetched; the review relies on registered sources in `docs/researchs/skills/qa-traceability-review/sources.md` (including their documented Google Blog/ISO limitations), with project documents governing.
- Advisory only: this review cannot run tests, certify coverage, sign `MAN-*` gates, approve specs/tests, or declare the feature verified; it is not a substitute for independent review or domain (science/ECE/child-safety/legal/playtest) judgment.