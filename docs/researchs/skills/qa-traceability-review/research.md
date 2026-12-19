---
id: RESEARCH-SKILL-QA-TRACEABILITY-REVIEW
title: "Research Dossier — qa-traceability-review"
skill: qa-traceability-review
status: research
researched_on: 2026-12-19
next_review: 2027-06-19
owner: project
---

# Research Dossier — `qa-traceability-review`

Advisory research for reviewing acceptance criteria, test design, AC↔test traceability, verification-harness integrity, TDD/ATDD evidence, flake policy, and test data for Kid Explores the World. It does **not** replace running tests, independent review, or human gates; it never fabricates test results or coverage. Project documents (`docs/way-of-working.md`, `docs/testing/verification-harness.md`, `docs/specs/index.md`, `docs/design/interaction-design-rules.md`, `CLAUDE.md`) are the source of truth.

## 1. Research questions

| ID | Question |
|---|---|
| RQ1 | What makes acceptance criteria testable, observable, and unambiguous, and how do Given/When/Then and ATDD help? |
| RQ2 | What traceability rules and stable-ID/change-control rules does the project require? |
| RQ3 | What verification layers, artifacts, log scanning, and harness-integrity rules define "no fake green"? |
| RQ4 | What do practitioner sources say about test isolation, flaky tests, retries, and the test pyramid? |
| RQ5 | What belongs in human gates/manual checks, and what must a QA reviewer refuse to claim? |

## 2. Method and source hierarchy

1. **Project rules first:** `docs/way-of-working.md` (§6 TDD/change rules, §8 harness, §9 DoD, §10 gates), `docs/testing/verification-harness.md` (layers, components, flake policy, spec linter, S0a/S0b acceptance), `docs/specs/index.md` (IDs/traceability matrix), `docs/design/interaction-design-rules.md` §9 verification, `CLAUDE.md`.
2. **Peer/practitioner methodology:** Martin Fowler *GivenWhenThen* (2013) and *The Practical Test Pyramid* (Vocke, 2018); Agile Alliance glossary entries for TDD, ATDD, BDD; official Cucumber Gherkin reference.
3. **Tool documentation:** Playwright docs on retries and test fixtures (official).
4. **Limitations recorded:** Google Testing Blog flaky-test pages were JS-rendered/body-unavailable (only title/byline/comments inspected); ISO/IEC/IEEE 29119 page returned 403; these are not used for detailed claims.

## 3. Findings

### F1 — Testable acceptance criteria are concrete examples with observable outcomes

- **Fact:** Fowler describes Given-When-Then as "a style of representing tests" and specifying behavior through Specification by Example: **Given** = "pre-conditions to the test", **When** = "the behavior that you're specifying", **Then** = "the changes you expect due to the specified behavior" [S-06].
- **Fact:** Cucumber's Gherkin reference calls a `Scenario`/`Example` "a concrete example that illustrates a business rule", recommends "3-5 steps per example", and says `Then` should verify "an expected outcome, or result" (ideally an observable output) [S-07].
- **Fact:** Agile Alliance defines ATDD as collaboration by team members with different perspectives to write acceptance tests before building functionality, representing "the user's point of view"; the "three amigos" are customer ("what problem are we trying to solve?"), development ("how might we solve this problem?"), and testing ("what about…") [S-08]. BDD is "a synthesis and refinement of practices" from TDD/ATDD using given-when-then with role-feature stories [S-09].
- **Fact:** Agile Alliance TDD describes a tight coding/testing loop: write one unit test, see it fail, add simplest "just enough" code to pass, refactor, repeat while "accumulating" tests [S-05].
- **Inference:** An AC like "children understand the concept" or "works well on mouse and touch" is not testable without a concrete precondition, action, and observable result/test method/evidence. ACs should be split to one observable behavior each; data variations use examples/outlines; verification matrix must name layer, test ID, method/data, expected result/artifact, and gate.
- **Limitation:** Given-When-Then is a representation style, not a requirement that every unit test use Gherkin; project accepts UT/IT/E2E/human gates.

### F2 — Traceability is bidirectional and ID-stable; change control is part of done

