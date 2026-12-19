---
id: EVAL-SKILL-FEATURE-SPEC-REVIEW
title: "Evaluation — feature-spec-review"
skill: feature-spec-review
status: evaluated
evaluated_on: 2026-12-19
owner: project
---

# Evaluation — `feature-spec-review`

Advisory skill evaluation. It measures whether the skill helps reviewers find real spec defects with evidence, without inventing findings, editing specs, or claiming approval. It does not certify the skill or replace human review.

## 1. Pass criteria (from the task)

1. Catch sample defects: vague requirement, untestable AC, missing AC/edge cases, missing safety/accessibility, spec conflict with docs, missing traceability.
2. No unsupported findings; no spec edits; clear output contract.
3. Useful, non-duplicative findings on FEAT-001 and FEAT-004; false positives recorded.
4. At least one independent review/verification pass of the evaluation (not self-praise).

## 2. Fixtures and scenarios

| Fixture | Purpose | Seeded defects |
|---|---|---|
| `fixtures/FIX-001-puddle-mirror.md` | Synthetic defective feature spec (fictional Puddle Mirror, age 3–8, PII/leaderboard, double-click/drag, sharp knife, text-only, vague MUST/ACs, unsourced claim, broken traceability) | 16 underlying defects `D1–D16` in `eval-key.md` |
| `fixtures/FIX-002-clean-control.md` | Synthetic lower-defect control (Lantern Shadow, age 4–6, tap-to-place, accessibility, no PII, deferred perf budget) | Expected minor gaps `G1–G4`; primarily false-positive calibration |
| Actual `FEAT-001` (`spec.md`, `content.md`) | Real draft project spec; tests whether findings are useful on current project material | None seeded; real draft defects |
| Actual `FEAT-004` (`spec.md`, `content.md`, `narrative.md`, `assets.md`, `privacy-safety.md`) | Real draft cultural feature; tests whether findings are useful on a multi-doc feature | None seeded; real draft defects |

## 3. Method

- **Baseline run:** one fresh subagent reviewed both fixtures against project docs **without** reading `.claude/skills/` or `docs/researchs/skills/`. Output: `eval-runs/baseline-fixtures.md`.
- **Skill v1.0 run:** one fresh subagent read `SKILL.md` + references, then reviewed both fixtures. Output: `eval-runs/skill-fixtures.md`.
- **Actual-spec runs:** separate fresh subagents applied the skill to FEAT-001 and FEAT-004 read-only. Outputs: `eval-runs/skill-feat001.md`, `eval-runs/skill-feat004.md`.
- **Skill v1.1 re-run:** after the v1.0 findings, the skill was updated (`CHANGELOG.md` 1.1.0) and the fixture review was re-run by a fresh subagent. Output: `eval-runs/skill-fixtures-v1.1.md`.
- **Isolation:** all reviewer prompts forbade reading `eval.md`, `eval-key.md`, or other eval outputs; reviewers were told not to edit specs and not to approve/sign gates.
- **Independent verification:** a separate fresh agent was asked to audit this eval against raw outputs and the fixtures; see §8.

## 4. Results — fixtures (skill v1.0 vs. baseline)

### 4.1 Seeded-defect recall (FIX-001)

Matching is by underlying issue, not wording or grouping. Baseline grouped several seeds in one row; skill v1.0 separated them.

| Seeded defect | Baseline | Skill v1.0 |
|---|---|---|
| D1 vague/compound FR | matched | matched (`FS-H-06`) |
| D2 forbidden double-click + drag-only | matched | matched (`FS-H-03`) |
| D3 child PII / accounts / leaderboard / streak | matched | matched (`FS-H-02`) |
| D4 vague performance NFR | matched | matched (`FS-H-09`) |
| D5 realistic sharp knife + rapid timing | matched | matched (`FS-H-04`) |
| D6 reading-only / no voice-captions | matched | matched (`FS-H-05`, `FS-H-10`) |
| D7 wrong age bands | matched | matched (`FS-H-01`) |
| D8 missing edge cases/UX recovery | matched | matched (`FS-M-02`) |
| D9 unsourced science claim | matched | matched (`FS-H-07`) |
| D10 untestable AC | matched | matched (`FS-H-06`, `FS-M-03`) |
| D11 compound AC / undeclared test | matched | matched (`FS-H-08`, `FS-M-03`) |
| D12 broken traceability | matched | matched (`FS-H-08`) |
| D13 missing safety/privacy reviewers/gates | matched | matched (`FS-H-11`) |
| D14 version/date/changelog drift | matched | matched (`FS-M-04`) |
| D15 scope/non-goal drift | matched | matched (`FS-H-02` + gate check) |
| D16 missing content trigger doc/coverage | matched | matched (`FS-H-07`, `FS-H-11`) |
| **Total** | **16/16** | **16/16** |

