# QA & Traceability Review — Detailed Rubric

Load on demand. Project rules win over this rubric and external methodology.

## A. Acceptance-criteria testability

| Check | MUST/SHOULD | Evidence to look for | Flag if |
|---|---|---|---|
| QA-A1 Observable AC | MUST | Each FR/NFR has concrete AC with precondition/action/observable result or named method | "Understand", "works well", "intuitive", "fun", "looks nice" without observable check |
| QA-A2 Given/When/Then or equivalent | SHOULD | Given context, When action, Then observable outcome; one behavior per test; 3–5 steps for scenario examples | Multiple unrelated behaviors in one AC; no expected result |
| QA-A3 Test method/gate named | MUST | AC → test ID (layer) or `MAN-*` gate with evidence expectation | AC with no mapped test/gate |
| QA-A4 Edge/error states | MUST | Empty/error/wrong-drop/rapid taps/pause/reload/offline/missing audio/locale/small viewport | Only happy path; no negative/edge cases |
| QA-A5 Measurable NFRs | SHOULD | Numeric budgets/thresholds or explicit measurement method/device profile | "Fast", "accessible" without metric/method |

## B. Traceability and IDs

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| QA-B1 Bidirectional map | MUST | Every approved AC → ≥1 test/gate; every test → AC/FR; matrix/index updated | Orphan AC/test; missing matrix row; stale status |
| QA-B2 Stable unique IDs | MUST | No renumbering; global unique; feature-scoped suffixes (`MAN-ECE-TET-001`, `E2E-TET-005`); frontmatter matches body/matrix | Duplicate IDs; renumbered IDs; unscoped collision |
| QA-B3 Planned vs implemented | MUST | Honest status (planned/TBD vs executed/artifact); no planned ID cited as evidence | "Tests pass" without execution/evidence; Planned row treated as done |
| QA-B4 Change control | MUST | Behavior change updates spec + AC/tests + baselines/fixtures + traceability + changelog same change set | Spec/test drift; missing changelog/index update |

## C. Test layers and coverage (project L0–L4)

| Layer | MUST/SHOULD | Check | Flag if |
|---|---|---|---|
| L0 simulation | MUST for sim features | Anchor cases, edge cases, invariants, deterministic `step(dt,state)`, fixed-step/seed | Only UI tests; no anchor cases |
| L1 integration/content | MUST | Scene wiring/input/save/load/pause/reset; dialogue graph reachability; l10n keys; JSON schema; claim ledger; safety lexicon; asset/license manifest | Missing save/offline/content validator |
| L2 E2E | MUST | Full core flow mouse + single-finger touch (or documented pointer-equivalence), parent gate, reset/save; Godot web + Playwright + debug bridge; no DOM-selector assumptions | Only one input path; only "mouse or touch"; no full flow |
| L3 visual/perf/a11y | MUST | Screenshot baseline/masks/tolerance; blank/overflow; FPS/load/RAM/bundle; target/hit audit; captions; reduce-motion; flashing; low-end/small viewport | No visual/perf/a11y evidence |
| L4 human/independent | MUST | Explicit `MAN-*` gates/playtest: science, ECE, culture, child-safety, legal, fun/art, independent reviewer | Automation presented as human sign-off; missing `MAN-*` |
| Edge cases | MUST | Rapid taps, wrong drop, reset mid-state, pause/resume, reload/offline, missing audio, locale switch, small viewport/low-end, repeated completion, parent-gate boundary | Happy path only |

