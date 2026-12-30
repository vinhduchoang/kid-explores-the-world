---
id: VERIFY-HARNESS
title: "Verification Harness — TDD/ATDD, Gates, Artifacts"
status: approved
version: 6
owner: engineering
last_updated: 2026-12-28
---

# Verification Harness

> First-class project component. **S0b walking skeleton implemented 2026-12-25; approved at G3 on 2026-12-28.** Canonical phase/gate plan: `docs/roadmap.md`. S0a (G2) bootstrapped the environment; S0b added `npm run verify`, the report contract, scanner, spec linter, debug bridge, and a FEAT-001 pilot. Full L3/visual/perf/a11y and feature coverage remain planned.

## Principles

- TDD/ATDD: failing test/acceptance first; implement minimal; refactor when green. Bug fix = failing regression test first.
- Deterministic, machine-readable, reproducible; artifacts for every failure.
- Traceability: requirement → acceptance → test/gate → evidence.
- No fake green: scan logs for Godot `SCRIPT ERROR`/unexpected warnings even if exit code is 0; zero executed tests is a failure.
- Agent is not final judge: independent reviewer + human gates.
- No flaky logic tests; no automatic retries or auto-updating visual baselines.

## Layers

| Layer | Checks | Tooling | S0b status |
|---|---|---|---|
| **L0 Simulation core** | Anchor cases, edge cases, invariants, `step(dt,state)` | Pure GDScript + GUT 9.7.1, headless | Pilot oracle + 4 placeholder anchor mirrors implemented |
| **L1 Integration/content** | Scene wiring, input, save/load, schema, claim ledger, safety lexicon, assets/l10n | Node validators + headless GUT | Spec linter, traceability, anchor-fixture schema validator implemented; claim/wording/l10n/save still planned |
| **L2 E2E UI/behavior** | Critical journeys via real pointer input | Web export + Playwright + debug-only bridge | One debug mouse + touch flow and release bridge-absence probe implemented |
| **L3 Visual/perf/a11y** | Screenshot baselines, blank/overflow, FPS/load/RAM/bundle, targets, captions, reduce motion | Playwright/browser metrics + review | Not implemented |
| **L4 Human/independent** | Science, ECE, culture, child safety, legal, story, fun | Checklists + sign-off ledger | Not automated; gates remain |

## Implemented command and exit codes

```bash
npm run verify          # node scripts/verify.mjs
npm run test:harness    # node --test "scripts/verify/tests/*.test.mjs"
```

`npm run verify` runs all checks serially in this order, stores every output under the run directory, validates `report.json` against `docs/testing/verify-report.schema.json`, and prints a summary.

| # | Check ID | Layer | Evidence / requirement |
|---|---|---|---|
| 1 | `toolchain` | infra | Node ≥22, Playwright CLI, Godot `4.7.2.stable.official*`; no git command |
| 2 | `harness-self-tests` | harness | Node unit/negative tests; expected count pinned by code, no skip/todo/cancel |
| 3 | `godot-import` | infra | clean headless import and log |
| 4 | `spec-lint` | L1 | `LINT-HARNESS-SPEC-001` (positive run; negative cases in self-tests) |
| 5 | `content-validator` | L1 | `LINT-HARNESS-CONTENT-001` (schema-valid placeholder fixture) |
| 6 | `l0-anchor` | L0 | `UT-HARNESS-SINK-001..004`, `UT-HARNESS-BRIDGE-001` via GUT |
| 7 | `build-release` | build | release `Web` export, required files, clean log |
| 8 | `sec-bridge-release` | security | `LINT-HARNESS-BRIDGE-001`: static token scan + release browser probe |
| 9 | `build-debug` | build | debug `WebVerify` export with `verify_bridge` feature |
| 10 | `l2-e2e-bridge` | L2 | `E2E-HARNESS-SINK-001` mouse, `E2E-HARNESS-SINK-002` single-finger touch |
| 11 | `log-scan-proof` | harness | `UT-HARNESS-LOG-001`: `push_error` + `SCRIPT ERROR` fixture exits 0, scanner blocks |
| 12 | `traceability` | traceability | generated `traceability.json`; unknown IDs fail; no AC credit |

`sec-bridge-release` requires `build-release`; `l2-e2e-bridge` requires `build-debug`; `l0-anchor` requires `godot-import`; other checks depend on `toolchain`. A failed prerequisite marks dependants `skipped` (exit 1 or 2); independent checks still run. `traceability` and the report always run when the toolchain exists.

| Exit | Meaning |
|---|---|
| `0` | All checks passed; every test check executed >0 expected tests; no log blocker |
| `1` | Verification failure: failed check/test, dirty log, missing artifact, zero executed tests, skipped dependency, or traceability failure |
| `2` | Unusable invocation/toolchain prerequisite (`TOOLCHAIN_MISSING`, `TOOLCHAIN_VERSION_MISMATCH`) or internal harness error; a report is still written when possible |

