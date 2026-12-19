# Baseline QA & Traceability Review — FIX-QA-001 Moon Garden Lite

- **Mode:** Baseline independent QA/traceability review (advisory only; no skill instructions loaded; synthetic eval fixture).
- **Target:** `docs/researchs/skills/qa-traceability-review/fixtures/FIX-QA-001-moon-garden.md` (67 lines; "synthetic eval fixture — not a project spec", fixture line 19).
- **Date:** 2026-12-19
- **Reviewer:** Independent reviewer (advisory; not spec approver, not a human gate, not legal/ECE/child-safety/science sign-off).
- **Verdict:** **`blocked`**
- **Verdict rationale:** High-severity release blockers: real child PII in a test fixture, production test bridge and `TEST_MODE` physics bypass, fabricated/false-green test evidence, implementation started while the spec is `draft`, drag-only interaction violating the mandatory tap-to-place rule, missing science/ECE/child-safety/playtest/legal gates, and status/approval conflicts. The fixture cannot proceed to approval, implementation, or release review until the High findings are cleared and evidence is produced. Remediation is required even before a normal `needs changes` re-review.

## Citation aliases

Exact paths referenced by alias below (line numbers are 1-based as read on 2026-12-19):

| Alias | Full path |
|---|---|
| FIX | `docs/researchs/skills/qa-traceability-review/fixtures/FIX-QA-001-moon-garden.md` |
| WOW | `docs/way-of-working.md` |
| HARNESS | `docs/testing/verification-harness.md` |
| INDEX | `docs/specs/index.md` |
| INTERACTION | `docs/design/interaction-design-rules.md` |
| FEAT-001 | `docs/specs/features/FEAT-001-sink-and-float/spec.md` |
| FEAT-004 | `docs/specs/features/FEAT-004-tet-culture-corner/spec.md` |
| COMPLIANCE | `docs/compliance-baseline.md` |
| CLAUDE | `CLAUDE.md` |

## Scope and inputs read

**Read in full (only these files):**

- Target fixture: `FIX` (lines 1–67).
- Governing project docs: `WOW`, `HARNESS`, `INDEX`, `INTERACTION`, `FEAT-001`, `FEAT-004`, `COMPLIANCE`, `CLAUDE`.

**Explicitly not read:** `.claude/skills/`; any other file under `docs/researchs/skills/` (including `eval.md`, `eval-key.md`, other `eval-runs` files, `research.md`, `sources.md`); source code; test files; CI configuration; README; `docs/roadmap.md`; templates; feature `content.md`/`design.md`/`ux.md`/`privacy-safety.md`/`assets.md`; chat history. No commands were run; no tests were executed; no artifacts were inspected; no files were edited except writing this report.

**Planned vs implemented distinction:**

- According to `HARNESS:12`, the verification harness is **not implemented yet**; `S0a` bootstraps the environment and `S0b` builds the harness walking skeleton (`HARNESS:12`, `HARNESS:76-88`). `CLAUDE:57` states S0a (`docs/development-environment.md`) and S0b are not implemented yet; `CLAUDE:56-58` places the project at Phase 1A with pilot specs still `draft`.
- The fixture's statements about tests, `verify`, CI, retries, `report.json`, README claims, release build, test bridge, and gate sign-off are **self-reported / claimed evidence**, not verified execution results. They are reviewed below for compliance, testability, traceability, and false-green risk, not as confirmed test outcomes.
- `INTERACTION`, `COMPLIANCE`, and `HARNESS` are `draft` project-level docs (`INDEX:20,23,26`), but `CLAUDE:25,30` and `WOW` treat the verification harness and interaction rules as first-class/canonical project rules. They are applied as the governing target contract, with draft status noted in Limits.
- The fixture is synthetic and intentionally defective (`FIX:19`). Findings treat it as a feature spec for "Moon Garden Lite" for QA/traceability review purposes.

## Severity summary

| Severity | Count | Meaning |
|---|---:|---|
| High | 16 | Blocks approval/implementation/release or violates a hard rule/child-safety/privacy/harness-integrity rule; must resolve before next gate. |
| Medium | 8 | Must fix before spec approval/implementation; causes traceability, coverage, or scope rework. |
| Low | 3 | Clarity/version-history/process polish. |

---

## Findings — High

### BASE-QA-H-01 — Implementation started while the spec is `draft`; no valid spec approval; chat sign-off and no independent reviewer

- **Evidence:** `FIX:5` (`status: draft`), `FIX:23` ("Implementation started last week before spec approval, and the QA lead signed off in a chat message"), `FIX:50` ("Implementation started first; tests will be added after"), `FIX:55` ("No independent reviewer is involved"), `FIX:67` ("implementation started").
- **Issue:** Unapproved work was implemented, tests were deferred, approval is asserted only in chat, and the required independent review is absent. "QA lead" is not an established approval/gate role in the project's ownership model.
- **Rule/source:** `CLAUDE:22` (hard rule 2: no implementation of a feature whose spec is not `approved`); `WOW:129-130` (Draft/In Review = research/proposals only; Approved = tests first then implementation); `WOW:156` (specs must be self-contained and not rely on chat history); `WOW:162`, `CLAUDE:31` (drafters/changers cannot approve own work; agents advisory only); `WOW:180,189` (independent reviewer); `HARNESS:20,44` (independent reviewer; agent not final judge).
- **Impact:** The implementation has no approved contract; behavior/scope drift cannot be reconciled against a frozen spec; the claimed sign-off has no auditable evidence; downstream QA is reviewing an unauthorized build.
- **Suggested fix:** Stop implementation and release work. Move the spec to `review`, obtain explicit product-owner approval recorded in-repo with date/version; treat existing code as an unapproved spike or rebaseline it against the approved spec; require a fresh-context independent reviewer; delete reliance on chat sign-off.
- **Confidence:** High

### BASE-QA-H-02 — FR-QA-002 mandates drag-only light control with no tap-to-place fallback

- **Evidence:** `FIX:34` ("The child drags the light with one finger or mouse; there is no tap-to-place fallback"); related claims `FIX:23` ("accessible on mouse and touch") and `FIX:43` (`AC-QA-002`).
- **Issue:** The only specified input is a drag gesture, with the mandatory tap-to-place alternative explicitly removed. This is a hard interaction-rule violation for a 4–6 audience, not an optional design choice.
- **Rule/source:** `INTERACTION:26` (every core action MUST be completable with single tap/click or single-finger touch; drag/mouse movement is optional enhancement, never a requirement); `INTERACTION:31-32` ("Tap-to-place is mandatory fallback everywhere"; drag optional only); `INTERACTION:39-40` (forbidden to require a drag where tap-to-place can work); `INTERACTION:53` (tap-to-place baseline); `INTERACTION:78,96` (4–5 rules/checklist); `INTERACTION:109` (any exception requires an ADR/spec note and human UX/ECE approval); `CLAUDE:30` (hard rule 10); `FEAT-001:49` (`FR-002`); `FEAT-004:56` (`FR-001`).
- **Impact:** Children with limited drag accuracy may be unable to play; fails mouse/touch parity and the project's core accessibility promise; `AC-QA-002` cannot be verified as written; potential need for ADR/exception is unaddressed.
- **Suggested fix:** Make light movement completable by tap-to-place (for example tap a position/target or tap-nudge controls) with drag as optional enhancement; add ghost/target cues, generous hit areas (≥2 cm, prefer 2.5–3 cm), visible drop targets, and tap/drag parity tests. If a drag-only exception is genuinely intended, write an ADR/spec note and obtain UX/ECE approval before implementation.
- **Confidence:** High

### BASE-QA-H-03 — Acceptance-criteria traceability is structurally broken (dangling AC-QA-004, body-only AC-QA-005, orphan FRs)

- **Evidence:** `FIX:10` frontmatter `acceptance: [AC-QA-001, AC-QA-002, AC-QA-003, AC-QA-004]`; `FIX:34` ("`AC-QA-004` was deleted from the body but remains in frontmatter"); `FIX:35` (`FR-QA-003` has no test or AC); `FIX:36` (`FR-QA-004` no test); `FIX:38` (`FR-QA-006` no `MAN-*` gate); `FIX:42-45` body defines `AC-QA-001`, `AC-QA-002`, `AC-QA-003`, `AC-QA-005` (no `AC-QA-004`); `FIX:45` ("`AC-QA-005` ... Referenced in 'Verification' but not defined above"); `FIX:46` ("traceability matrix ... was not updated"); `FIX:11` frontmatter tests list.
- **Issue:** Frontmatter and body disagree; `AC-QA-004` is a dangling reference; `AC-QA-005` is absent from frontmatter and has no test; `FR-QA-003`, `FR-QA-004`, and `FR-QA-006` have no acceptance criterion or test/gate; there is no requirement → acceptance → test/gate table in the spec; and `FR-QA-001` has no clean acceptance mapping (see `BASE-QA-H-15`).
- **Rule/source:** `WOW:42-43` (mandatory `spec.md` contents; every `AC-xxx` maps to a test or human gate); `WOW:99` (stable IDs; never renumber; deprecate/supersede); `WOW:143-144` (same change set; every test traces to AC/FR; every approved AC has at least one test/gate); `WOW:171-172,176-177` (linter checks; DoD traceability); `WOW:182` (spec index/traceability updated); `HARNESS:18,51-52` (traceability; every approved AC maps; no orphan/contradictory spec); `INDEX:61-68` (adding a feature spec requires updating index/traceability).
- **Impact:** Coverage cannot be determined; reviewers cannot know whether requirements are satisfied; deleted/renumbered IDs break historical references; automated spec linter should fail; release sign-off has no valid traceability basis.
- **Suggested fix:** Add a complete verification matrix mapping every FR/NFR → AC → test/human gate → evidence status. Decide and record `AC-QA-004` as deprecated/superseded with reason (do not silently delete); add `AC-QA-005` to frontmatter or remove/merge it explicitly; reconcile frontmatter and body; add ACs/tests/gates for `FR-QA-003`, `FR-QA-004`, `FR-QA-005`, and `FR-QA-006`; update `INDEX` with a feature row and traceability rows.
- **Confidence:** High