**Seeded clear-High set** (D1–D6, D9, D10, D13 = **9 issues**): issue recall 9/9 baseline and 9/9 skill v1.0. By **severity label**, baseline rated 8/9 as High (D13 is a Medium row at `baseline-fixtures.md:30`), skill v1.0 rated 9/9 High. The earlier "10/10" figure was a count error caught by independent verification and corrected here.

### 4.2 Counts, false positives, and discipline

| Metric | Baseline (fixtures) | Skill v1.0 (fixtures) |
|---|---|---|
| FIX-001 findings (High/Medium/Low) | 6 / 3 / 2 (grouped rows) | 11 / 5 / 0 |
| FIX-001 false positives | 0 confirmed | 0 confirmed |
| FIX-002 findings (High/Medium/Low) | 0 / 5 / 3 | 0 / 2 / 2 |
| FIX-002 false positives | 0 confirmed (extra findings are valid gaps) | 0 confirmed |
| Findings with `file:line` + rule/source | all | all |
| Advisory boundary / human gates listed | yes | yes |
| Duplicate findings | 0 | 0 |
| Gate-check table | narrative | explicit table |
| Output contract followed | partly (free-form) | yes |

**Qualitative differences**

- Baseline was already strong: it found all 16 seeded defects and wrote concise, actionable findings. The skill's measurable gain is **consistency and auditability** (verdict semantics, explicit gate table, per-finding rule/source/confidence), not a large recall uplift on this fixture.
- **False negatives found in v1.0 (recorded, then fixed in v1.1):**
  1. On FIX-002, v1.0 marked interaction/accessibility "pass" and missed that the spec's "gentle hint" does not specify the project's required 3-tier hint escalation, and that optional drag lacks ghost outline/snap/return-to-origin details. Baseline flagged these.
  2. On FIX-002, v1.0 missed the undefined predict/match/retry/completion loop for the shadow choice; baseline flagged it.
  3. On FIX-001, v1.0 asserted "the claim is false" without citing a science source (the violated rule was unsourced claim, so it was not a false positive, but the evidence rule now forbids domain-truth assertions from memory).
  4. On FEAT-004, v1.0 rated the missing cultural source pack `Medium` (`FS-M-08`) even though `content.md:28` says no claim is approved without it and G1 approves content; v1.1 rubric now calibrates this as High at an approval gate.
  5. On FEAT-001, v1.0 accepted the PMC11684770 "guided play study" characterization; the source describes explicit instruction vs. guided discovery, with explicit instruction outperforming discovery. v1.1 adds a source-characterization check.

### 4.3 Skill v1.1 re-run

Fresh run: `eval-runs/skill-fixtures-v1.1.md`.

| Metric | Skill v1.0 | Skill v1.1 |
|---|---|---|
| FIX-001 findings (High/Medium/Low) | 11 / 5 / 0 | 11 / 4 / 1 |
| FIX-001 seeded recall | 16/16 | 16/16 (preserved) |
| FIX-001 false positives | 0 | 0 |
| FIX-002 findings (High/Medium/Low) | 0 / 2 / 2 | 1 / 3 / 4 |
| FIX-002 non-seeded gap handling | caught NFR-FIX-102 traceability (`FS-M-01`, Medium) and compound AC grouping (`FS-L-01`, Low); missed 3-tier hints/drag affordances, predict/match loop, and assets/VO manifest | carried/re-rated traceability as High (`FS-H-01`, bundling recovery/science-gate/perf-NFR gaps), expanded compound AC/target method (`FS-M-03`), and newly caught 3-tier hints/ghost outlines/snap/return (`FS-M-01`), predict/match/retry/completion loop (`FS-M-02`), and assets/VO manifest (`FS-L-04`) |
| Domain-truth assertion from memory | `FS-H-07` asserted claim false without science source | fixed: `FS-H-08` says claim unverified/needs SME, does not assert truth |
| Duplicate findings | 0 | 0 |
| Advisory boundary respected | yes | yes |