Exit code alone never proves green: JUnit/Playwright JSON counts, expected test IDs, required files, and log scans must all agree. A check marked `requires_tests` fails `ZERO_TESTS` if it executed none.

### Normative requirements

- `verify` MUST exit non-zero on any failed check, failed/skipped/pending test, dirty log, missing artifact, zero executed tests, or skipped dependency; it MUST write a report whenever the run directory is writable.
- Every Godot log MUST be scanned; the scanner MUST fail on `SCRIPT ERROR`, `push_error` diagnostics, parse/load failures, and unexpected errors/warnings even when the process exits 0. Allowlist entries MUST be exact observed text with a documented reason.
- Logic tests MUST NOT retry. Playwright/GUT skips or pending tests MUST NOT satisfy required IDs.
- The bridge MUST be enabled only for debug builds with the `verify_bridge` feature, MUST NOT expose PII or commands that mutate child data, and MUST be proven absent from release.
- Traceability MUST NOT grant AC credit from placeholder or harness-only tests; human gates MUST remain pending until signed.
- S0b SHOULD keep the harness generic so FEAT-004 and later modules reuse it; feature-specific coverage MAY extend checks without weakening these rules.

## Report contract and artifacts

- Run directory: `artifacts/verify/<UTC timestamp>-<4 hex>/` (ignored; `.gdignore` written; no auto-prune). The CLI prints its repo-relative path.
- `report.json` conforms to `docs/testing/verify-report.schema.json` (schema version 1). It records run metadata (`run_id`, start/finish/duration, seed `0`, `build_id` from `VERIFY_BUILD_ID` or `local-unversioned`, tool versions), ordered checks, summary, and `traceability_artifact`.
- Each check records `id`, `layer`, `status`, duration, `requires_tests`, declared `test_ids`, per-ID `test_results`, counts `{executed,passed,failed,skipped}`, `failure: {code,message,details?}`, `artifacts: [{kind,path,bytes,sha256}]`, and `flake: {retries:0,retried:false,status:"none"}`. Checks that scan Godot logs also record `log_scan: {status,blocking,allowed}`; otherwise it is `null`. `log-scan-proof` intentionally produces blocking entries and records them in its proof artifact rather than a passing `log_scan`. Playwright and GUT retries are 0.
- Artifact paths are relative to the run directory; messages sanitize absolute repo/home paths. Raw logs remain in ignored artifacts.
- `summary.verified_acceptance_criteria` is `[]` by contract in S0b. `traceability.json` lists every spec test/AC with `implemented`/`status`, and lists harness IDs with `verification_credit: "none"`.
- Layout: `checks/<check-id>/` contains logs, JUnit/JSON, scans, screenshots, and Playwright traces; `build/release/` and `build/debug/` hold exports; `traceability.json` and `report.json` sit at the run root.

## Log/error scanner

Implemented in `scripts/verify/log-scanner.mjs` and re-exported by `scripts/lib/godot-cli.mjs` for S0a compatibility. It strips ANSI color codes before matching and blocks `SCRIPT ERROR`, `USER ERROR`, `ERROR:`, `WARNING:`/`WARN:`, parse errors, and script/resource-load failures. Every captured Godot log is scanned; a missing log fails.

The allowlist contains three exact GUT 9.7.1 font-UID warnings (GutSceneTheme, NormalGui, MinGui) with reasons and observed versions. Matching is exact trimmed-line equality, not substring. Browser console/page errors, failed requests, and any request outside the local static origin are separate Playwright assertions. `log-scan-proof` demonstrates the scanner blocks both `push_error` and a real GDScript runtime `SCRIPT ERROR` while Godot exits 0.

## Spec and traceability linter

`spec-linter.mjs` uses YAML frontmatter parsing and checks: required fields by doc type (spec/project vs ADR), allowed status, positive integer version, ISO dates, inline bold `**Status:**` contradiction, feature folders have `spec.md` (at least one feature spec required), unique document IDs (including schema `$id`), `related` IDs resolve, feature FR/NFR/AC/test ID patterns and uniqueness (shared IDs `LINT-SEC-001`, `LINT-L10N-001` allowed across features), acceptance matrix rows match frontmatter ACs, every AC has verification, every listed test is mapped, local Markdown links resolve, and concrete `` `docs/...` `` code paths exist (wildcard/illustrative paths are skipped). It also parses `docs/specs/index.md` and cross-checks, per feature, FR/NFR requirements, acceptance criteria, and mapped tests against the spec. At least one index traceability row and one acceptance row are required, so deleting feature specs or rows fails instead of passing vacuously.