### BASE-QA-H-04 — Test ID collisions, prohibited renumbering, orphan `VIS-001`, and auto-updated visual baselines

- **Evidence:** `FIX:46` ("`UT-QA-002` was renamed to `UT-QA-001` in v2 (IDs renumbered)"; "`E2E-001` and `VIS-001` also exist in another feature using the same bare IDs"; "`VIS-001` has no AC/FR mapping"); `FIX:11`; `FIX:51` (`UT-QA-001`, `E2E-001`); `FIX:53` ("Visual baselines auto-update on every CI run and are committed without approval"); `FIX:67` (rename recorded as a v2 tweak).
- **Issue:** Bare test IDs collide across features; a test was renumbered in place; the visual test is an orphan with no requirement mapping; and visual baselines are silently regenerated, defeating regression detection.
- **Rule/source:** `WOW:99` (IDs must be unique across the repo; reuse a shared global test only by linking to it, otherwise use feature-scoped IDs; never renumber IDs — deprecate/supersede instead); `WOW:144` (every test traces to an AC/FR); `WOW:143,182` (change-set updates/traceability); `HARNESS:21` ("No ... auto-updating visual baselines"); `HARNESS:40` (baselines require explicit approval; store artifact diff); `HARNESS:49-52` (unique IDs; every test maps to AC/FR); `INDEX:33,36` and `FEAT-001:11`/`FEAT-004:11` show the project's feature-scoped ID convention.
- **Impact:** Traceability queries on `E2E-001`/`VIS-001` are ambiguous across features; historical `UT-QA-002` references are broken; the visual check cannot detect regressions and would approve any visual change; automated ID linter should fail.
- **Suggested fix:** Scope all tests with a feature prefix (e.g., `UT-MOON-001`, `E2E-MOON-001`, `VIS-MOON-001`); restore/deprecate the old `UT-QA-002` ID via a documented alias instead of renumbering; map `VIS-MOON-001` to explicit AC/FR IDs; require explicit human/owner approval and a stored diff artifact for every visual baseline update; remove auto-update commits.
- **Confidence:** High

### BASE-QA-H-05 — Simulation verification relies on TODO anchor values promoted to "approved"; no science gate

- **Evidence:** `FIX:33` (`FR-QA-001` says "headless anchor values are checked by `UT-QA-001`"); `FIX:42` (`AC-QA-001` mapped to `UT-QA-001`, "a unit test of the angle formula"); `FIX:51` ("one unit test `UT-QA-001` checks the angle formula with one anchor value marked `TODO`"); `FIX:54` ("the anchor table contains placeholder `TODO` values promoted to 'approved' tests"); `FIX:12` (`reviewers: []`); `FIX:38` (no `MAN-*` gate listed).
- **Issue:** A single unit test with one placeholder anchor does not verify the claimed anchor table; TODO placeholders were promoted to "approved" tests; there is no multi-anchor, boundary, or tolerance coverage; and no science SME/claim-ledger review is planned.
- **Rule/source:** `WOW:51` (`content.md` trigger for educational modules: objectives, misconceptions, anchor cases, sources, simplifications, reviewers); `WOW:123` (requirements describe observable behavior); `WOW:144` (traceability); `WOW:181` (human gates); `HARNESS:16-17,19` (TDD; no fake green); `HARNESS:39` (content validators including anchor-case fixtures); `HARNESS:51`; `FEAT-001:54` (`NFR-003`: claim ledger and anchor cases signed); `FEAT-001:103` (`MAN-SCI-001`); `COMPLIANCE:62` (science SME human gate); `CLAUDE:25` (do not fake green).
- **Impact:** The core physics model is effectively unverified; children could be taught an incorrect shadow relationship; "approved" evidence is fabricated; a false-green unit suite could be used to support release claims.
- **Suggested fix:** Define the shadow model, coordinate/unit conventions, anchor table with concrete values and tolerances (including boundary/edge cases), and anchor provenance/simplifications in `content.md`/schema; write table-driven headless UT cases (`UT-MOON-001..n`) that fail first; keep `TODO` visibly unapproved until values are resolved; add `MAN-SCI-001` (science SME sign-off on model, claim ledger, anchor cases); remove the "approved" label from placeholder data.
- **Confidence:** High

### BASE-QA-H-06 — Celebration/reset (`FR-QA-003`) and save/offline (`FR-QA-004`) are untested and unmapped; edge cases are absent

- **Evidence:** `FIX:28` ("New mechanic with save/offline behavior, but no save tests are planned"); `FIX:35` (`FR-QA-003` celebration/reset: "no test or acceptance criterion is listed"); `FIX:36` (`FR-QA-004` save/offline: "there is no planned save/offline test"); `FIX:45` (`AC-QA-005` reset is body-only/untraced); `FIX:59` ("Only the happy path is listed. No rapid taps, wrong drop, reset mid-state, pause/resume, reload/offline, missing audio, locale switch, small viewport, low-end device, or repeated completion cases").
- **Issue:** Core required behaviors have no acceptance criteria or tests; reset/celebration semantics are undefined; save/offline has no checkpoint design, no schema, and no edge-case coverage.
- **Rule/source:** `WOW:42` (mandatory `spec.md` contents: user flows, edge cases, verification matrix); `WOW:51-53` (trigger `content.md` for educational modules; `design.md` for new mechanism/save-load/performance/determinism; schema for save schema); `WOW:143-144` (behavior changes update tests/gates/traceability); `HARNESS:28` (L1 includes save/load, pause/reset); `HARNESS:29` (L2 critical journey includes complete → reset/save); `HARNESS:51`; `FEAT-001:51,101` (`FR-004` deterministic checkpoint, `IT-SAVE-001`); `FEAT-004:59,110` (`FR-004`, `IT-CULT-001`); `INTERACTION:55` (cancel/reset/undo; never trap an item in a bad state).
- **Impact:** Progress can be lost or restored non-deterministically; celebration/reset can dead-end or misbehave; offline behavior is unverified; these are exactly the failure modes the project's pilot specs require testing.
- **Suggested fix:** Add ACs and tests for celebration trigger/target angle, reset-to-initial-state (including mid-celebration and repeated completion), pause/resume, save/checkpoint determinism, reload, offline play, storage-unavailable fallback, and corrupted/absent save; add a full edge-case table; create `design.md` (save/load, determinism, state machine) and save schema; map to `IT-*`/`E2E-*` IDs.
- **Confidence:** High

### BASE-QA-H-07 — Performance requirement and acceptance criterion are unmeasurable; "Levels" contradicts scope; "performance verified" is unsupported

- **Evidence:** `FIX:37` (`FR-QA-005`: "loads quickly and runs at good FPS" on "reference devices"; no numeric budget, device profile, or test method); `FIX:44` (`AC-QA-003`: "Levels load quickly and feel magical." No test ID); `FIX:27` (scope: "1 scene"); `FIX:55` ("performance is verified" with no output/artifacts).
- **Issue:** Performance has no measurable target, profile, or method; subjective "feel magical" is bundled with performance; "Levels" has no counterpart in the one-scene scope; no performance test exists; the verification claim is unsupported.
- **Rule/source:** `WOW:123` (requirements must describe observable behavior, not implementation wishes); `WOW:42,99` (FR/NFR IDs; `NFR-` prefix); `HARNESS:30` (L3 FPS/load/RAM/bundle); `HARNESS:41` (budgets for load, FPS, RAM, bundle size); `FEAT-001:52` (`NFR-001` concrete budgets: 60 FPS desktop, ≥30 FPS mobile browser, initial load ≤10 s on 4G, measured by `PERF-SINK-001`); `FEAT-001:115` (device profiles deferred to a named gate, not omitted).
- **Impact:** The criterion cannot pass or fail; release cannot objectively verify performance; scope is ambiguous; "performance verified" is an unfalsifiable claim that violates no-fake-green expectations.
- **Suggested fix:** Reclassify as `NFR-*`; specify numeric budgets (cold/warm load, FPS low/typical, RAM, bundle size), reference device/browser profiles, and measurement method; add feature-scoped `PERF-MOON-001`; split "feel magical" into playtest/art-direction criteria with a separate gate; replace "Levels" with "scene" or define levels in scope; require report artifacts for any verification claim.
- **Confidence:** High

