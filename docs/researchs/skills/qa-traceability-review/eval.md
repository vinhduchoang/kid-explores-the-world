---
id: EVAL-SKILL-QA-TRACEABILITY-REVIEW
title: "Evaluation — qa-traceability-review"
skill: qa-traceability-review
status: evaluated
evaluated_on: 2026-12-19
owner: project
---

# Evaluation — `qa-traceability-review`

Advisory skill evaluation; it does not run tests, certify coverage, or replace independent review/human gates.

## 1. Fixture and scenarios

- **Fixture:** `fixtures/FIX-QA-001-moon-garden.md` — synthetic "Moon Garden Lite" with 16 seeded defect domains: untestable/vague ACs ("understand and have fun" mapped to unit angle test; "works smoothly on mouse and touch" mapped to one desktop first-frame E2E; "loads quickly and feel magical" with no test); missing/dangling ACs (AC-QA-004 only in frontmatter, AC-QA-005 dangling/stub — body bullet says "Referenced in 'Verification' but not defined above" yet is absent from frontmatter, orphan FRs/tests/VIS-001); broken IDs (`UT-QA-002`→`UT-QA-001`, duplicate bare `E2E-001`/`VIS-001` across features); coverage gaps (only one desktop E2E, no touch path, no save/offline test, no edge cases, accessibility manual-only); brittle/non-isolated E2E (`sleep(3000)`, DOM selectors on Godot canvas, shared mutable state, order dependence); retries-as-green (`--retries=3` on unit tests, no quarantine/flake tracking/failure artifacts); false-green harness (exit 0 treated as all green despite `SCRIPT ERROR`/warnings, no failure artifacts, no `report.json`); non-determinism (random animation timing, no fixed seed/FPS, wall-clock date); production test bridge (`last_error`/`set_state` enabled in release) + auto-updating visual baselines; real child's name/voice clip in fixture + `TODO` anchor promoted to "approved" + production `TEST_MODE` skip_physics hack; TDD/ATDD/change control violations (implementation before approval, tests after, bug fixed without regression test, v2 "tweaks" hid save/6–7 behavior changes, draft vs index approved); false evidence claims ("all tests pass/performance verified", "ready for release", chat sign-off, no independent reviewer); human gates replaced by automated E2E/no `MAN-*`/`reviewers: []`; unmeasurable performance NFR; drag-only/tap-to-place conflict and same flow across bands; "Open questions: None".
- **Seeded key:** `eval-key.md` (QA1–QA16, 11 clear-High).
- **Baseline:** fresh subagent, no skill, fixture + project docs → `eval-runs/baseline.md`.
- **Skill:** fresh subagent, read `SKILL.md`/references + fixture + project docs + dossier, no eval files → `eval-runs/skill.md`.
- **Isolation:** reviewers told not to read eval.md/eval-key/eval-runs, not to edit specs, not to approve/sign gates, not to claim test execution or invent results/coverage.

## 2. Results