Workflow records under `docs/roadmap-plans/` and `docs/retros/` are intentionally excluded from spec-lint: they are operational coordination/retrospective records with their own templates, not normative specs. Canonical project/spec docs remain linted.

`traceability.mjs` builds `traceability.json` from parsed specs, executed `test_results`, and `verification/traceability-map.json`. Unknown executed IDs, unexecuted registered harness tests, empty feature/AC coverage, and unknown `aligned_spec_case` values fail. Harness IDs declare `acceptance: []`; an AC becomes verified only when all its automated verification IDs passed and it has no pending human gate. S0b grants no AC credit, and `UT-SIM-001..004` remain unimplemented.

## Content validator

`content-validator.mjs` validates `verification/fixtures/sink-float-placeholder.json` with Ajv 8.20.0 against `docs/specs/schemas/feat-001-anchor-cases.schema.json`: exactly four cases, schema-valid, unique IDs, and `review_status: "placeholder"`. The L0 GUT tests compare the oracle result against each fixture's `expected_outcome`, so a fixture whose expectation contradicts the oracle fails `l0-anchor`. It is an anchor-fixture contract check, not `LINT-SAFE-SINK-001`: no approved FEAT-001 wording/claim table exists yet.

## Debug bridge and release exclusion

- `WebVerify` is a debug web export preset with custom feature `verify_bridge`; it is used only with `--export-debug` (the harness rejects `WebVerify` in release mode). The release `Web` preset excludes `verification/*`. `scripts/main.gd` loads the pilot only when `OS.is_debug_build()`, `OS.has_feature("web")`, and `OS.has_feature("verify_bridge")`. The guarded loader reference is the only harness seam in release code; bridge implementation/global and pilot resources are absent.
- `verification/bridge/bridge_policy.gd` requires both debug build and feature. `verify_bridge.gd` registers `window.__lanternVerify = {version:1, state:<JSON string>, refresh:<callback>}`. `state` is fixed-key JSON: `schema_version`, `screen`, `module_id`, `sim_state {float_state, water_level, clay_shape, step}`, `last_error` (enum or null). There are no commands, free text, PII, storage, analytics, or network APIs. S0b implements only the FEAT-001 bridge keys needed by the pilot; `tilt`, `cargo_mass`, and `hint_tier` remain planned until the production pilot models them. Add commands only if a future flow cannot be reached through input.
- Release proof: `sec-bridge-release` scans release artifacts for any `verification/` path plus `__lanternVerify`, `S0B_HARNESS_PILOT`, `verify_bridge.gd`, `verification/bridge`, and `verification/pilot`, then a Playwright probe asserts `window.__lanternVerify` is `undefined`, canvas loads, and console/page errors, warnings, failed requests, and non-local requests are empty; the probe records those diagnostics. Compiled GDScript literals are not reliably visible in the PCK, so the static scan proves resource absence while the browser probe records the JS global at probe time (after load/network-idle/two frames). The proof covers resources under `verification/` and the loaded page; copied code outside that boundary or installed later would need its own review. `verification/` is never exported in `Web`.

## FEAT-001 pilot boundary

- The pure oracle `verification/sim/sink_float_pilot.gd` and four fixtures mirror the placeholder values in draft `design.md`. They live only under `verification/`, are excluded from release, and are not production FEAT-001 code.
- The pilot scene has four large buttons (cork, clay ball, clay boat, reset) and immediate state updates. It has no production UI, prediction, cargo/tilt, hints, save, audio, l10n, PWA, or parent gate.
- Test IDs `UT-HARNESS-SINK-001..004` are aligned to `UT-SIM-001..004` only in the harness map; they do not implement or verify the spec tests. `MAN-SCI-001` is pending, `UT-SIM-*`/`E2E-SINK-*` remain planned, and no FEAT-001/FEAT-004 AC is verified.

## Deliberate red→green and scanner proof

A temporary failing assertion in `verification/gut/test_anchor_cases.gd` produced exit 1, `l0-anchor` `TEST_FAILURE`, failed JUnit/log/scan artifacts, and a red report; after reverting, `npm run verify` produced exit 0 and a green report. Sanitized excerpts are in `docs/gate-records/evidence/G3/`. `log-scan-proof` remains a permanent check: its fixture exits 0 while emitting `ERROR` (push_error) and `SCRIPT ERROR`; the scanner reports both as blocking.

## Planned components (not yet implemented)

Visual regression and baseline approval, performance/load/RAM/FPS budgets (`PERF-*`), target/hit-area audit (`TGT-*`), l10n/captions validator (`LINT-L10N-*`), claim ledger/safety wording (`LINT-SAFE-*`), asset/license checks, full `LINT-SEC-001`, save/offline checks, dialogue graph reachability, pause/parent-gate/language checks, flake rate tracking, and human/independent sign-off automation.

