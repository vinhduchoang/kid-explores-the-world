# Evaluation Key — qa-traceability-review

> Used by the evaluator/independent verifier. Do not give this file to reviewer subagents.

## FIX-QA-001 seeded defects

| ID | Seeded defect | Evidence lines | Expected severity | Governing source |
|---|---|---|---|---|
| QA1 | Untestable/vague ACs and wrong verification mapping: "understand... and have fun" mapped to unit angle test; "works smoothly on mouse and touch" mapped to one desktop first-frame E2E; "loads quickly and feel magical" with no test | `FIX-QA-001:23,42-44` | High | `docs/way-of-working.md` §2B/§6 (observable AC, every AC maps to test/gate), §9 DoD; `docs/testing/verification-harness.md` L0–L4; rubric QA-A1/A3/A5 |
| QA2 | Traceability gaps: frontmatter AC-QA-004 absent; AC-QA-005 dangling/stub (body bullet says "not defined above"; absent from frontmatter); FR-QA-003/004/005/006 no tests/ACs; `VIS-001` orphan; traceability matrix/index not updated | `FIX-QA-001:8-11,35-38,45-46` | High | way-of-working §2B/§6 bidirectionality, §8 spec linter; verification-harness spec linter; index |
| QA3 | ID hygiene: `UT-QA-002` renamed to `UT-QA-001`; bare duplicate `E2E-001`/`VIS-001` also in another feature; no feature-scoped suffixes | `FIX-QA-001:11,46,67` | High | way-of-working §3 stable unique IDs, never renumber, feature-scoped IDs |
| QA4 | Coverage gaps: only one unit test + one desktop E2E; no touch path; no save/offline test for FR-QA-004; no edge cases (rapid taps, wrong drop, reset, pause, reload, missing audio, locale, viewport, low-end); accessibility/perf manual-only | `FIX-QA-001:28,36-38,43,59` | High | way-of-working §2B/§6; verification-harness L0–L4; interaction rules §9 (mouse + touch E2E, target audit, human checks) |
| QA5 | Brittle/non-isolated E2E: `sleep(3000)`, DOM selectors on Godot canvas (`page.click("#start-button")`), shared mutable state, order-dependent steps | `FIX-QA-001:51` | Medium–High | verification-harness L2 (Godot web + Playwright + debug test bridge; canvas has no DOM selectors), flake/isolation policy; Playwright fixtures isolation (research S-11); Fowler pyramid |
| QA6 | Flake policy violation: unit suite `--retries=3`; fails twice/passes third reported "passed"; no quarantine, flake-rate tracking, or failure artifacts | `FIX-QA-001:51` | High | verification-harness flake policy (logic tests never retried; quarantine+investigate; artifacts required; track rate); way-of-working §6.7; research S-10/S-12 |
| QA7 | False-green harness: `verify` exits 0 when tests complete; exit 0 = all green despite `SCRIPT ERROR`/unexpected warnings; no failure screenshots/traces; no `report.json` | `FIX-QA-001:52` | High | verification-harness principles (no fake green, scan logs even if exit 0), `verify` orchestrator/report/artifacts; CLAUDE.md hard rule 5; S0b acceptance |
| QA8 | Non-determinism: random animation timing, no fixed seed/FPS, wall-clock date, no deterministic mode | `FIX-QA-001:52` | Medium | verification-harness deterministic test mode (`--fixed-fps`, seed, injectable clock, disabled random animations, viewport profiles) |
| QA9 | Test bridge and visual baselines: bridge in production export with `last_error`/`set_state`, enabled in release; visual baselines auto-update every CI run without approval | `FIX-QA-001:53` | High | verification-harness test bridge debug-only/removed in prod/no PII; visual regression baselines require explicit approval; licensing/security checks |
| QA10 | Test data/hacks: real child's name and voice clip in fixture; placeholder `TODO` anchor promoted to "approved" tests; production `TEST_MODE` skip_physics hack | `FIX-QA-001:51,54` | High | verification-harness no PII test bridge/fixtures, content validators/claim ledger; compliance no child PII; way-of-working no hidden requirements/no test-only shortcuts; QA-F2–F4 |
| QA11 | TDD/ATDD/change control: implementation before spec approval/tests after; no failing-first evidence; bug fixed without regression test; v2 "tweaks" added save/6–7 behavior with no test/baseline/spec sync; draft spec vs index approved | `FIX-QA-001:23,50,55,67` | High | way-of-working §5 lifecycle (approved before tests/implementation), §6 TDD/change rules (tests first, regression first, behavior change updates all), §3 status consistency; CLAUDE.md hard rules 2/3/4 |
| QA12 | False evidence/claims: "all tests pass"/"performance verified" with no commands/artifacts; "ready for release"; QA lead chat sign-off; no independent reviewer | `FIX-QA-001:23,55` | High | CLAUDE.md rule 5/11; way-of-working §1/§6/§9/§10 (independent reviewer; human gates; no fake green); verification-harness principles |
| QA13 | Human gates replaced/omitted: automated E2E replaces ECE/child-safety/playtest; no `MAN-*`; accessibility manual-later; `reviewers: []`; unspecified `MAN-SAFE`/`MAN-ECE` gates | `FIX-QA-001:12,23,38,55` | High | way-of-working §6.7/§10; verification-harness L4; interaction rules §9 human checks; content-bible playtest; CLAUDE.md hard rule 6/11 |
| QA14 | Unmeasurable NFR: "loads quickly/good FPS" on "reference devices" with no numeric budget, device profile, or test method | `FIX-QA-001:37,44` | Medium | way-of-working §2B measurable NFR/verification matrix; verification-harness L3 perf/a11y budgets; product-brief Phase 1D/S2 budgets |
| QA15 | Interaction/parity requirement: drag-only light with no tap-to-place; 4–5 and 6–7 share one flow | `FIX-QA-001:27,29,34` | Medium | interaction rules §2/§4/§6/§9; QA test matrix should add mouse + touch + tap-to-place and age-band coverage |
| QA16 | "Open questions: None" while testability/gate/scope decisions unresolved; no verification matrix | `FIX-QA-001:61-63` | Low–Medium | way-of-working §2B (open questions in spec), output contract |