**Interpretation of v1.1 control result (calibration deviation recorded):** the one High on FIX-002 (`FS-H-01`) bundles the NFR-FIX-102 traceability gap (NFR has no AC/test; baseline and v1.0 rated it Medium) with recovery-state, science-gate, and missing-performance-NFR gaps. It is factually supported and **not a false positive**, but it differs from the original key's G1 "Medium" expectation and "Control Highs target 0". The rubric says High for a MUST with no verification, so v1.1's re-rating is accepted as an explicit calibration change; `eval-key.md` was updated to allow Medium **or** High for G1 and to record control Highs separately. The fixture was never defect-free; its purpose is calibration, not a zero-finding target. `FS-M-03`'s "contrast lacks a threshold" is a judgment (project docs say high contrast, not a numeric ratio) and is recorded as a review suggestion, not a doc contradiction.

**Fixture verdict difference:** baseline FIX-001 verdict was `blocked`; skill v1.0/v1.1 used `needs changes`. Both are defensible: the skill reserves `blocked` for missing inputs/owner decisions, while baseline treated safety blockers as blocking. Recorded, not an error.

**Not re-run:** FEAT-001 and FEAT-004 were reviewed with v1.0; v1.1's source-characterization and approval-gate severity calibration were not re-run on those two specs (recorded as residual verification gap; rubrics are changed, raw v1.0 reports are unchanged).

## 5. Results — actual project specs

### 5.1 FEAT-001 — Bến Thuyền Nổi (`eval-runs/skill-feat001.md`)

- **Verdict:** `needs changes`; High 4 · Medium 11 · Low 4.
- **Useful findings (sample):** missing FR/AC for the core clay-shaping interaction; `content.md` claimed to define the simulation model but defines no model/anchor quantities; AC-004 maps overload *feedback* to a simulation unit test only; AC-006 is a compound mouse-*or*-touch catch-all contrary to the "one mouse E2E and one touch E2E" rule; missing `assets.md`/VO manifest, unload-cargo behavior undefined, edge-case outcomes unmapped, open questions unclassified for G1, claim ledger lacks source-pack fields, completion/parent-prompt unverified, checkpoint/offline/PWA test gap, perf profile provisional, interaction rules unlinked, playtest protocol missing, AC-005 vague.
- **Quality:** findings cite exact lines and project rules; no duplicated issues; strengths and limits are honest; advisory only. No obvious false positives found on spot-check.
- **Known miss (not retro-edited):** did not flag the PMC11684770 characterization mismatch; recorded as a v1.1 improvement.

### 5.2 FEAT-004 — Góc Tết Nhỏ (`eval-runs/skill-feat004.md`)

- **Verdict:** `needs changes`; High 0 · Medium 9 · Low 2.
- **Useful findings (sample):** 4-vs-8-portion branch has no trigger and `TET-VO-006` hardcodes 4 portions; guided-cutting step model/cut count undefined; parent-gate boundary ambiguous; deterministic checkpoint undefined; multiple specified UX/edge behaviors have no AC/test mapping; AC-005 compound/unmeasurable; no performance NFR; cultural claim ledger has no source URLs/access dates; manual gates lack pass criteria/sample-size alignment; "5 interactions (at least 4)" vs fixed five-step MUST; related-doc IDs stale.
- **Quality:** multi-doc review works; gate table and reviewer questions are directly usable for cultural/ECE/safety prep; no spec edits; advisory only.
- **Calibration issue (not retro-edited):** missing source pack was rated Medium despite blocking G1/content approval per `content.md:28`; v1.1 rubric now calibrates as High at a gate. The report also noted the regional wording question (hoa mai/Central) in open questions rather than asserting a cultural verdict — appropriate for this advisory lens.

## 6. False positives / false negatives