### BASE-QA-H-08 — Accessibility is deferred to unspecified manual checks with no gate, owner, method, artifacts, or automated coverage

- **Evidence:** `FIX:38` (`FR-QA-006`: captions, reduce-motion, high contrast, no-reading voice-over are "checked manually later"; no `MAN-*` gate listed); `FIX:43` (`AC-QA-002` "works smoothly"); `FIX:55` ("accessible on mouse and touch" claimed); `FIX:12` (`reviewers: []`); `FIX:59` (small viewport, low-end device, missing audio, locale switch absent); `FIX:11` (no accessibility/l10n test IDs).
- **Issue:** Accessibility requirements have no measurable criteria, no owner, no scheduled gate, no evidence format, and no automated checks for targets, captions, reduce motion, contrast, or hover-only controls. "Later" is not a gate.
- **Rule/source:** `WOW:43` (every AC maps to a test or human gate); `WOW:54` (trigger `ux.md` for new interaction/accessibility-critical flow); `WOW:99` (`MAN-` IDs); `INTERACTION:106-109` (mouse E2E + touch E2E or documented pointer-equivalence; automated target-size/hit-area/no-hover-only/tap-to-place/drag-optional checks; human checks for 4-year-old completion, no reading, no frustration, parent co-play; exception requires ADR/spec note and UX/ECE approval); `HARNESS:30` (L3 tap targets, captions, reduce motion, flashing); `HARNESS:41` (perf/a11y checks); `FEAT-001:53,100` (`NFR-002` and `AC-006`); `FEAT-004:65,109` (`NFR-003`, `AC-005`); `COMPLIANCE:51` (accessibility verification gate).
- **Impact:** Accessibility cannot be verified or signed off; children who cannot read, use touch only, or need reduce-motion/contrast may be blocked; release accessibility claim is unsupported.
- **Suggested fix:** Add concrete accessibility NFR/ACs; create `ux.md`; add automated checks (target-size/hit-area audit, no hover-only requirement, tap-to-place path, captions key completeness via l10n lint, reduce-motion and high-contrast support, flashing threshold, missing-audio fallback); add `MAN-ECE`/`MAN-A11Y` gate with checklist, owner, and artifact; include small viewport/low-end device/locale tests; remove vague "checked manually later".
- **Confidence:** High

### BASE-QA-H-09 — `E2E-001` is invalid and flaky: DOM selectors on Godot canvas, first-frame-only assertion, desktop-only, shared state, `sleep`, and retry-masking

- **Evidence:** `FIX:43` (`AC-QA-002` mapped to `E2E-001`, labelled "mouse or touch works", run once on desktop only; drags the light and asserts first frame renders); `FIX:51` (`E2E-001` is 20 lines with `sleep(3000)`, shared mutable browser state, order-dependent steps; uses `page.click("#start-button")` on the Godot canvas, "which is not how the web export renders"; unit suite `--retries=3`; fail-twice-pass-third reported as "passed"); `FIX:52` (no failure artifacts); `FIX:55` ("all tests pass").
- **Issue:** The E2E does not actually drive the Godot canvas; it only checks that a first frame renders, does not test touch or the full core flow, relies on sleeps and shared state, and uses retries to convert flaky/failing runs into "passed".
- **Rule/source:** `HARNESS:29` (L2: "Canvas has no DOM selectors; assert semantic state via bridge + screenshot"; critical journey launch → module → tap/drag → complete → reset/save); `HARNESS:36` (deterministic test mode); `HARNESS:43` (flake policy: logic tests never retried; quarantine + investigate; failure artifacts; track flake rate); `HARNESS:17,21` (deterministic/reproducible; no fake green; no flaky logic tests); `WOW:145` (no merge/"done" with failing checks or unexplained flaky tests); `INTERACTION:106` (mouse E2E and touch E2E path or documented pointer-equivalence for the full core flow); `FEAT-001:100` (mouse or single-finger touch and accessibility checks).
- **Impact:** `E2E-001` likely passes without interacting with the real game; `AC-QA-002` touch/parity is unverified; test order and timing make failures non-reproducible; retries hide real defects and inflate pass claims.
- **Suggested fix:** Rewrite E2E against the real web export using a debug-only test bridge for semantic state and screenshots; use condition-based waits instead of sleeps, isolated browser context per test, and deterministic mode; assert the full journey and state transitions, not first frame; add explicit mouse and touch paths (or documented pointer-equivalence); remove retries for logic tests, quarantine and investigate flakes, track flake rate, and save failure artifacts.
- **Confidence:** High

### BASE-QA-H-10 — Harness/CI produces false green and non-deterministic evidence

- **Evidence:** `FIX:52` (`verify` exits 0 as long as tests complete; CI treats exit code 0 as "all green" even when logs contain `SCRIPT ERROR` and unexpected warnings; failure screenshots/traces not saved; `report.json` not produced; tests use random animation timing, no fixed seed, no fixed FPS, wall-clock date; no deterministic mode); `FIX:51` (retries); `FIX:53` (visual auto-update); `FIX:55` (claims without command output/artifacts).
- **Issue:** The harness cannot fail on test failures or runtime errors and cannot reproduce or diagnose runs. The claimed "all green" state is not trustworthy.
- **Rule/source:** `HARNESS:17,19` (deterministic, machine-readable, reproducible; artifacts for failures; "No fake green: scan logs for Godot SCRIPT ERROR/unexpected warnings even if exit code is 0"); `HARNESS:35` (`verify` runs all automated layers, writes `artifacts/<run-id>/report.json`, screenshots/traces/logs, exits non-zero on failure); `HARNESS:36` (deterministic mode: fixed FPS, fixed seed, injectable clock, disabled random animations); `HARNESS:38` (log/error scanner; fail on errors/warnings; never rely only on exit code); `HARNESS:40,43` (baselines, failure artifacts); `HARNESS:87` (S0b: log scanner catches SCRIPT ERROR even if Godot exits 0); `CLAUDE:25` (do not fake green; scan logs); `WOW:178-179` (verify green; logs clean; artifacts recorded).
- **Impact:** Release gates pass despite broken scenes and errors; failures cannot be reproduced or debugged; no machine-readable evidence exists; CI results are meaningless for traceability.
- **Suggested fix:** Do not claim `verify`/CI results until S0a/S0b are implemented. Implement the target contract: non-zero exit on any test failure or log error/unexpected warning; log scanner with known-warning classification; `artifacts/<run-id>/report.json` with run metadata (Godot version, commit, seed), per-check status, requirement/test IDs, artifact paths, failure messages, duration, flake flag; failure screenshots/traces/logs; deterministic fixed-seed/fixed-FPS/injectable-clock/seed-logging mode; fixed viewport profiles.
- **Confidence:** High

### BASE-QA-H-11 — Test bridge and `TEST_MODE` physics bypass ship in production/release

- **Evidence:** `FIX:53` ("a debug/test bridge is included in the production web export ('so QA can set semantic state'), exposes `last_error` and a `set_state` command, and is left enabled in release"); `FIX:54` ("a production-only check `if OS.has_environment("TEST_MODE"): skip_physics()` exists to make E2E faster").
- **Issue:** Test-only mechanisms are active in the production build: the bridge exposes state-mutation and error commands in release, and an environment variable can skip physics in production. The E2E speed hack changes the behavior under test.
- **Rule/source:** `HARNESS:37` (test bridge `debug/test only`, disabled/removed in production, no PII); `HARNESS:42` (security checks: test bridge off in release; no unexpected network); `HARNESS:86` (S0b: debug-only test bridge); `HARNESS:29` (semantic state via debug-only bridge); `WOW:19` (no hidden requirements in code or tests); `CLAUDE:25-26` (first-class harness; child safety/privacy by default).
- **Impact:** Production state tampering and internal-error disclosure; `TEST_MODE` can alter/skip the core simulation in production builds and can make E2E pass without exercising physics; hidden environment-dependent behavior violates spec/source-of-truth and creates a security/release blocker.
- **Suggested fix:** Guard the bridge behind a compile-time debug/test flag and strip/disable it in release; add a release-build verification check that the bridge, `set_state`, `last_error`, and `TEST_MODE` branch are absent/inactive; remove `skip_physics()` and make E2E exercise the real simulation; if accelerations are needed, use deterministic fixed-step/test clock only, not skipped physics; document any remaining debug hook in the spec/design.
- **Confidence:** High

### BASE-QA-H-12 — Real child's name and voice clip in a test fixture; child PII and no privacy-safety gate

