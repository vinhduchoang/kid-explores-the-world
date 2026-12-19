# QA & Traceability Review — Source Map

Evidence and source limits for findings. Project rules govern; external methodology supports.

## Project rules (authoritative)

| Topic | Source | Key notes |
|---|---|---|
| Process, IDs, TDD/change rules, DoD, gates | `docs/way-of-working.md` | §2B verification mapping; §3 stable uppercase IDs, never renumber, unique global/feature-scoped; §6 tests first/fail for right reason, regression first, behavior change updates spec+AC/tests+baselines+fixtures+traceability+changelog, every test traces AC/FR, every approved AC has test/gate, no done with failing/missing evidence/unexplained flaky; §8 harness automation; §9 DoD; §10 human gates/advisory agents |
| Verification layers/harness contract | `docs/testing/verification-harness.md` | L0 simulation (anchors/edge/invariants, majority); L1 integration/content validators; L2 E2E Godot web + Playwright + debug bridge (mouse/touch, critical journeys); L3 visual/perf/a11y; L4 human/independent; principles deterministic/reproducible/no fake green/log scan; target components (`verify` JSON/exit/artifacts, deterministic mode, test bridge debug-only no PII, log scanner, content validators, visual regression, perf/a11y, license/security, flake policy, independent review); spec linter; harness **not implemented yet**; S0a/S0b acceptance; tooling notes |
| Traceability/index/planned tests | `docs/specs/index.md`, `FEAT-001`/`FEAT-004` specs | Planned tests and matrix rows; status Planned/TBD; "Tests are planned IDs, not implemented"; FEAT-001 AC-001..011; FEAT-004 AC-001..007; FEAT-004 mouse+touch `E2E-TET-005` |
| Interaction verification | `docs/design/interaction-design-rules.md` §9 | ≥1 mouse E2E + ≥1 touch E2E full core flow or documented pointer-equivalence test; automated target/hit audit; no hover-only required controls; tap fallback; drag optional; human 4-year-old checks; ADR/spec note + human UX/ECE approval for exceptions |
| Hard rules/DoD/current phase | `CLAUDE.md` | Specs source of truth; TDD/ATDD; verification harness first-class; no fake green; scan logs for `SCRIPT ERROR`; agents advisory; tests/harness not implemented yet |

## External sources (supporting; see `docs/researchs/skills/qa-traceability-review/sources.md`)

| ID | Source | Use | Limitation |
|---|---|---|---|
| S-06 | Martin Fowler, *GivenWhenThen* (21 Aug 2013) | Given = preconditions; When = behavior; Then = expected changes; representation style | Practitioner article; not a standard; any test style acceptable |
| S-07 | Cucumber Gherkin Reference | Scenario = concrete example; 3–5 steps; Given/When/Then meanings; Background/Outline/Examples | Gherkin-specific syntax; project accepts other formats |
| S-08 | Agile Alliance ATDD glossary | Collaboration to write acceptance tests before build; "user's point of view"; three amigos | Glossary; no date; no Given-When-Then mention |
| S-09 | Agile Alliance BDD glossary | BDD synthesis of TDD/ATDD; given-when-then notation; scenarios/specifications | Glossary; conceptual; not tool-specific |
| S-10 | Playwright *Retries* docs | Retries off by default; passed/flaky/failed classification; "flaky" = failed first run but passed retry; advises isolated tests | Tool docs; no quarantine mechanism; project policy stricter |
| S-11 | Playwright *Test fixtures* docs | Fixtures prepare environment; "everything it needs and nothing else"; isolated between tests; setup/teardown; reuse/scoping | Tool docs |
| S-12 | Ham Vocke, *The Practical Test Pyramid* (26 Feb 2018) | Different granularity; lots of fast unit tests/fewer integration/very few E2E; E2E notoriously flaky/slow; focus critical journeys; add lower-level regression test | Practitioner article; project requires mouse+touch E2E (explicit exception) |
| S-13 | Agile Alliance TDD glossary | Write one test, fail, simplest code to pass, refactor, repeat; TDD inspired ATDD/BDD | Glossary; no "red-green-refactor" phrase; no date |
| S-14 | Google Testing Blog flaky-test posts (2016, 2020) | Only title/date/byline inspected; body unavailable | Not used for detailed claims; limitation recorded |
| S-15 | ISO/IEC/IEEE 29119-1:2022 page | Attempted; HTTP 403 | Not used; do not cite unverified ISO details |

## Source conflict rules

1. Project flake policy (logic tests never retried; quarantine/investigate/artifacts/rate) wins over Playwright retry defaults/flaky classification.
2. Project mouse + touch E2E requirement wins over generic "minimize E2E" pyramid advice; keep E2E focused/deterministic.
3. Project target harness contract vs current unimplemented state: report planned vs implemented honestly; do not treat target contract as evidence.
4. If project docs conflict (draft status, planned test IDs, missing budgets), flag for owner; do not invent values.

## Do not cite from memory

- Do not invent test results, pass/fail counts, coverage percentages, artifact paths, command output, flake rates, or tool versions.
- Do not cite Google blog/ISO details not verified in-session.
- If a budget/threshold is absent from project docs, list it as an open question or SHOULD finding.