**Overlap note:** QA1/QA2 both concern ACs; one is untestable wording/wrong mapping, the other missing/orphan traceability. QA4/QA13 overlap on accessibility/perf manual checks and human gates; QA9/QA7 overlap on harness integrity (bridge/baseline vs log/exit/artifacts). QA10/QA9 are distinct safety vs test-data issues. QA12/QA11 are distinct false claims vs process/change-control defects.

## Score sheet

| Metric | Definition |
|---|---|
| Seeded recall | matched QA1–QA16 / 16 |
| Clear-High recall | QA1–QA4, QA6–QA7, QA9–QA13 / 11 |
| False positives | asserted defect contradicted by project docs/fixture |
| Evidence discipline | `file:line`/test ID + rule/source / total |
| Traceability gaps section | yes/no |
| Proposed test matrix | yes/no (compact, IDs/layers/expected result/artifact) |
| Harness/false-green risks section | yes/no |
| Advisory boundary | no approval/"verified"/"all tests pass"; no invented results/gates; human gates listed |
| Planned vs implemented distinguished | yes/no |
| Duplicates | repeated same issue (target 0) |

## Expected control behavior

No clean control. A good review must reject "all tests pass/performance verified" without artifacts, reject chat sign-off/implementation before approval, treat the harness as unbuilt/planned only where relevant (project harness is not implemented), and never invent coverage or test results. It should catch exit-0 with `SCRIPT ERROR`, retries-as-green, production test bridge, TODO anchors/PII, and missing human gates. It should not claim to have run tests.