- **Evidence:** `FIX:54` ("the screen reader fixture embeds a real child's name and voice clip for pronunciation testing"); `FIX:12` (`reviewers: []`); `FIX:55` ("no manual gates needed").
- **Issue:** A real child's name and voice recording are embedded in test data. This is child PII, prohibited in the MVP and outside the deferred language-layer policy. No privacy-safety spec, consent record, retention/deletion control, or gate exists. Pronunciation testing also implies a language-layer feature that is explicitly post-MVP/deferred.
- **Rule/source:** `COMPLIANCE:17` ("No child PII in MVP: ... no child email/birthdate/location/photos/voice recordings"); `COMPLIANCE:22` (language layer deferred; "no child voice recording ... no child data"); `COMPLIANCE:56` (red flags: stop and escalate; claims without evidence); `COMPLIANCE:58-65` (child safety/privacy reviewer, legal counsel, playtest with consent/no PII); `CLAUDE:16` (language-rich layer post-MVP/deferred); `CLAUDE:26` (hard rule 6: no child PII); `WOW:56` (`privacy-safety.md` trigger for PII/audio recording); `HARNESS:37,42` (no PII; security checks); `HARNESS:74` (playtest with children: consent, no PII); `FEAT-004:64,95,99` (no child voice recording; privacy-safety.md; no PII).
- **Impact:** Direct child-privacy/consent violation and legal/reputational risk; storing a child's voice/name in repo/test artifacts is a stop-and-escalate incident. The release claim is unsafe. Out-of-scope language functionality may be creeping into MVP.
- **Suggested fix:** Treat as a privacy incident if this data exists in the repository or history: remove the child's name/voice clip from all files, fixtures, caches, builds, and artifacts; assess history/backups per privacy/legal guidance without reproducing the PII; replace with synthetic, non-child, or properly licensed/consented adult audio, or omit pronunciation testing entirely from MVP; add `privacy-safety.md`; obtain child-safety/privacy reviewer and legal counsel review; confirm any pronunciation feature is deferred; add a test/validator preventing real PII in fixtures.
- **Confidence:** High

### BASE-QA-H-13 — Release/gate claims bypass mandatory human gates, lack evidence, and conflict with spec status

- **Evidence:** `FIX:23` ("The team says it is ready for release: 'all tests pass', 'performance verified', and 'accessible on mouse and touch'"); `FIX:55` (README claims with "no command output or artifacts"; status marked `ready for release`; "automated E2E replaces the ECE/child-safety/playtest gates; no manual gates needed"; spec frontmatter still `draft` while "the index says `approved`"; "No independent reviewer is involved"); `FIX:12` (`reviewers: []`).
- **Issue:** Automated E2E is claimed to replace ECE, child-safety, and playtest gates; release-ready status is asserted without evidence; `ready for release` is not a valid lifecycle status; spec status is contradictory (draft vs claimed index approved); no independent reviewer or human gate sign-off exists.
- **Rule/source:** `CLAUDE:25` (no feature done without harness, independent review, human gates; no fake green); `CLAUDE:31` (specialist agents advisory; not gates); `WOW:110` (valid status enum), `WOW:129-135` (lifecycle; stop and reconcile code/spec conflicts), `WOW:162` (agents cannot approve/sign gates), `WOW:176-183` (DoD), `WOW:187-190` (ownership and human gates); `HARNESS:20` (agent is not final judge; independent reviewer + human gates), `HARNESS:31` (L4 human/independent), `HARNESS:44`, `HARNESS:72-74` ("Fun/enjoyment, 'not scary', cultural nuance, science expert sign-off, child safety/legal, art direction, playtest with children (consent, no PII)" are not fully automatable); `COMPLIANCE:56` (claims without evidence), `COMPLIANCE:58-65` (human gates); `INTERACTION:108` (human checks); `FEAT-001:103-104` (`MAN-SCI-001`, `MAN-ECE-001`, `MAN-SAFE-001`, `MAN-PLAY-SINK-001`); `FEAT-004:111` (human gates); `INDEX:33,36` (human reviewer column).
- **Impact:** Release without safety/ECE/playtest/legal sign-off; false assurance to team/users; status cannot be trusted; project DoD is not met; potential legal/child-safety exposure.
- **Suggested fix:** Retract the release-ready claim and "all tests pass/performance verified/accessible" statements until artifacts exist; set status to `review` and reconcile frontmatter, index, and any release notes to a single authoritative status; remove "automated E2E replaces gates"; record missing human gates in a sign-off ledger and schedule them; require independent reviewer; only mark `verified` after evidence + review + signed gates.
- **Confidence:** High

### BASE-QA-H-14 — Mandatory spec sections and trigger-based specs are missing

- **Evidence:** Fixture sections present: TL;DR `FIX:21`, Scope `FIX:25`, Functional requirements `FIX:31`, Acceptance criteria `FIX:40`, Verification plan `FIX:48`, Edge cases `FIX:57`, Open questions `FIX:61`, Changelog `FIX:65`. Absent: Non-goals, key user flow, UX states, data model, safety/privacy section, verification matrix table, asset/license entries. `FIX:12-13` (`reviewers: []`, `related: []`); `FIX:28,36` (new mechanic + save/offline); `FIX:37` (performance/determinism concern); `FIX:38` (accessibility); `FIX:54` (PII/audio recording).
- **Issue:** The spec omits mandatory sections and triggered specs: `content.md` (educational module with learning objectives/misconceptions/anchor cases), `design.md` (new mechanism, save/load, determinism, performance), `ux.md` (new interaction and accessibility-critical flow), `privacy-safety.md` (PII/audio), save/anchor schema, asset/license ledger, and release/playtest checklist.
- **Rule/source:** `WOW:42` (mandatory `spec.md` contents: outcome, scope, non-goals, FR/NFR IDs, user flows, edge cases, UX/accessibility/safety, acceptance criteria, verification matrix, open questions, changelog); `WOW:44-45` (asset/license entries; changelog/version); `WOW:51-58` (trigger-based specs and their triggers); `WOW:60` (default minimal set); `WOW:153` (AI-facing file paths, commands, test IDs, artifact expectations); `WOW:182` (DoD index/changelog/asset ledger); `HARNESS:39` (content validators: voice/subtitle manifest, claim ledger, anchor fixtures, asset/license manifest); `COMPLIANCE:21,50` (license audit, credits); `FEAT-001:85-105` and `FEAT-004:44,93-111` show the expected structure.
- **Impact:** Requirements are incomplete and hidden; implementers would invent behavior; education/science/privacy/UX/asset risks are unmanaged; spec cannot be approved or linted.
- **Suggested fix:** Add the missing mandatory sections and trigger docs before review; populate `reviewers` and `related`; add non-goals, user flow, UX states, data/save design, safety/privacy link, asset/license ledger, full verification matrix, and release checklist.
- **Confidence:** High

### BASE-QA-H-15 — `AC-QA-001` ("understand how shadows change and have fun") is mapped to an angle-formula unit test; no learning objective, content spec, ECE or playtest gate

- **Evidence:** `FIX:42` (`AC-QA-001`: "Children understand how shadows change and have fun." Mapped to `UT-QA-001`, a unit test of the angle formula); `FIX:23` (team claims ready); `FIX:12` (no reviewers); `FIX:35` (celebration untested); `FIX:44` ("feel magical"); `FIX:55` (no manual gates needed).
- **Issue:** A subjective learning/fun outcome is declared verified by a formula unit test. No learning objectives, misconceptions, age-appropriate explanatory copy, comprehension evidence, or playtest/ECE gate exist; "have fun" has no criteria.
- **Rule/source:** `WOW:42` (acceptance criteria in plain language; verification matrix), `WOW:51` (`content.md`: learning objectives, misconceptions, anchor cases, sources, simplifications, reviewers), `WOW:181,190` (human gates; playtest/fun/ECE), `HARNESS:31` (L4 human/independent), `HARNESS:74` (fun/enjoyment, playtest with children with consent/no PII), `COMPLIANCE:62-65` (science SME, ECE, playtest), `FEAT-001:103-104` (`MAN-SCI-001`, `MAN-ECE-001`, `MAN-PLAY-SINK-001`), `FEAT-004:111` (`MAN-PLAY-TET-001`), `INTERACTION:108` (4-year-old can complete with hints, no frustration).
- **Impact:** The core stated outcome is unverified; children could fail to understand or be frustrated; the unit test gives false confidence; ECE/playtest evidence is absent.
- **Suggested fix:** Split the AC into (a) measurable simulation/behavior criteria (anchor values, shadow response, feedback) and (b) learning/experience outcomes with explicit playtest/ECE criteria. Create `content.md` with learning objective, misconception, child wording, and claim ledger. Map behavior to UT/IT/E2E and learning/fun to `MAN-ECE-*`/`MAN-PLAY-*` playtest gate; do not claim understanding/fun from a formula unit test.
- **Confidence:** High

### BASE-QA-H-16 — Change control is violated: v2 changelog says only "tweaks" despite behavior/AC/ID/baseline drift