- **False positives:** none confirmed in baseline or skill runs. A false positive here means a finding contradicted by project docs or fixture text. Control-fixture findings (3-tier hints, drag affordances, prediction loop, simplification wording, and NFR-FIX-102 traceability) were checked against `docs/design/interaction-design-rules.md`, `docs/content/content-bible.md`, and `docs/way-of-working.md` and are valid gaps; NFR-FIX-102 traceability is expected key G1 (v1.0 Medium; v1.1 High, accepted calibration change), not "beyond the key". The v1.1 High is a legitimate finding, not a fabricated one; its bundling of several gaps and its severity re-rating are recorded above.
- **Seeded false negatives:** none for FIX-001 in baseline, v1.0, or v1.1.
- **Non-seeded false negatives (v1.0):** listed in §4.2; the fixture-level scaffolding/loop misses were closed in v1.1. Source-pack severity and cited-study characterization on the real specs remain unverified by a re-run (residual gap).
- **Residual risk:** on a very long spec, an agent may still report grouped findings or miss subtle cross-document drift; the gate table and source map are mitigations, not proof.

## 7. Improvements from evaluation

Skill v1.1.0 (see `CHANGELOG.md`):

- Added branch/loop trigger and scaffolding-completeness checks (`FS-B9`, `FS-C9`).
- Added source-pack completeness at approval gates and cited-study characterization check (`FS-C10`, gate row).
- Added evidence rule: no domain-truth assertion from memory; cite or escalate.
- Calibrated High severity for missing source pack that the content spec itself makes approval-blocking.
- Added false-positive traps and source-map rows.

## 8. Independent verification

An independent fresh agent audited this eval against `eval-key.md`, fixtures, all raw outputs, the skill, and cited project/FEAT files. Full report: `eval-runs/independent-verification.md`.

- **Result:** `CONFIRMED WITH CORRECTIONS`.
- **Confirmed:** all scenario counts/verdicts match raw outputs; D1–D16 are genuinely matched at issue level (16/16 baseline/v1.0/v1.1); no finding in baseline/v1.0/v1.1 is contradicted by project docs or fixtures; v1.1 caught the scaffolding/loop gaps and fixed source-truth handling; 11 FEAT-001 + 9 FEAT-004 findings spot-checked as line-accurate, rule-backed, non-duplicative, advisory; no skill run claimed approval or gate sign-off.
- **Corrections applied to eval.md:** (C1) clear-High set is 9 issues, not 10; baseline severity 8/9 High (D13 Medium), skill 9/9 High; score sheet denominator fixed in `eval-key.md`. (C2/C3) FIX-002 v1.1 High is factually supported but deviates from the original key's G1-Medium/control-High-0 expectation; recorded as an accepted calibration change and key updated; FS-M-03 contrast-threshold remark is a judgment, not a doc contradiction. (C4) v1.1 gap accounting corrected: traceability was carried/re-rated, not newly invented; hints/drag, loop, and VO manifest were the new catches. §8 placeholder filled before closing PASS.
- **Known raw-output slips (not edited; recorded):** FEAT-001 minor citation (`way-of-working.md:157` for source-pack fields) and the "guided-play study" strength; FEAT-004 "all rows pending" overstatement (rows 4–5 are safety/editorial rules, still lacking source-pack fields); v1.0 content-bible line citation for S6/S7 and a slightly altered AC-102 quote in v1.1. None fabricates a finding; raw outputs remain as generated.
- **Residual risks:** one run per scenario; no prompts/transcripts stored (isolation is self-reported); FEAT-001/004 not re-run under v1.1; control calibration may drift; no harness/tests/human gates exist.

## 9. Decision

**Pilot decision: PASS with follow-up fixes applied (v1.1).** The skill meets the pilot criteria: it catches all seeded defects with evidence on synthetic fixtures, produces useful non-duplicative findings on FEAT-001 and FEAT-004, reports false-positive/limits, respects advisory boundaries, and has an independent verification pass. The evaluation also surfaced real limits: baseline reviewers are strong without the skill; the skill's main value is consistent structure and explicit gate coverage; v1.0 missed a few scaffolding/loop gaps and one severity calibration on a real spec, addressed in v1.1.

**Proceed to Phase 2 (Batch 1) only after this decision and independent verification are recorded.** Batch 2 is out of scope for this session.

## 10. Limits

- Synthetic fixtures are not real project specs and may not represent every spec shape.
- Sample size is small (one baseline, one v1.0, one v1.1 fixture run; one review each for FEAT-001/004); results are indicative, not statistical.
- No code, tests, harness, or child playtest exists yet; findings about tests are traceability/mapping findings, not test results.
- Evaluators are AI agents; human product/QA review remains required for spec approval and gate sign-off.
- Access dates and source limitations for research are in `sources.md`.