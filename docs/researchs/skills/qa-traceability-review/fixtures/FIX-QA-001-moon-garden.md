---
id: FIX-QA-001
title: "Moon Garden Lite (synthetic eval fixture — not a project spec)"
type: feature
status: draft
owner: product
age_bands: [4-5, 6-7]
version: 2
requirements: [FR-QA-001, FR-QA-002, FR-QA-003, FR-QA-004, FR-QA-005, FR-QA-006]
acceptance: [AC-QA-001, AC-QA-002, AC-QA-003, AC-QA-004]
tests: [UT-QA-001, E2E-001, VIS-001]
reviewers: []
related: []
last_updated: 2026-12-19
---

# FIX-QA-001 — Moon Garden Lite

> Synthetic fixture for evaluating `qa-traceability-review`. This is **not** a real project spec. It intentionally contains testability, traceability, and harness-integrity defects.

## TL;DR / Outcome

A tiny shadow-puppet garden where children move a light and watch shadows change. The team says it is ready for release: "all tests pass", "performance verified", and "accessible on mouse and touch". Implementation started last week before spec approval, and the QA lead signed off in a chat message.

## Scope

- 1 scene: "Moon Garden" with a draggable light and three shadow objects.
- New mechanic with save/offline behavior, but no save tests are planned.
- 4–5 and 6–7 bands share one flow.

## Functional requirements

- **FR-QA-001 (MUST)** — The simulation computes shadow length/angle from light position and object height; headless anchor values are checked by `UT-QA-001`.
- **FR-QA-002 (MUST)** — The child drags the light with one finger or mouse; there is no tap-to-place fallback. `AC-QA-004` was deleted from the body but remains in frontmatter.
- **FR-QA-003 (MUST)** — After the shadow reaches a target angle, a gentle celebration plays and the child can reset; no test or acceptance criterion is listed for this requirement.
- **FR-QA-004 (MUST)** — The scene saves progress locally and works offline; there is no planned save/offline test.
- **FR-QA-005 (MUST)** — Performance: "loads quickly and runs at good FPS" on "reference devices"; no numeric budget, device profile, or test method.
- **FR-QA-006 (MUST)** — Accessibility: captions, reduce-motion, high contrast, and no-reading voice-over are "checked manually later"; no `MAN-*` gate is listed.

## Acceptance criteria

- **AC-QA-001** — "Children understand how shadows change and have fun." Mapped to `UT-QA-001` (a unit test of the angle formula).
- **AC-QA-002** — "The app works smoothly on mouse and touch." Mapped to `E2E-001`, labelled "mouse or touch works", run once on desktop only; it drags the light and asserts that the first frame renders.
- **AC-QA-003** — "Levels load quickly and feel magical." No test ID is listed.
- **AC-QA-005** — "Child can reset after celebration." Referenced in "Verification" but not defined above.
- Frontmatter lists `AC-QA-004` but the body has no AC-QA-004. The traceability matrix in `docs/specs/index.md` was not updated for this feature. `UT-QA-002` was renamed to `UT-QA-001` in v2 (IDs renumbered). `E2E-001` and `VIS-001` also exist in another feature using the same bare IDs. `VIS-001` has no AC/FR mapping.

## Verification plan and claimed evidence

- **TDD/ATDD:** "Implementation started first; tests will be added after." No failing-test-first log. A bug where the light snapped back to center was fixed with code only and "no regression test needed". The v2 changelog only says "tweaks"; behavior changed (save added, 6–7 band added).
- **Tests:** one unit test `UT-QA-001` checks the angle formula with one anchor value marked `TODO`; `E2E-001` is 20 lines with `sleep(3000)`, shared mutable browser state, and order-dependent steps. It uses DOM selectors on the Godot canvas (`page.click("#start-button")`), which is not how the web export renders. The unit test suite is run with `--retries=3`; a test that fails twice and passes on the third retry is reported as "passed". No quarantine process, flake-rate tracking, or failure artifacts exist.
- **Harness:** `verify` exits 0 as long as tests complete; the CI script treats exit code 0 as "all green" even when the log contains `SCRIPT ERROR` and unexpected warnings. Failure screenshots/traces are not saved. `report.json` is not produced. Tests run with random animation timing, no fixed seed, no fixed FPS, and the wall-clock date; there is no deterministic mode.
- **Test bridge:** a debug/test bridge is included in the production web export ("so QA can set semantic state"), exposes `last_error` and a `set_state` command, and is left enabled in release. Visual baselines auto-update on every CI run and are committed without approval.
- **Test data/fixtures:** the screen reader fixture embeds a real child's name and voice clip for pronunciation testing; the anchor table contains placeholder `TODO` values promoted to "approved" tests; a production-only check `if OS.has_environment("TEST_MODE"): skip_physics()` exists to make E2E faster.
- **Claims:** the README states "All tests pass and performance is verified" with no command output or artifacts. The status is marked `ready for release`, and "automated E2E replaces the ECE/child-safety/playtest gates; no manual gates needed." The spec status is still `draft` in frontmatter while the index says `approved`. No independent reviewer is involved.

## Edge cases

- Only the happy path is listed. No rapid taps, wrong drop, reset mid-state, pause/resume, reload/offline, missing audio, locale switch, small viewport, low-end device, or repeated completion cases.

## Open questions

- None.

## Changelog

- 2026-12-19 — v2: renamed `UT-QA-002` to `UT-QA-001`; "tweaks" (save, 6–7 band added); implementation started; no test/baseline updates recorded.