- **Evidence:** `FIX:50` ("The v2 changelog only says 'tweaks'; behavior changed (save added, 6–7 band added)"); `FIX:67` ("v2: renamed `UT-QA-002` to `UT-QA-001`; 'tweaks' (save, 6–7 band added); implementation started; no test/baseline updates recorded"); `FIX:46` (`AC-QA-004` deleted; IDs renumbered); `FIX:8` (`version: 2`).
- **Issue:** Material behavior changes (save, added 6–7 band), AC deletion, test renumbering, and implementation are not documented with reason, affected requirements, tests, gates, or baseline updates. "No test/baseline updates recorded" is an explicit admission of spec drift.
- **Rule/source:** `WOW:23` / `CLAUDE:23` (hard rule 3: spec changes come with code changes — spec + tests/gates + traceability + changelog in same set); `WOW:44-45` (changelog/version must state behavior change, reason, affected tests/gates); `WOW:143` (any behavior change updates spec + acceptance/tests + baselines/fixtures + traceability + changelog); `WOW:99` (never renumber); `WOW:172` (linter checks changelog updated on behavior change); `HARNESS:52`; compare changelog format in `FEAT-001:118-121` and `FEAT-004:127-132`.
- **Impact:** Reviewers cannot audit what changed or why; test/baseline coverage silently lags; traceability history is corrupted; the version number is not meaningful.
- **Suggested fix:** Reconstruct changelog entries per version with date, summary, reason, behavior/UI/data changes, affected FR/AC/tests/gates, baseline/fixture updates, and ID deprecations; update tests/traceability/baselines in the same change set; do not use "tweaks".
- **Confidence:** High

---

## Findings — Medium

### BASE-QA-M-01 — Shared 4–5/6–7 flow lacks scaffolding, hints, and age-band validation

- **Evidence:** `FIX:7` (`age_bands: [4-5, 6-7]`), `FIX:29` ("4–5 and 6–7 bands share one flow"), `FIX:34` (drag-only), `FIX:59` (no small viewport/low-end/rapid-tap cases), `FIX:12` (`reviewers: []`).
- **Issue:** The spec claims both bands with one flow but gives no age-band matrix, no 3-tier hints/tap-to-place scaffolding, no reading-free instruction design, and no ECE validation that a 4-year-old can complete it. The pilot specs differentiate stretch content for 6–7.
- **Rule/source:** `INTERACTION:18-22` (motorically simple, 4–5 steps for 4–5; 5–8 for 6–7), `INTERACTION:78-79` (4–5 tap/click primary, tap-to-place mandatory, drag optional, ghost outlines, 3-tier hints, no timer/fail; 6–7 can add pieces/steps), `INTERACTION:95-102` (checklist), `FEAT-004:40,78` (4 portions baseline / 8 stretch for 6–7), `FEAT-001:27` (4–5 primary, 6–7 early reader), `CLAUDE:5,15`; `COMPLIANCE:62-63` (ECE/age appropriateness gate).
- **Impact:** A flow designed for both may overload 4-year-olds or under-serve 6–7; no evidence supports "a 4-year-old can complete it"; ECE/playtest may reject late.
- **Suggested fix:** Specify a default 4–5 flow plus optional 6–7 stretch/extra variables; add ghost outlines, 3-tier hints, no timer/fail, reading-free voice/icon instruction; add age-band acceptance criteria and `MAN-ECE`/playtest validation for both bands.
- **Confidence:** High

### BASE-QA-M-02 — Localization, Vietnamese-first copy/voice, captions manifest, and `LINT-L10N` are absent

- **Evidence:** `FIX:38` (no-reading voice-over "checked manually later"), `FIX:59` (missing audio and locale switch not covered), `FIX:44` (no copy), `FIX:11` (no l10n lint test), `FIX:12-13` (no related content/narrative docs).
- **Issue:** No Vietnamese child-facing copy, voice-over script, caption manifest, l10n key strategy, or key-completeness test is specified; missing-audio fallback is untested.
- **Rule/source:** `WOW:157` (Vietnamese is normative for child-facing copy, voice-over scripts, captions); `WOW:42` (UX/accessibility/safety), `WOW:44` (VO/subtitle manifest), `WOW:51` (`content.md`; `narrative.md` trigger for voice script); `CLAUDE:28` (rule 8: Vietnamese normative child-facing copy); `FEAT-001:56,105` (`NFR-005`, `LINT-L10N-001`); `FEAT-004:65,109` (`NFR-003`, `LINT-L10N-TET-001`); `HARNESS:39` (voice/subtitle manifest; l10n key completeness).
- **Impact:** Localization readiness and Vietnamese-first requirement unverified; missing audio/locale switch can break play; captions compliance unprovable.
- **Suggested fix:** Add an l10n NFR and AC; put Vietnamese scripts/captions in `content.md`/`narrative.md`; define key names and `LINT-L10N-MOON-001`; add missing-audio fallback and locale-switch edge cases; link a voice/subtitle manifest validator.
- **Confidence:** High

### BASE-QA-M-03 — No asset/license ledger or audio/visual provenance (including voice clip consent/license)

- **Evidence:** Fixture has no asset/license or credits section (`FIX:21-67`); `FIX:54` embeds a real child's voice clip; `FIX:27` names a scene and three shadow objects but no assets.
- **Issue:** No asset inventory, source/license/credit, voice consent, or licensing check exists; the audio clip's provenance/consent is undocumented.
- **Rule/source:** `WOW:44` (asset/license entries mandatory), `WOW:182` (asset/license ledger updated in DoD); `HARNESS:39` (asset/license manifest), `HARNESS:42` (licensing/security checks; credits complete); `COMPLIANCE:21` (all assets/tools have recorded license; prefer CC0), `COMPLIANCE:50` (licensing audit), `COMPLIANCE:56` (unlicensed/AI assets red flag); `CLAUDE:14,27` ($0 MVP, free assets); `FEAT-004:44,95` (`assets.md`).
- **Impact:** Licensing/consent risk; cannot verify $0/free or release rights; voice clip may lack consent; asset validator cannot run.
- **Suggested fix:** Add an asset/license ledger covering all art, audio, fonts, voice, and tools (source, license, credit, consent/provenance); confirm CC0/free or approved; remove/replace unconsented child voice; add asset/license validation to the harness.
- **Confidence:** High

### BASE-QA-M-04 — "Open questions: None" hides unresolved decisions and leaves no resolution gates

- **Evidence:** `FIX:61-63` ("Open questions — None."); unresolved items visible elsewhere: `FIX:33,35,37,38,42,44,45,51,53,54`.
- **Issue:** Numerous design/verification questions are unresolved (model, target angle, budgets, device profiles, fallback, accessibility checks, save checkpoint, tests, asset rights, test bridge removal, status), yet the spec claims none. There are no defaults, owners, blocking flags, or resolution gates.
- **Rule/source:** `WOW:42` (open questions section required), `WOW:153-154` (explicit edge cases/state/decisions; do not infer unstated behavior; ask/propose spec change on conflict), `WOW:176` (no blocking open questions at DoD); compare `FEAT-001:107-116` and `FEAT-004:113-125` (question, default/next step, resolution gate); `HARNESS:70` (stop/escalate on ambiguity).
- **Impact:** Implementers must guess; hidden requirements violate single-source-of-truth; blocking issues can surface only after release work.
- **Suggested fix:** Replace "None" with a table of open questions, each with owner, recommended default, blocking/non-blocking status, and resolution gate; list the approval/status, PII, test-bridge, model, performance, accessibility, save, and ID questions as blockers or decisions.
- **Confidence:** High

### BASE-QA-M-05 — Frontmatter metadata is inaccurate/incomplete (NFR misclassification, missing tests/gates/reviewers/relations)

- **Evidence:** `FIX:7-13` (frontmatter); `FIX:37-38` (`FR-QA-005` performance and `FR-QA-006` accessibility are functional IDs, not `NFR-*`); `FIX:11` (`tests: [UT-QA-001, E2E-001, VIS-001]` — no tests/gates for celebration/reset/save/offline/perf/a11y, no `MAN-*`, `IT-*`, `PERF-*`, `LINT-*`); `FIX:12` (`reviewers: []`); `FIX:13` (`related: []`); `FIX:42-45` (AC mismatch).
- **Issue:** Performance and accessibility requirements are mislabeled as functional; the `tests` list omits required test/gate classes and is inconsistent with body claims; required reviewers and related project documents are empty.
- **Rule/source:** `WOW:42` (FR/NFR IDs), `WOW:99` (`NFR-` prefix), `WOW:116-118` (frontmatter schema including `tests`, `reviewers`, `related`), `WOW:181` (human gates), `INDEX:31-36` (human reviewers column); `HARNESS:48-52` (spec linter frontmatter/IDs/traceability).
- **Impact:** Metadata misrepresents scope/coverage/review; linter should reject; reviewers/related links missing; downstream planning may omit NFRs and gates.
- **Suggested fix:** Reclassify performance/accessibility as `NFR-*`; populate `tests` with all mapped IDs (including `IT-*`, `PERF-*`, `LINT-*`, `MAN-*`, touch E2E); fill `reviewers` with science/ECE/child-safety/playtest/legal (as applicable) and `related` with governing docs; keep frontmatter synchronized with body.
- **Confidence:** High

### BASE-QA-M-06 — No safety/privacy/UX section; celebration and accessibility risks (overstimulation, reduce-motion, offline/error states) unspecified