- **Fact:** `docs/way-of-working.md` requires every `AC-xxx` to map to a unit/integration/E2E/visual/perf test or human gate (§2B); tests written/updated first and must fail for the right reason; bug fix = failing regression test first; any behavior change updates spec + acceptance/tests + baselines/fixtures + traceability + changelog in the same change set; every test traces to an `AC/FR`, every approved `AC` has at least one test/gate; no merge/“done” with failing checks, missing evidence, or unexplained flaky tests [S-01].
- **Fact:** Naming: stable IDs (`FEAT-`, `FR-`, `NFR-`, `AC-`, `UT-`, `IT-`, `E2E-`, `VIS-`, `PERF-`, `LINT-`, `MAN-`, `ASSET-`, etc.); never renumber IDs; deprecate/supersede instead; IDs unique across repo; reuse a shared global test only by linking, otherwise feature-scoped IDs (e.g., `MAN-ECE-TET-001`) [S-01].
- **Fact:** The spec linter (`verify --specs` target) validates frontmatter/status/version/URLs, unique IDs, stable references, no broken links, each feature folder has `spec.md`, every approved AC maps to a test/human gate and vice versa, changelog updated on behavior change, no orphan/contradictory spec [S-02].
- **Fact:** `docs/specs/index.md` holds the traceability matrix with Planned status; FEAT-001 and FEAT-004 specs declare planned tests but state "Tests are planned IDs, not implemented" [S-03, S-04].
- **Inference:** A QA review should check both directions: orphan ACs (no test/gate), orphan tests (no AC/FR), duplicate IDs across features, unplanned tests, planned tests presented as evidence, missing changelog/index updates, and untestable ACs. All project spec tests are currently planned only.

### F3 — Verification layers and "no fake green" harness rules

- **Fact:** Target layers: L0 simulation core (anchor cases, edge cases, invariants, `step(dt,state)`, pure GDScript headless, fixed-step/seed, majority); L1 integration/content (scene wiring, input, save/load, pause/reset, dialogue graph reachability/endings, l10n keys, JSON schema, claim ledger, safety lexicon, asset/license manifest); L2 E2E UI/behavior via Godot web export + Playwright + debug-only test bridge; L3 visual/perf/a11y (screenshot baseline with masks/tolerance, blank/overflow, FPS/load/RAM/bundle, tap targets, captions, reduce motion, flashing); L4 human/independent (science, ECE, culture, child safety, legal/privacy, story quality, fun/art) [S-02].
- **Fact:** Harness principles: deterministic, machine-readable, reproducible; artifacts for every failure; traceability requirement → acceptance → test/gate → evidence; **no fake green** — scan logs for Godot `SCRIPT ERROR`/unexpected warnings even if exit code is 0; agent is not final judge [S-02].
- **Fact:** Target harness components include: `verify` orchestrator writing `artifacts/<run-id>/report.json`, screenshots/traces/logs, non-zero exit on failure; deterministic test mode (`--fixed-fps`, fixed seed, injectable clock, disabled random animations, fixed viewport profiles); debug/test-only test bridge (semantic state/commands; disabled/removed in production; no PII); log/error scanner failing on `SCRIPT ERROR`, `push_error`, unexpected warnings; content validators; visual regression (baselines updated only with explicit approval); perf/a11y checks; licensing/security checks (no unknown/paid assets, no analytics/PII, test bridge off in release, no unexpected network calls); flake policy; independent review [S-02].
- **Fact:** The harness is **not implemented yet**; S0a environment bootstrap and S0b harness walking skeleton are planned (S0b acceptance requires `verify` L0–L2 on FEAT-001, anchor suite, content/story validator, Playwright E2E via debug bridge, log scanner, spec linter, deliberate red→green demonstration, failure artifacts, log scanner catching `SCRIPT ERROR` even if Godot exits 0) [S-02, `CLAUDE.md`].
- **Fact:** `--write-movie` requires display/rendering; headless crashed in one Godot 4.7.2 test — prefer web export + Playwright for visual evidence; GdUnit4 6.2.3 rejected plain `--headless` in one test — verify per version [S-02].
- **Fact:** Interaction rules §9 require each UI feature to include at least one mouse E2E and one touch E2E path (or documented pointer-equivalence test) for the full core flow, target/hit-area audit, no-hover-only required controls, tap-to-place fallback, drag optional path, and human checks with a 4-year-old; exceptions require ADR/spec note + human UX/ECE approval [S-05].
- **Inference / recommendation:** A QA review must distinguish planned vs implemented tests and artifacts; demand evidence for "verify green"/"tests pass"; flag any claim of green that ignores log scan, missing artifacts, skipped tests, or absent harness.

