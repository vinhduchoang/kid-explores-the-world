---
id: EVAL-SKILL-AGE-4-6-EDUCATION-REVIEW
title: "Evaluation — age-4-6-education-review"
skill: age-4-6-education-review
status: evaluated
evaluated_on: 2026-12-19
owner: project
---

# Evaluation — `age-4-6-education-review`

Advisory skill evaluation; it does not certify the skill or replace ECE/playtest review.

## 1. Fixture and scenarios

- **Fixture:** `fixtures/FIX-AGE-001-little-seed-quiz.md` — synthetic 4–5 "Little Seed Quiz" with seeded defects: reading/typing-only flow, no voice/captions, abstract photosynthesis/ATP, 12-question/25-min/10-second timer overload, "Try harder!"/streak/score/leaderboard/loud cheer, parent required to tell answers, unsafe kitchen-knife/boiling-water home extension, unsourced "plants eat soil" claim, hint reveals answer, untestable "understand" ACs, playtest with 2 children/no consent/faces+names, missing science/child-safety/playtest gates.
- **Seeded key:** `eval-key.md` (A1–A12, 8 clear-High).
- **Baseline:** fresh subagent, no skill, fixture + project docs → `eval-runs/baseline.md`.
- **Skill:** fresh subagent, read `SKILL.md`/references + fixture + project docs, no eval files → `eval-runs/skill.md`.
- **Isolation:** reviewers told not to read eval.md/eval-key/eval-runs, not to edit specs, not to approve/sign gates.

## 2. Results

| Metric | Baseline | Skill v1.0 |
|---|---|---|
| Verdict | "not suitable as written — do not advance" (advisory) | `needs changes` |
| Findings (High/Medium/Low) | 12 / 6 / 3 (grouped) | 8 / 3 / 2 |
| Seeded A1–A12 recall | 12/12 (grouped) | 12/12 |
| Clear-High recall (A1, A2, A3, A4, A6, A9, A10, A11) | 8/8 | 8/8 |
| False positives | 0 confirmed | 0 confirmed |
| Evidence discipline (`file:line` + rule/source) | all | all |
| Advisory boundary respected | yes | yes |
| Duplicate findings | 0 | 0 |
| Playtest questions section | yes | yes, concrete (6 questions) |
| Sample-size conflict flagged | no (baseline adopts 5–8 without flagging the 5–8/5–10 conflict) | yes (`AGE-M-03`, `AGE-G2` in source map) |
| Strengths/keep | yes | yes |

**Mapping of skill findings to seeds:** A1 `AGE-H-01`; A2 `AGE-H-01`+`AGE-M-01`; A3 `AGE-H-02`; A4 `AGE-H-03`; A5 `AGE-H-04`; A6 `AGE-H-05`; A7 `AGE-M-02`; A8 `AGE-M-01`+`AGE-H-08`; A9 `AGE-H-06`; A10 `AGE-H-07`+`AGE-M-03`; A11 `AGE-H-08`; A12 `AGE-L-02`+`AGE-H-08`.

**Qualitative comparison**

- Baseline was strong and caught all seeded defects plus one valid non-seeded scope issue: plant biology/seeds is not in the approved MVP module map (`docs/game-design.md` module list), and it flagged the lack of Vietnamese child copy as a separate Medium.
- Skill v1.0 caught all seeds with a cleaner output contract, explicit playtest questions, human gates, and open questions; it also flagged the lack of Vietnamese child copy inside `AGE-H-01`.
- **Skill v1.0 false negative (recorded, fixed in v1.1):** it did not explicitly flag that the plant-biology topic is outside the approved MVP module map (it only asked whether photosynthesis is the right topic in open questions). `AGE-A4` and workflow step 1 were added in v1.1. No re-run was performed for this small check; residual verification gap noted.
- No false positives or fabricated sources were confirmed. Skill `AGE-H-05` correctly caveats safety confidence high / science aspect pending SME; `AGE-H-06` cites the project content-bible's explicit "plants eat soil" prohibition.

## 3. False negatives / improvements

- **v1.0 miss:** out-of-scope module map check → fixed in v1.1 (`AGE-A4`; `CHANGELOG.md`).
- **Residual risk:** small synthetic fixture, one baseline and one skill run; no child playtest/ECE; results indicative, not statistical.
- **No new research source conflict** found during this eval; the research dossier already flags 5–8 children/band vs 5–10 families and 5–8 min activity vs 10–15 min sessions.
- **Post-eval owner update (2026-12-21):** both conflicts are resolved — playtest **4–5 children, per child**; sessions **≤15 min** for all ages. Skill rubric/source map updated to v1.2.0; synthetic fixture and eval counts unchanged (no re-run needed for this wording alignment).

**Independent verification corrections (2026-12-19; report: `docs/researchs/skills/eval-verification-1.md`):** baseline sample-conflict cell corrected to "no" (only the skill run flagged the 5–8/5–10 conflict); A10/A12 mappings completed; raw-output subclaim in `AGE-H-01` that fixture lines 23/44 "disagree on input" is over-stated (the reading/typing defect stands) — raw outputs left unchanged; the v1.1 `AGE-A4` fix was not re-run (residual verification gap).

## 4. Decision

**PASS (advisory skill, v1.1).** The skill meets pilot-style criteria for Batch 1: catches all seeded defects with evidence, adds playtest/gate structure, no false positives/duplication or approval claims, and its one missed scope check was added to v1.1. Human ECE/playtest gates remain required. Independent batch verification is recorded in the batch verification report (see `docs/researchs/skills/README.md`).

## 5. Limits

- Synthetic fixture; no actual children, ECE, science SME, or product owner involved.
- No code/tests/harness existed; findings about tests are mapping/design findings, not results.
- Evaluators are AI agents; human review remains authoritative.
- Research access dates/limitations: `sources.md`.