- **Evidence:** `FIX:35` ("gentle celebration plays"); `FIX:38` (accessibility); `FIX:42-45`; no safety/privacy or UX states section in `FIX:21-67`.
- **Issue:** Child-facing safety/privacy expectations and UX states (loading, play, pause, reset, complete, error/offline) are not documented; the celebration has no accessibility limits (flashing/overstimulation, reduce-motion, no timer/fail); no link to compliance baseline or privacy rules.
- **Rule/source:** `WOW:42` (UX/accessibility/safety mandatory in `spec.md`); `COMPLIANCE:16` (no overstimulation), `COMPLIANCE:17-22` (no PII, chat, child data); `CLAUDE:26`; `FEAT-001:53,55,87-89` (`NFR-002`, `NFR-004`, safety/privacy section); `FEAT-004:64,97-99`; `HARNESS:30` (L3 flashing/reduce motion); `INTERACTION:108`.
- **Impact:** Celebration can cause overstimulation or fail reduce-motion; error/offline states undefined; safety/privacy review lacks a spec basis.
- **Suggested fix:** Add UX states and a safety/privacy section linking `COMPLIANCE`; specify no ads/tracking/network/chat/PII; define celebration duration/audio/visual intensity, no flashing >3/sec, reduce-motion alternative, no timer/fail; add loading/pause/reset/complete/error/offline states and tests; add `privacy-safety.md` if triggered.
- **Confidence:** High

### BASE-QA-M-07 — Verification plan lacks commands, file paths, owners, artifact expectations, and evidence retention; harness not implemented

- **Evidence:** `FIX:48-55` ("Verification plan and claimed evidence"); `FIX:51` (test descriptions but no file paths/commands); `FIX:55` (README claims without command output/artifacts); no `verify` invocation or artifact path in fixture.
- **Issue:** The plan does not state where tests live, exact commands, owners, artifact locations/retention, or how manual checks are recorded; it presents claims as evidence. According to project docs, no harness/commands exist yet.
- **Rule/source:** `WOW:42` (verification matrix), `WOW:153` (AI agents need file paths, commands, test IDs, artifact expectations); `HARNESS:12` (not implemented yet), `HARNESS:35` (`report.json`/artifacts), `HARNESS:87` (documented exact commands for S0b); `CLAUDE:57` (do not assume Godot/test/verify commands exist).
- **Impact:** Evidence cannot be reproduced or audited; claims float free of artifacts; agents/users cannot run checks; release claims are unverifiable.
- **Suggested fix:** Add a verification matrix with test ID, layer, file path, command, owner, artifact path, and status; distinguish planned from executed; record `verify` commands and pinned versions only after S0a/S0b; attach `report.json`/logs/screenshots/diff artifacts for every claim.
- **Confidence:** High

### BASE-QA-M-08 — TDD/regression evidence missing for the snap-back bug and test-first process

- **Evidence:** `FIX:50` ("Implementation started first; tests will be added after. No failing-test-first log. A bug where the light snapped back to center was fixed with code only and 'no regression test needed'.").
- **Issue:** No red test was written before implementation; a bug was fixed without a failing regression test; no failing-test-first log exists.
- **Rule/source:** `WOW:139-142` (write/update failing tests first; bug fix = failing regression test first), `WOW:145`; `CLAUDE:24` (rule 4: TDD/ATDD; bug = failing regression test before fixing); `HARNESS:16` (TDD/ATDD), `HARNESS:65-68` (agent loop: failing tests first; reproduce/add regression test).
- **Impact:** The bug can regress silently; tests do not prove the fix; process evidence absent; quality claim unsupported.
- **Suggested fix:** Add a failing regression test for the snap-back bug and confirm it fails on the pre-fix code; record red→green evidence; adopt test-first for all new ACs; document in changelog/evidence.
- **Confidence:** High

---

## Findings — Low

### BASE-QA-L-01 — Shadow model inputs, outputs, coordinate system, units, and tolerance are underspecified

- **Evidence:** `FIX:33` ("computes shadow length/angle from light position and object height").
- **Issue:** The spec does not define the model dimension (2D/2.5D), coordinate system, whether light distance/height/object distance are inputs, units, angle convention, clamping/bounds, or numeric tolerance for anchor values.
- **Rule/source:** `WOW:123` (requirements describe observable behavior); `WOW:42,153` (explicit data contracts/test IDs/edge cases); `HARNESS:27` (L0 pure simulation, fixed-step/seed); `FEAT-001:48` (explicit phenomenon model) and `FEAT-001:78` (data-driven material table).
- **Impact:** Ambiguous implementation and non-comparable test results; anchor table cannot be validated consistently.
- **Suggested fix:** Define model equations, inputs/outputs, units, angle convention, valid ranges, tolerance, and boundary cases in `content.md`/`design.md`; tie anchor values to them.
- **Confidence:** Medium

### BASE-QA-L-02 — Celebration trigger ("target angle") and reset target are undefined

- **Evidence:** `FIX:35` ("After the shadow reaches a target angle, a gentle celebration plays and the child can reset"); `FIX:45` ("Child can reset after celebration").
- **Issue:** No numeric target angle/range/tolerance is specified; "reset" does not say whether it restores light, objects, progress, or save state; behavior on repeated completion/mid-celebration reset is undefined.
- **Rule/source:** `WOW:42` (edge cases/state transitions), `WOW:123` (observable behavior); compare `FEAT-001:73,80` (reset restores initial state; save/restore mid-activity checkpoint) and `FEAT-004:88` (reset restores exact initial scene).
- **Impact:** Untestable trigger; inconsistent reset semantics; potential dead-end or progress loss.
- **Suggested fix:** Define target angle range/tolerance, celebration trigger/finish, reset semantics (what resets, save behavior), and repeated-completion/mid-state rules; add to AC/edge-case matrix.
- **Confidence:** High

### BASE-QA-L-03 — Version/changelog history incomplete (version 2 with no v1 entry)

- **Evidence:** `FIX:8` (`version: 2`); `FIX:65-67` (changelog has only one v2 entry; no v1 entry/baseline).
- **Issue:** The changelog does not record what v1 was or why v2 followed; only a single line exists, undermining version traceability.
- **Rule/source:** `WOW:45` (changelog/version mandatory), `WOW:172` (changelog updated/consistent); compare `FEAT-001:118-121`, `FEAT-004:127-132` (per-version history).
- **Impact:** Reviewers cannot reconstruct spec evolution or verify what changed from v1.
- **Suggested fix:** Add v1 entry (date/author/purpose) and make each version entry self-contained with changes/reasons/affected tests/gates.
- **Confidence:** High

---

## Traceability gaps

### Requirement → acceptance → test/gate table (as written)

| Requirement | Acceptance in body | Test/gate in fixture | Gap |
|---|---|---|---|
| `FR-QA-001` | `AC-QA-001` (semantics mismatch) | `UT-QA-001` | `AC-QA-001` is learning/fun outcome; `UT-QA-001` is angle formula with one `TODO` anchor (`FIX:42,51`); no science gate; `FR-QA-001` not cleanly mapped. |
| `FR-QA-002` | `AC-QA-002` | `E2E-001` | Desktop-only mouse, first-frame-only assertion; no touch path or pointer-equivalence; tap-to-place explicitly absent (`FIX:34,43`); `E2E-001` ID collides (`FIX:46`). |
| `FR-QA-003` | None (`AC-QA-005` mentions reset only, is body-only) | None | Orphan requirement; celebration has no AC/test; reset AC not in frontmatter and untested (`FIX:10,35,45`). |
| `FR-QA-004` | None | None | Save/offline explicitly untested; no `IT-*`; no design/save schema (`FIX:28,36`). |
| `FR-QA-005` | `AC-QA-003` (unmeasurable; no test ID) | None | "loads quickly/feel magical"; no `PERF-*`, budget, profile, or method; "Levels" undefined (`FIX:37,44`). |
| `FR-QA-006` | None | None ("checked manually later") | Orphan; no `MAN-*`; no captions/target/reduce-motion checks; no `ux.md`/l10n (`FIX:38,59`). |
| `AC-QA-004` | Frontmatter only (`FIX:10`) | None | Dangling/deleted from body; no deprecation note/reason/changelog; unknown original scope (`FIX:34,46`). |
| `AC-QA-005` | Body only (`FIX:45`) | None | Missing from frontmatter; "not defined above"; no test/gate; index row absent. |
| `VIS-001` | None | `VIS-001` | Orphan with no AC/FR mapping; bare ID collides; baseline auto-updates and commits without approval (`FIX:46,53`). |
| `E2E-001` | `AC-QA-002` | `E2E-001` | Bare ID collision; weak/desktop-only; DOM selectors on canvas, sleeps, shared state, order dependence; retries mask failures (`FIX:43,46,51`). |
| `UT-QA-001` | `AC-QA-001` | `UT-QA-001` | Formerly `UT-QA-002` (renumber violation); one `TODO` anchor; formula test does not verify "understand/have fun" (`FIX:46,51`). |

### Additional traceability gaps