### F4 — Test isolation, flaky policy, and retries

- **Fact:** Project flake policy: **no flaky logic tests**; logic tests **never retried**; quarantine + investigate; failure artifacts required; track flake rate [S-02].
- **Fact:** Playwright docs: "By default failing tests are not retried"; retries enabled via `--retries`/config; results are classified passed/flaky/failed; "flaky" means it "failed on the first run, but passed when retried"; docs advise "It is usually better to make your tests isolated, so they can be efficiently run and retried independently" [S-10].
- **Fact:** Playwright fixtures prepare a test's environment: tests receive "everything it needs and nothing else"; "Test fixtures are isolated between tests"; setup/teardown encapsulated; page/context isolated per test while browsers are shared [S-11].
- **Fact:** Fowler/Vocke's test pyramid: "Write tests with different granularity" and "The more high-level you get the fewer tests you should have"; lots of small/fast unit tests, fewer integration/contract tests, "very few" E2E tests; E2E tests are "notoriously flaky", slow, costly; focus them on critical user journeys and "reduce the number of end-to-end tests to a bare minimum"; UI behavior can often be covered lower down; when a higher-level test finds a defect, add a lower-level regression test [S-12].
- **Inference:** Retry-based green is not evidence; any retry/flaky handling must follow the project policy (logic tests never retried; E2E flakes quarantined/investigated with artifacts and tracked rate). The project's mouse+touch E2E requirement is a deliberate exception to "minimal E2E"; keep those few tests high-value, deterministic, and isolated.
- **Limitations:** Google Testing Blog flaky-test articles (2016, 2020) were not readable beyond title/byline/comments; Playwright retries page gives no quarantine mechanism; project policy governs.

### F5 — Test data, fixtures, determinism, and PII

- **Fact:** Project requires deterministic test mode: fixed FPS, fixed seed, injectable clock, disabled random animations, logged seed/version, fixed viewport profiles [S-02]. Anchor-case fixtures and claim ledger/validators must be sourced; content validators include claim ledger, safety lexicon, dialogue graph reachability, l10n keys, asset/license manifest [S-02].
- **Fact:** The test bridge is debug/test-only, disabled/removed in production, no PII; licensing/security checks include no analytics/PII, no unexpected network calls in MVP [S-02].
- **Fact:** Playtest/child data require consent/no PII/child stop; project baseline forbids child PII/accounts; test fixtures must not embed personal data or real child media [S-01, S-06 project docs].
- **Inference:** Flag hard-coded sleeps/timing races, shared mutable test state, order dependence, random seeds, wall-clock/date dependence, locale/timezone dependence, placeholder claim values promoted to approved tests, unmasked screenshots containing PII, and tests that pass due to test-only production hooks. Test data should be explicit, minimal, licensed/sourced, and reproducible.

### F6 — Human gates and what automation cannot prove

- **Fact:** L4 is human/independent: science accuracy, ECE, culture, child safety, legal/privacy, story quality, fun/art; human gates sign evidence; independent reviewer is fresh-context and the agent is not final judge [S-02, S-01].
- **Fact:** Project interaction rules require human checks: 4-year-old can complete with hints, no reading, no frustration, parent co-play, no precision/timing complaints; any exception needs ADR/spec note + human UX/ECE approval [S-05].
- **Fact:** Agents cannot approve specs or sign human gates; an agent that drafted/changed a spec/code must not approve its own work [S-01, `CLAUDE.md`].
- **Recommendation:** QA output must list `MAN-*`/playtest gates separately from automated tests, state what cannot be automated, and never claim a feature is "verified", "approved", or "all tests pass" without actual command output/artifacts.

## 4. Conflicts and source tensions

| ID | Tension | Resolution in skill |
|---|---|---|
| C1 | Playwright supports retries and classifies "flaky" as pass-after-retry; project says logic tests never retried and no flaky logic tests. | Project policy wins; retries are not evidence; quarantine/investigate with artifacts and flake-rate tracking. |
| C2 | Test pyramid says minimize E2E; project interaction rules require at least one mouse E2E + one touch E2E for every UI feature. | Project requirement is explicit and wins for child-game parity; keep E2E focused on critical journeys and deterministic. |
| C3 | `verification-harness.md` defines a target contract but harness is not implemented; FEAT specs list planned test IDs. | Planned tests are not evidence; verdict on plan/testability only, flag harness/evidence gaps honestly. |
| C4 | Playwright docs give no quarantine mechanism; project requires quarantine + investigate. | Project policy governs; reviewer checks presence of quarantine/tracking process rather than assuming tool default. |
| C5 | Google Testing Blog/ISO 29119 pages inaccessible (JS/403); web summaries vary. | Do not cite unavailable details; rely on verified project docs + Fowler/Cucumber/Agile Alliance/Playwright pages with limitations recorded. |

