---
id: SOURCES-SKILL-QA-TRACEABILITY-REVIEW
title: "Source Register — qa-traceability-review"
skill: qa-traceability-review
status: research
accessed: 2026-12-19
owner: project
---

# Source Register — `qa-traceability-review`

All URLs accessed **2026-12-19** unless stated. Project rules win over external methodology.

| ID | Source | Type / authority | URL | Supports | Confidence | Applicability / limitations |
|---|---|---|---|---|---|---|
| S-01 | `docs/way-of-working.md` (approved) | Project normative process | Repository path | Spec taxonomy, verification mapping, stable IDs/no renumbering, TDD/change rules §6, human/AI audience, harness automation §8, DoD §9, gates §10 | High for project rule | Current approved doc. |
| S-02 | `docs/testing/verification-harness.md` (v1, draft) | Project target test contract | Repository path | Layers L0–L4; target harness components; `verify` JSON/exit codes; deterministic mode; debug test bridge; log scanner; content validators; visual regression; perf/a11y; licensing/security; flake policy; spec linter; harness not implemented; S0a/S0b acceptance; tooling notes | High for target | Draft/target; harness not implemented; planned tests are not evidence. |
| S-03 | `docs/specs/index.md` (v7, draft) | Project index/traceability | Repository path | Planned tests, traceability matrix, planned status, index update rules | High for project state | Draft; all traceability rows currently Planned/TBD. |
| S-04 | `docs/specs/features/FEAT-001-sink-and-float/spec.md` and `FEAT-004-tet-culture-corner/spec.md` | Project feature specs (draft) | Repository paths | AC/verification matrix examples; planned test IDs; planned-not-implemented statements; mouse/touch E2E requirements | High for project state | Draft; not approved; tests planned only. |
| S-05 | `docs/design/interaction-design-rules.md` (v1, draft) | Project interaction rules | Repository path | §9 verification: mouse E2E + touch E2E full core flow (or documented equivalence), target/hit audit, hover/tap/drag checks, human 4yo checks, ADR/ECE exception | High for project rule | Draft. |
| S-06 | Martin Fowler, *GivenWhenThen* (21 Aug 2013) | Practitioner methodology (authoritative) | https://martinfowler.com/bliki/GivenWhenThen.html | Given = preconditions; When = behavior specified; Then = expected changes; style of representing tests / Specification by Example | High | Practitioner article, not a standard; notes style can be used in any test. |
| S-07 | Cucumber, *Gherkin Reference* (official docs) | Tool documentation | https://cucumber.io/docs/gherkin/reference/ | Scenario/Example = concrete example; "3-5 steps per example"; Given initial context; When event/action; Then expected outcome/observable output; Background/Scenario Outline/Examples | High | Gherkin-specific; project accepts other test formats. |
| S-08 | Agile Alliance, *Acceptance Test-Driven Development (ATDD)* glossary | Practitioner glossary | https://www.agilealliance.org/glossary/atdd/ | Team collaborates to write acceptance tests before building; "user's point of view"; three amigos: customer/development/testing | Medium–High | Glossary; no publication date shown; no Given-When-Then mention. |
| S-09 | Agile Alliance, *Behavior-Driven Development (BDD)* glossary | Practitioner glossary | https://www.agilealliance.org/glossary/bdd/ | BDD as synthesis/refinement of TDD/ATDD; given-when-then readable notation; scenario/specification terminology; conceptual approach | Medium–High | Glossary; no date shown. |
| S-10 | Playwright, *Retries* docs | Official tool documentation | https://playwright.dev/docs/test-retries | "By default failing tests are not retried"; `--retries`/config; passed/flaky/failed classification; flaky = failed first run, passed on retry; docs advise isolated tests | High | Playwright-specific; no quarantine guidance; project flake policy stricter (logic tests never retried). |
| S-11 | Playwright, *Test fixtures* docs | Official tool documentation | https://playwright.dev/docs/test-fixtures | Fixtures prepare environment; "everything it needs and nothing else"; "Test fixtures are isolated between tests"; setup/teardown; reuse/composition; scoped fixtures | High | Playwright-specific; project harness still target. |
| S-12 | Ham Vocke, *The Practical Test Pyramid*, martinfowler.com (26 Feb 2018) | Practitioner methodology | https://martinfowler.com/articles/practical-test-pyramid.html | Different granularity; fewer high-level tests; lots of unit, fewer integration, very few E2E; E2E "notoriously flaky", slow, costly; focus critical journeys; push coverage lower; add lower-level regression test | High | Practitioner article; project requires mouse+touch E2E for parity (explicit exception). |
| S-13 | Agile Alliance, *Test-Driven Development (TDD)* glossary | Practitioner glossary | https://www.agilealliance.org/glossary/tdd/ | Write one test, see it fail, simplest code to pass, refactor, repeat; TDD inspired ATDD/BDD; pitfalls | Medium–High | Glossary; does not use "red-green-refactor" phrase; no date shown. |
| S-14 | Google Testing Blog, *Flaky Tests at Google and How We Mitigate Them* (27 May 2016) / *Test Flakiness* (16 Dec 2020) | Engineering blog (body unavailable via fetch) | https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html · https://testing.googleblog.com/2020/12/test-flakiness-one-of-main-challenges.html | Only title/byline/date inspected; comments mention timing/handshake causes and rerun/reservoir ideas — not article claims | Low (for content) | JS-rendered body not retrieved; **not used for detailed claims**; project docs/Playwright/Fowler used instead. |
| S-15 | ISO/IEC/IEEE 29119-1:2022 page | Standards body page | https://www.iso.org/standard/81291.html | Attempted check; page returned HTTP 403; title/scope not verified in-session | Not used | Do not cite ISO details without verifying the standard text; excluded from findings. |

## Source-handling notes

- **Conflict C1:** Playwright retries/flaky classification vs project "logic tests never retried" → project policy wins; no blind retries; quarantine/investigate/track.
- **Conflict C2:** test pyramid "minimal E2E" vs project requirement for mouse + touch E2E per UI feature → project explicit requirement wins; keep E2E focused/deterministic.
- **Unavailable sources:** Google Testing Blog article bodies and ISO page were not readable; recorded as limitations and not used for detailed claims.
- **Project state caveat:** harness not implemented; all FEAT-001/FEAT-004 tests are planned. A reviewer must not convert planned IDs into "verified" claims.
- **Access dates:** 2026-12-19. Next review 2027-06-19 (tooling/perf cadence) or when harness/tool versions/project testing rules change.