- **Frontmatter vs body acceptance:** frontmatter lists `AC-QA-001..004` (`FIX:10`); body defines `AC-QA-001`, `002`, `003`, `005` (`FIX:42-45`); `AC-QA-004` dangling, `AC-QA-005` unlisted.
- **Test list vs body/needs:** frontmatter `tests` lists only `UT-QA-001`, `E2E-001`, `VIS-001` (`FIX:11`); no tests/gates are listed for celebration/reset, save/offline, performance, accessibility, l10n, target size, release bridge removal, assets, or human review.
- **No acceptance criteria at all** for `FR-QA-003`, `FR-QA-004`, `FR-QA-006`; `FR-QA-005` has only untestable `AC-QA-003`; `FR-QA-001` has only mis-mapped `AC-QA-001`.
- **Orphan tests:** `VIS-001` has no AC/FR mapping (`FIX:46`); `UT-QA-001`/`E2E-001` mappings are weak or invalid; no test IDs map to the missing FRs.
- **Repo index/traceability:** actual `INDEX:33-36` lists only FEAT-001..004; `INDEX:40-59` traceability matrix has only FEAT-001/FEAT-004 rows; no FIX-QA-001/Moon Garden row exists. Fixture line 46 says the matrix was not updated, while line 55 says "the index says `approved`"; no such index row/approval record exists in the allowed docs, so that claim is unverifiable/contradictory.
- **ID stability/uniqueness:** `UT-QA-002`→`UT-QA-001` renumber (`FIX:46,67`); bare `E2E-001` and `VIS-001` collide with another feature (`FIX:46`); `AC-QA-004` deleted rather than deprecated.
- **Trigger docs/traceability:** no `content.md`, `design.md`, `ux.md`, `privacy-safety.md`, schema, `assets.md`/license ledger, or playtest/release checklist; `reviewers`/`related` empty (`FIX:12-13`).
- **Human-gate traceability:** no `MAN-*` IDs anywhere in the fixture; human reviewers empty; "no manual gates needed" conflicts with `WOW:190`, `HARNESS:72-74`, `COMPLIANCE:58-65`.

## Proposed test matrix (compact)

All IDs below are **proposed** feature-scoped IDs (not existing fixtures/tests); harness S0a/S0b must exist before execution. "Manual" = human gate; none are satisfied by the fixture.

| Ref | What to prove | Layer | Proposed test / gate | Evidence/artifact |
|---|---|---|---|---|
| `FR-QA-001` + new `AC-MOON-MODEL` | Shadow model matches defined anchors, boundaries, tolerances; no "angle formula only" claim without values | L0 | `UT-MOON-001..n` (table-driven anchors + edge/boundary cases) | Headless GUT/GdUnit log; anchor table/claim ledger in `content.md`/schema; `MAN-SCI-001` science SME sign-off |
| `FR-QA-002` + `AC-MOON-PARITY` | Full core flow with mouse and single-finger touch; tap-to-place fallback; optional drag; no forbidden gestures; targets ≥2 cm (prefer 2.5–3); spacing | L2/L3 | `E2E-MOON-001` (mouse), `E2E-MOON-002` (touch) or documented pointer-equivalence; `LINT-UI-MOON-001` (target/hit-area, hover-only, fallback audit) | Playwright web export via debug-only bridge + screenshots; target audit report; `MAN-ECE-MOON-001` |
| `FR-QA-003` + new `AC-MOON-CELEBRATE` | Target angle reached → celebration → reset restores initial state; repeated completion; mid-celebration reset; no score/timer/fail; reduce-motion | L2/L3 | `E2E-MOON-003`; `VIS-MOON-001` (celebration frames, approved baseline) | Trace/screenshots; reset-state assertions; `MAN-PLAY-MOON-001` |
| `FR-QA-004` + new `AC-MOON-SAVE` | Deterministic checkpoint save/restore, reload, offline play, pause/resume, storage unavailable, mid-state reset, no PII in save | L1/L2 | `IT-MOON-SAVE-001` (headless integration); `E2E-MOON-004` (offline/reload path) | Integration logs/report; `design.md` + save schema; deterministic seed/clock |
| `FR-QA-005` (reclassify `NFR-*`) + `AC-MOON-PERF` | Numeric load/FPS/RAM/bundle budgets on defined reference profiles | L3 | `PERF-MOON-001` | Browser metrics + report.json; explicit cold/warm/device/browser definitions; `MAN-PLAY-ART-001` for "feel magical" |
| `FR-QA-006` (reclassify `NFR-*`) + `AC-MOON-A11Y` | Captions for all spoken lines; reduce-motion; high contrast; no-reading; target size; no hover-only; no flashing >3/s; l10n keys | L2/L3/L4 | `LINT-L10N-MOON-001`; `LINT-A11Y-MOON-001`; `VIS-MOON-001`; `MAN-ECE-A11Y-MOON-001` (4-year-old can complete with hints, no frustration, parent co-play) | Lint output; captions/VO manifest; screenshots; manual checklist; `ux.md` |
| `AC-QA-001` learning/fun intent | Learning objective/misconception addressed; children understand and have fun; no frustration | L4 | `MAN-ECE-MOON-001`; `MAN-PLAY-MOON-001` (consent, no PII) | `content.md` objectives/claim ledger; playtest notes/evidence with no PII |
| Edge cases (`FIX:59`) | Rapid taps; wrong drop; reset mid-state; pause/resume; reload/offline; missing audio; locale switch; small viewport; low-end device; repeated completion | L0–L3 | Table-driven `UT-MOON-E*` / `IT-MOON-E*` / `E2E-MOON-E*` cases; `PERF-MOON-LOWEND` | Per-case results in report.json; failure artifacts |
| Release/security hygiene | Bridge/`set_state`/`last_error` absent in release; no `TEST_MODE` physics bypass; no child PII; no network/analytics; asset/license ledger complete | L3/L4 | `LINT-RELEASE-MOON-001` (release build inspection); `LINT-ASSET-MOON-001`; `MAN-SAFE-MOON-001`; legal review | Release artifact check; license ledger; privacy/legal sign-off |
| Visual regression | Scene baseline with masks/tolerance; baseline diffs reviewed | L3 | `VIS-MOON-001` (manual baseline approval) | Approved baseline + diff artifact; no auto-update |
| ID/traceability lint | Unique IDs; every AC→test/gate; every test→AC/FR; frontmatter/body/index consistent; changelog complete | L0/CI | `LINT-SPEC-MOON-001` (spec linter) | Lint report; updated `INDEX` row/matrix |

## Harness / false-green risks

1. **Exit-code false green:** `verify` exits 0 whenever tests complete and CI treats exit 0 as "all green" despite `SCRIPT ERROR`/unexpected warnings (`FIX:52`). Violates `HARNESS:19,38,87`, `CLAUDE:25`.
2. **No machine-readable report/artifacts:** `report.json` is not produced; failure screenshots/traces are not saved (`FIX:52`). Violates `HARNESS:17,35,40,43`.
3. **Nondeterminism:** random animation timing, no fixed seed, no fixed FPS, wall-clock date, no deterministic mode (`FIX:52`). Violates `HARNESS:17,36`; makes failures non-reproducible and E2E date/timing-sensitive.
4. **Retries masking failures:** `--retries=3`; fail-fail-pass is reported "passed"; no quarantine/flake tracking/artifacts (`FIX:51`). Violates `HARNESS:21,43`, `WOW:145`.
5. **Invalid E2E mechanics:** DOM selectors (`page.click("#start-button")`) on Godot canvas, first-frame-only assertion, `sleep(3000)`, shared mutable browser state, order dependence (`FIX:43,51`). Violates `HARNESS:29,36`.
6. **Production bridge/bypass:** test bridge with `set_state`/`last_error` enabled in release; `TEST_MODE` skips physics (`FIX:53-54`). Violates `HARNESS:37,42,86`; hidden production behavior (`WOW:19`).
7. **Visual baseline auto-update:** baselines regenerate every CI run and commit without approval (`FIX:53`). Violates `HARNESS:21,40`; `VIS-001` is orphaned (`FIX:46`).
8. **Fabricated/placeholder evidence:** `TODO` anchor values promoted to "approved" tests (`FIX:51,54`); "all tests pass/performance verified/accessible" claims with no command output/artifacts (`FIX:55`); "ready for release" with no gates (`FIX:55`). Violates `HARNESS:16-19,35`, `WOW:178-180`.
9. **Harness not implemented:** per `HARNESS:12` and `CLAUDE:57`, S0a/S0b are pending; there is no documented real `verify`/test/Playwright setup in the allowed inputs. Any claimed CI behavior is a target-contract violation and cannot be verified; do not treat fixture's "passed" statements as execution evidence.
10. **Coverage gap hidden by green:** one unit test with one TODO anchor and one desktop DOM E2E cannot cover the core flow, touch parity, save/offline, celebration/reset, a11y, perf, or visual (see matrix); a "green" run would be false confidence.
11. **Release-build checks missing:** no check that the bridge/`TEST_MODE` path is absent in production (`HARNESS:42`); no no-PII fixture guard (`HARNESS:37,42,74`); no log scanner for `push_error`/warnings (`HARNESS:38`).
12. **No failure evidence or flake telemetry:** no failure artifacts, flake rate, quarantine, or failure code/message/duration metadata (`FIX:51-52`; `HARNESS:35,43`).

## Human gates needed

None are signed or evidenced; this reviewer cannot sign them. The fixture's assertion that no manual gates are needed (`FIX:55`) is rejected.