- **Deterministic test mode (planned):** `--fixed-fps`, fixed seed, injectable clock, disabled random animations, and fixed viewport profiles. S0b's pilot already avoids timers/randomness and uses a fixed 1280×720 viewport; it does not yet implement the general clock/seed harness.
- **FEAT-004 bridge keys (planned for Phase 2C, not implemented in S0b):** `step`, `flower_choice`, `cake_choice`, `cut_progress`, `portion_count`, `plate_state`, `lantern_placed`, `hint_tier`. S0b implements only the FEAT-001 subset needed by the pilot and MUST NOT claim FEAT-004 coverage.
- **FEAT-001 bridge keys remaining planned:** `tilt`, `cargo_mass`, `hint_tier`; S0b exposes `float_state`, `water_level`, `clay_shape`, and `step` only.
- FEAT-004 reuses these components in Phase 2C, with its own L1/L2/L3 validation coverage, not in S0b.

## Human gates and non-automatable items

Fun/enjoyment, “not scary,” cultural nuance, science expert sign-off, child safety/legal, art direction, playtest with children (consent, no PII), and independent review remain human responsibilities.

## S0a — Environment bootstrap acceptance (Phase 1B, G2 approved)

Historical acceptance: fresh clone bootstrap, pinned Godot, clean headless import, sample GUT, web export + Playwright smoke, deliberate failing test, repo hygiene. Evidence is in `docs/gate-records/G2.md`; S0a commands remain `npm run check`, `npm test`, `npm run export:web`, `npm run test:web`. S0b `verify` does not include the S0a bootstrap smoke suite or the placeholder title assertion; run `npm run check`/`npm test` as the required separate S0a regression. The release probe checks canvas load/bridge absence/diagnostics, not canvas text.

## S0b — Walking skeleton acceptance status (Phase 1C, G3 approved 2026-12-28)

- `verify` runs L0–L2 on the FEAT-001 pilot and writes JSON/artifacts: implemented; see `docs/gate-records/G3.md` (approved 2026-12-28).
- One anchor suite, one content validator, one Playwright flow through the debug bridge, log scanner, spec linter: implemented.
- Deliberate red→green recorded; failure artifacts captured; log scanner catches `SCRIPT ERROR` at exit 0: implemented; evidence in G3 record.
- Exact commands/versions documented here and in `docs/development-environment.md`: implemented.
- G3 is **approved (2026-12-28)**; this file records the approved contract, not independent sign-off for future features.

## Known limitations

- Only the FEAT-001 walking-skeleton pilot is covered; FEAT-001 gameplay, FEAT-004, L3, and human gates are not verified.
- Placeholder anchor values are not science-approved; no acceptance criterion is verified.
- Tested on Windows 11 with Playwright Chromium 1.66.1 only; no mobile browsers.
- Report/artifacts are serial-run only and not auto-pruned; two web exports per run use appreciable disk.
- Spec linter checks Markdown links and concrete `docs/...` code paths (wildcards/illustrative paths skipped), not arbitrary inline code; changelog freshness is not automated. Fixture-vs-`design.md` value consistency is manual until `MAN-SCI-001`; the L0 suite checks fixture expectation vs oracle, not design-table drift.
- S0a bootstrap smoke and placeholder title assertions remain separate `npm run check`/`npm test` checks, not part of `verify`.
- Release exclusion is proven for the web export only; native platforms are out of scope.

## Changelog

- 2026-12-21 — v2: added feature test-bridge key lists, named content/target/security validators, and FEAT-004 Phase 2C harness coverage note per C3 review decisions.
- 2026-12-25 — v3: documented the implemented S0b walking skeleton: `npm run verify`, report contract/exit codes/artifacts, scanner allowlist, spec/traceability linter, content validator, debug bridge and release proof, pilot boundary, red→green evidence, and limitations; status remains draft pending G3.
- 2026-12-28 — v4: hardened TAP todo/cancel/expected-count handling, required feature/index/FR-NFR coverage and concrete doc-path checks, enforced WebVerify debug-only, added full browser diagnostics/warnings, retry reporting, stricter export file set, and documented remaining FEAT-001 keys and S0a boundary; pending G3.
- 2026-12-28 — v5: G3 approved by product owner Vinh Hoang; status set to `approved` (contract content unchanged from v4).
- 2026-12-28 — v6: excluded workflow records under `docs/roadmap-plans/` and `docs/retros/` from spec-lint (non-spec coordination/retro artifacts); added spec-linter test (harness self-test expectation 49 → 50); canonical specs still linted.