## D. Harness integrity ("no fake green")

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| QA-D1 Verify contract | MUST | `verify` runs layers, writes `artifacts/<run-id>/report.json` + screenshots/traces/logs, exits non-zero on failure | No artifacts; exit code ignored; report missing |
| QA-D2 Log scan | MUST | Fails on Godot `SCRIPT ERROR`, `push_error`, unexpected warnings even if exit code 0; known harmless warnings classified | "Exit 0 = pass" ignoring logs |
| QA-D3 Determinism | MUST | Fixed FPS/seed, injectable clock/random, fixed viewport profiles; seed/version logged | Nondeterministic time/random/animation in tests |
| QA-D4 Test bridge | MUST | Debug/test-only; semantic state/commands; disabled/removed in production; no PII | Bridge in release; PII exposed; production hooks for tests |
| QA-D5 Content validators | SHOULD | Claim ledger, safety lexicon, dialogue reachability, VO/subtitle manifest, l10n, schema, license | Missing validator for safety/content claims |
| QA-D6 Visual baselines | SHOULD | Explicit approval for baseline updates; masks/tolerance; artifact diff | Auto-updating baselines; unapproved baseline churn |
| QA-D7 Licensing/security | SHOULD | No unknown/paid assets, no analytics/PII, no unexpected network calls in MVP | Untracked assets/network/PII |
| QA-D8 Red→green proof | SHOULD | Deliberate failing test/artifact + log scanner catches SCRIPT ERROR even with exit 0 (S0b) | No proof harness can fail; only green shown |

## E. Flake policy and isolation

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| QA-E1 No flaky logic tests | MUST | Logic tests deterministic; never retried | Retries configured for logic tests; unexplained flakes |
| QA-E2 Quarantine + investigate | MUST | Flake quarantine process, failure artifacts, flake-rate tracking, owner | Blind retries; "flaky" ignored; no artifact |
| QA-E3 Isolation/order | MUST | Tests independent, isolated fixtures, no shared mutable state/order dependence, no hard-coded sleeps/wall-clock/locale | Order-dependent tests; sleeps; shared mutable state |
| QA-E4 Retries not evidence | MUST | Playwright "flaky" classification understood; pass-after-retry not reported as clean pass | "Green" claim relies on retried test |

## F. Test data and fixtures

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| QA-F1 Deterministic data | MUST | Fixed seed/input; reproducible; explicit anchor values | Random/untracked data; seed missing |
| QA-F2 Sourced anchors/claims | MUST | Claim-ledger/SME/reviewer-approved values; fixtures trace to source | Placeholder values promoted to approved tests |
| QA-F3 No PII/child media | MUST | No real child faces/voices/names/birthdates/PII in fixtures/logs/screenshots | Unmasked PII; child media in repo |
| QA-F4 No test-only hacks | MUST | Production code unmodified for tests; debug bridge isolated | Test-only production shortcuts; hidden flags |

## G. TDD/ATDD/change control

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| QA-G1 Failing test first | MUST | Test added/updated before implementation; fails for right reason; evidence/plan | Implementation-first with no red step |
| QA-G2 Regression first | MUST | Bug fix adds failing regression test first | Bug fixed without regression test |
| QA-G3 ATDD collaboration | SHOULD | AC written with user/QA/dev perspectives; examples concrete; acceptance tests planned before build | AC invented after code; no collaborator review |
| QA-G4 Synchronized change | MUST | Spec + AC/tests + baselines/fixtures + traceability + changelog in same change set | Drift between spec/index/tests |

## H. Claims, evidence, human gates

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| QA-H1 No invented results | MUST | No pass/fail/coverage/artifact/command output without evidence; say planned/not run | Fabricated coverage or "all tests pass" |
| QA-H2 Human gates explicit | MUST | `MAN-*`/playtest for science/ECE/culture/child-safety/legal/fun/art + independent reviewer | Gate omitted or replaced by automated test |
| QA-H3 Advisory boundary | MUST | No approval/sign-off; open questions stated | Claims "verified/approved/sign-off" |

## I. Common false positives (avoid)

- Do not flag **planned harness not implemented** as a defect by itself; flag missing plan/test mapping or false claims of green.
- Do not require **100% E2E coverage**; project requires critical journeys (mouse + touch) plus lower-layer coverage.
- Do not demand **Gherkin syntax** for every test; Given/When/Then or equivalent observable structure is enough.
- Do not treat Playwright's default retry feature as permission to accept flakiness; project flake policy is stricter.
- Do not invent numeric budgets; if project docs lack a value, raise an open question or SHOULD finding.
- Do not require automated tests for fun/not-scary/cultural nuance; those are L4 human gates.
- Do not claim a test passed or coverage % from static document review.