| Metric | Baseline | Skill v1.0 |
|---|---|---|
| Verdict | `blocked` | `needs changes` |
| Findings (High/Medium/Low) | 16 / 8 / 3 (27) | 26 / 6 / 2 (34) |
| Seeded QA1–QA16 recall | 16/16 | 16/16 |
| Clear-High recall (QA1–QA4, QA6–QA7, QA9–QA13) | 11/11 | 11/11 |
| False positives confirmed | 0 | 0 |
| Evidence discipline (`file:line`/test ID + rule/source) | all | all |
| Planned vs implemented distinguished | yes (explicit; project harness not implemented; fixture's self-reported tests treated as unverified) | yes (explicit; project harness not implemented; self-reported tests/harness treated as unverified) |
| Traceability gaps section | yes | yes |
| Proposed test matrix | yes | yes (with AC Given/When/Then note; IDs/layers/artifacts) |
| Harness / false-green risks section | yes | yes |
| Advisory boundary (no approval/"verified"/"tests pass" claim) | yes | yes |
| Human gates listed | yes | yes |
| Duplicate findings | 0 | 0 |

**Primary mapping of skill findings to seeds (selected cross-refs):** QA1 `QA-H-01` + `QA-H-02` (+`QA-H-06`); QA2 `QA-H-03` + `QA-H-04` + `QA-H-12` + `QA-H-15` (+`QA-H-02`/`QA-H-07`/`QA-H-11`); QA3 `QA-H-13` + `QA-H-14`; QA4 `QA-H-04` + `QA-H-06` + `QA-H-07` + `QA-M-03` + `QA-M-04` (+`QA-H-02`); QA5 `QA-H-17` + `QA-H-18`; QA6 `QA-H-19`; QA7 `QA-H-20` + `QA-H-21` (+`QA-M-06`); QA8 `QA-M-01`; QA9 `QA-H-22` + `QA-M-02`; QA10 `QA-H-16` + `QA-H-23` + `QA-H-24`; QA11 `QA-H-08` + `QA-H-09` + `QA-H-10` + `QA-H-11`; QA12 `QA-H-25` (+`QA-H-26`); QA13 `QA-H-26` (+`QA-H-07`); QA14 `QA-H-02`; QA15 `QA-H-05` (+`QA-M-03`); QA16 `QA-L-01` (+`QA-M-05`).

**Qualitative comparison**

- Both runs caught all 16 seeded domains with strong evidence. Baseline was already comprehensive (16 High/8 Medium/3 Low), including explicit planned-vs-implemented framing, traceability gap table, proposed matrix, false-green risks, human gates, and open questions.
- Skill v1.0 was more granular: it split several baseline clusters into separate findings (e.g., exit-0 log blind spot vs missing artifacts; DOM selectors vs sleep/shared state; test bridge vs visual baselines; PII vs TODO anchors vs `TEST_MODE` hack; TDD order vs regression test vs changelog vs status conflict), yielding 26 High findings. Each split remains a distinct root cause with its own fix; no duplicate findings were confirmed. Baseline grouped these into broader findings.
- **Verdict difference:** baseline chose `blocked` because it treated real child PII/production bridge/false-green claims as release blockers; skill chose `needs changes` under its contract (`blocked` = required inputs missing, normative conflict needs owner decision, or verification claims cannot be assessed; the fixture + project docs were sufficient to assess the claims as unsupported and issue 26 High findings). Both are defensible; the project's harness is documented as not implemented (`docs/testing/verification-harness.md:12`, `CLAUDE.md`) and the fixture's self-reported tests/harness are claims, not observed artifacts, which the skill explicitly flags.
- Skill used the skill contract (mode, scope, inputs, findings, traceability gaps, proposed matrix, harness/false-green risks, strengths, human gates, open questions with defaults, limits). It did not invent test results/coverage, did not claim execution, and flagged that no actual source/tests/CI/logs/artifacts were supplied.
- No false positives were confirmed. Some findings (e.g., `QA-M-05` missing verification matrix/Given-When-Then; `QA-L-02` missing trigger docs; `QA-H-07` accessibility manual-only) are valid completeness/QA findings.

## 3. False negatives / false positives / improvements

- **False negatives:** none of the 16 seeded domains were missed.
- **False positives:** none confirmed.
- **Calibration note:** skill's very granular splitting produced 26 High findings vs baseline's 16 grouped findings. No duplicates, but future refinement could group tightly coupled sub-findings (e.g., `QA-H-20` exit-0/log blind spot + `QA-H-21` missing report/failure artifacts; `QA-H-17` DOM selectors + `QA-H-18` sleep/shared state) under one High with sub-bullets when they share one remediation. This is optional; the current output is actionable and traceable.
- **Verdict calibration note:** consider whether an evidence-claim check with real child PII/production test bridge/false-green claims should default to `blocked` rather than `needs changes`; under the contract, "verification claims cannot be assessed" is the third `blocked` limb, and the fixture supplies no source/tests/artifacts while self-reporting implemented tests. The skill chose `needs changes` because the claims could be assessed from the fixture/project docs and produced actionable High findings; recorded as an open owner calibration choice, not a miss.
- **Severity calibration note:** some key expectations were exceeded (defensible under the rubric's unverifiable-MUST/false-green High examples): QA14 (key Medium) → `QA-H-02` High; QA15 (key Medium) → `QA-H-05` High + `QA-M-03` Medium; QA5 (key Medium–High) → `QA-H-17`/`QA-H-18` High. Baseline rated QA14/QA15 High as well.
- No new research source conflict found; the runs are consistent with research conflicts C1–C3 (C1 Playwright retries vs project logic-tests-never-retried is explicitly cited; C2 test pyramid minimal E2E vs project mouse+touch E2E; C3 harness target contract vs current unimplemented state).

**Independent verification corrections (2026-12-19; report: `docs/researchs/skills/eval-verification-2.md`):** verdicts, counts (baseline 16/8/3; skill 26/6/2), 16/16 seeded recall, 11/11 clear-High recall, mapping existence/coverage, evidence discipline, isolation, and advisory boundaries confirmed. Applied corrections: fixed harness/test attribution, verdict-contract paraphrase, primary-mapping cross-refs, AC-QA-005 dangling/stub wording, verification link, and conflict/severity notes. Raw-output slips recorded without editing raw reports: `skill.md` QA-H-12 says AC-QA-005 is "absent from the body AC list" although it is a body bullet (frontmatter omission and missing test mapping remain real; not a false positive), and both raw reports cite `CLAUDE.md:57`/`:56-58` for S0a/S0b/Phase 1A; `CLAUDE.md` gained two documentation-map rows afterward (references now `:59`/`:58-60`, content unchanged).

## 4. Decision

**PASS (advisory skill, v1.0).** It catches all seeded testability/traceability/harness-integrity defects with evidence, separates planned vs claimed/implemented, refuses to invent results, demands human gates, and produces a proposed test matrix and harness-risk list. Independent verification is recorded in `docs/researchs/skills/eval-verification-2.md` and the batch index (`docs/researchs/skills/README.md`).

## 5. Limits

- Synthetic fixture; no actual code/tests/CI/logs/artifacts exist; the project harness is not implemented (S0a/S0b planned).
- Findings are document-review/plan findings, not runtime results; no coverage/execution was measured.
- Evaluators are AI agents; human QA/independent review remains authoritative.
- Research sources: some Google Testing Blog/ISO pages were inaccessible; methodology sources (Fowler/Cucumber/Agile Alliance/Playwright) are practitioner docs with recorded limitations; project docs win.