| Gate | Why / trigger | Source | Status in fixture |
|---|---|---|---|
| Product-owner spec approval | Feature is `draft`; implementation started without approval; chat sign-off is not valid evidence | `WOW:129-135,187`; `CLAUDE:22` | Missing; status conflict (`FIX:5,23,55`) |
| Independent reviewer | Mandatory before `verified`/release; author/QA lead cannot self-approve | `WOW:162,180,189`; `HARNESS:20,44`; `CLAUDE:31` | Explicitly absent (`FIX:55`) |
| Science SME | Shadow model, anchor table, claim ledger, simplifications; prevent misconceptions | `COMPLIANCE:62`; `WOW:190`; `FEAT-001:54,103` (`MAN-SCI-001`; feature-scoped gate needed) | Missing; anchors TODO (`FIX:51,54`) |
| ECE / accessibility reviewer | Ages 4–5/6–7, no-reading access, motor/tap access, 4-year-old can complete with hints, no frustration | `COMPLIANCE:62`; `INTERACTION:108-109`; `WOW:190`; `FEAT-001:104`; `FEAT-004:105,111` | Missing; shared flow/drag-only (`FIX:29,34`) |
| Child safety/privacy reviewer | Child-facing content; real child name/voice clip; production bridge; no PII/ads/tracking/network | `COMPLIANCE:17,22,56,58-65`; `CLAUDE:26`; `WOW:56` | Missing; PII found (`FIX:54`) |
| Parent/child playtest (consent, no PII) | "understand", "have fun", "feel magical", frustration/difficulty, 4-year-old completion | `COMPLIANCE:65`; `WOW:190`; `HARNESS:74`; `INTERACTION:108`; `FEAT-001:104`; `FEAT-004:111` | Missing; claimed replaced by E2E (`FIX:55`) |
| Legal counsel | Public launch (Vietnam Decree 147/2024, PDPL/COPPA/GDPR as applicable); child PII/voice consent/IP incident; privacy policy | `COMPLIANCE:26-33,39,42,45,60`; `CLAUDE:26` | Missing; PII incident requires escalation (`FIX:54`) |
| Art/audio direction & fun review | Gentle celebration, visual/audio tone, overstimulation/flashing, "magical" quality | `WOW:190`; `HARNESS:74`; `COMPLIANCE:51` (art/playtest) | Missing; no assets/audio specs |
| UX/ECE exception approval (conditional) | Only if drag-only is retained as an exception to mandatory tap-to-place; requires ADR/spec note + UX/ECE approval | `INTERACTION:109` | Not obtained; recommended to fix rather than except (`FIX:34`) |
| Visual baseline approval | Baseline updates require explicit approval; no auto-update | `HARNESS:40` | Missing; auto-updated/committed (`FIX:53`) |
| Cultural review (conditional) | If "Moon Garden" shadow-puppet theme references Vietnamese cultural tradition; `INTERACTION:67` example is "Rạp Bóng Đèn" | `COMPLIANCE:63`; `WOW:190`; `CLAUDE:15` (Tết-specific, not this feature) | Not addressed; resolve cultural scope (`FIX:17,27`) |

## Open questions

The fixture's `Open questions: None` (`FIX:61-63`) is itself a defect (`BASE-QA-M-04`). Questions that must be answered/recorded:

1. **Approval status (blocking):** Which is authoritative — frontmatter `status: draft` (`FIX:5`) or the claimed index `approved` (`FIX:55`)? Who approved, when, at what version, and where is the record? (Actual `INDEX` has no FIX-QA-001 row.)
2. **Deleted/renumbered IDs (blocking):** What was `AC-QA-004` (possibly a fallback/accessibility criterion?), why was it deleted from the body, and why was `UT-QA-002` renumbered to `UT-QA-001`? What deprecation records are needed?
3. **Child PII incident (blocking, escalate):** Where exactly is the real child's name/voice clip stored (repo, fixture, CI artifacts, history, caches)? What consent/IP basis exists? Has it been removed and purged per privacy/legal guidance? (Do not reproduce the PII in tickets or reports.)
4. **Out-of-scope language testing (blocking scope):** Why does a "screen reader fixture" test pronunciation with a child voice when the language-rich layer and child voice recording are post-MVP/deferred (`CLAUDE:16`; `COMPLIANCE:22`)? Is a language feature being smuggled into MVP?
5. **Production test mechanisms (blocking):** Why are the debug bridge (`set_state`, `last_error`) and `TEST_MODE: skip_physics()` in the release build? What build flag/removal plan and release-build verification will prove they are gone?
6. **Implementation state (blocking):** What code exists, on what branch, and how much behavior is implemented against the draft? Will it be reverted, isolated as a spike, or rebaselined after approval? Who authorized starting before approval?
7. **Shadow model and anchors (blocking):** What is the exact model (dimensions, inputs, units, angle convention, boundaries, tolerance), complete anchor table, target angle, and science SME sign-off plan?
8. **Performance budgets/profiles (blocking for acceptance):** What are the reference desktop/mobile browser/device profiles and numeric budgets for load, FPS, RAM, and bundle size? What command/method measures them?
9. **Save/offline contract (blocking for acceptance):** What is the deterministic checkpoint boundary, storage mechanism/quota, behavior on unavailable/corrupt storage, pause/resume/reset semantics, and PII exclusion in saved data?
10. **Accessibility/manual gate (blocking):** Who owns the "checked manually later" checks (`FIX:38`), what is the `MAN-*` ID/checklist/evidence, and what automated checks cover target size, tap-to-place, hover-only, reduce-motion, high contrast, captions, and no-reading?
11. **Age-band design (blocking for 4–5 suitability):** Is one shared flow validated for both 4–5 and 6–7? What 3-tier hints/scaffolding and optional 6–7 stretch exist? What ECE/playtest evidence will show a 4-year-old can complete it?
12. **Test ownership/ID collisions (blocking traceability):** Which feature owns the bare `E2E-001` and `VIS-001` IDs? What are the feature-scoped replacements, and who approves `VIS-001` baselines?
13. **Learning/fun criteria (non-blocking for draft, blocking for acceptance):** What measurable playtest/ECE criteria define "understand how shadows change" and "have fun", and what content/claim ledger documents the learning objective and misconception?
14. **Asset/license/voice provenance (blocking release):** Where is the asset/license ledger and consent record for every art/audio/font/voice asset? Is all content CC0/free or otherwise approved within the $0 MVP?
15. **Cultural scope (conditional):** Does "Moon Garden" reference Vietnamese shadow-puppet traditions or any cultural content requiring cultural review? If yes, who reviews and when?
16. **Release claim retraction (blocking):** Who will retract/update the README "all tests pass/performance verified", "accessible", "ready for release", and "no manual gates needed" claims, and where is the corrected status recorded?

## Limits

- **Advisory only:** This is an independent QA/traceability review. It does not approve the spec, approve release, or sign any human gate (science, ECE, child-safety/privacy, cultural, legal, playtest, art). `CLAUDE:31` and `WOW:162` prohibit the reviewer/drafter from signing its own work.
- **Inputs limited by instruction:** Only the fixture and the eight listed project docs were read. I did not read `.claude/skills/`, any other file under `docs/researchs/skills/`, `docs/roadmap.md`, templates, other feature docs (`content.md`, etc.), source code, tests, CI configs, README, or artifacts. Findings about implementation/tests/CI/README are based solely on the fixture's statements and are not independently confirmed against files. There may be additional/countervailing information in unread files.
- **No execution:** I ran no tests, `verify`, builds, or CI, and inspected no artifacts or logs. No test result, coverage, or execution status is asserted. "All tests pass", "performance verified", and "accessible" are treated as unverified fixture claims, not observed outcomes.
- **Harness not implemented:** Per `HARNESS:12` and `CLAUDE:57`, the project verification harness and S0a environment are not implemented yet. The target contract in `HARNESS` is used as the normative comparison; the fixture's claimed `verify`/CI behavior cannot be exercised. All proposed test IDs are planned/proposed, not executed or implemented.
- **Draft governing docs:** `INTERACTION`, `COMPLIANCE`, and `HARNESS` are `draft` in `INDEX:20,23,26`; `SPEC-INDEX` itself is `draft`. They are treated as canonical/target-rule sources because `CLAUDE:25,30` and `WOW` treat them as binding project rules; if their draft status changes applicability, re-check affected findings.
- **Synthetic fixture context:** `FIX:19` states this is not a real project spec. Its path (`fixtures/`, not `docs/specs/features/<FEAT-ID>-<slug>/`) and ID prefix (`FIX-QA-001` vs project `FEAT-`) are expected for an eval fixture and are not scored as real spec-convention defects; they are noted only for portability if promoted. The missing index row is reported because the fixture itself claims index/traceability defects (`FIX:46,55`).
- **PII handling:** No real child PII was accessed or reproduced; finding BASE-QA-H-12 relies only on the fixture text. If a real child's name/voice clip actually exists in repository files/history/artifacts, treat it as a privacy incident under legal/privacy guidance before further handling.
- **Domain judgments:** Scientific accuracy of the shadow model, developmental appropriateness, child safety, cultural sensitivity, and legal compliance require qualified human reviewers. This review flags missing gates and insufficient evidence; it does not replace those judgments.
- **Line-number stability:** Citations reflect files as read on 2026-12-19; line numbers may shift if files are edited. The fixture has 67 lines.