## 5. Implications for `qa-traceability-review`

**MUST checks**

1. Every FR/NFR has observable AC(s); every AC has Given/When/Then (or equivalent) precondition/action/observable outcome/test method; no vague "understand/works well/intuitive".
2. Bidirectional traceability: every approved AC → ≥1 test/human gate; every test → AC/FR; no orphan/duplicate/planned-only-as-evidence; matrix/index updated.
3. Stable unique IDs: no renumbering; feature-scoped suffixes where needed (`MAN-ECE-TET-001`, `E2E-TET-005`); frontmatter acceptance/tests match matrix.
4. Test layers fit: L0 simulation/anchor cases; L1 integration/content validators; L2 E2E mouse + touch full core flow (or documented pointer-equivalence test); L3 visual/perf/a11y; L4 human/playtest; include edge cases, offline/save, pause/reset, wrong drops, accessibility, l10n.
5. Harness integrity: `verify` contract/artifacts/exit codes; log scan for Godot `SCRIPT ERROR`/unexpected warnings even if exit 0; deterministic seed/FPS/clock; debug-only test bridge off in prod; no fake green; report planned vs implemented.
6. Flake policy: logic tests never retried; flaky tests quarantined/investigated with artifacts and tracked rate; no blind retries; isolation/order independence.
7. Test data/fixtures: explicit, deterministic, sourced; anchor/claim fixtures traced to claim ledger/reviewers; no PII/child media; no placeholder promoted to approved test; no test-only production hacks.
8. Human gates explicit `MAN-*`/playtest for science/ECE/culture/child-safety/fun/art/legal; automation not presented as sign-off; no "verified/approved" claim without evidence.
9. TDD/ATDD/change control: tests first/fail-for-right-reason; bug fix regression test first; behavior change updates spec + AC/tests + baselines/fixtures + traceability + changelog same change set.
10. Evidence discipline: cite exact `file:line`/test ID; distinguish Fact/Inference/Recommendation; no invented test results/coverage/pass claims.

**SHOULD checks**

- Propose a compact test matrix per FR/AC: ID, layer, scenario/preconditions, data/seed, expected observable result, artifact, gate.
- Check edge cases: rapid taps, wrong drop, reset mid-state, pause/resume, reload/offline, missing audio, locale switch, small viewport, low-end device, repeated completion, parent gate boundary, no network calls.
- Check screenshot masks/tolerance and approval for baseline updates; no auto-updating visual baselines.
- Check IDs/status/changelog consistency across spec frontmatter, index, tests, and traceability matrix.
- Check test-data licensing/sources and that claim-ledger/anchor fixtures reflect approved SME values.

**MAY checks**

- Suggest splitting compound ACs, adding boundary/examples/Scenario Outline rows, or adding a lower-level regression test when an E2E defect is found.
- Suggest a minimal deterministic fixture/test bridge command or artifact list.

## 6. Human gates and non-automatable judgments

- Human gates: science SME, ECE, cultural reviewers/folklorist, child-safety/privacy, legal counsel, playtest/fun/art, independent reviewer.
- This skill cannot run tests on the project's behalf, certify coverage, sign `MAN-*` gates, approve specs/tests, or declare a feature verified.

## 7. Limitations

- No harness/tests exist yet (S0a/S0b planned); all FEAT-001/FEAT-004 test IDs are planned, not executed. Findings are plan/testability findings, not runtime results.
- External methodology sources are practitioner guidance, not a substitute for project rules; Google Testing Blog/ISO pages were inaccessible or body-unavailable; limitations recorded in `sources.md`.
- No code coverage measurement, CI logs, or artifacts were available; do not infer green status.
- Research snapshot 2026-12-19; next review 2027-06-19 or when harness/tool versions change.

## 8. References

See `sources.md` for URLs, access dates, types, supported claims, confidence, and limitations.