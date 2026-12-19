---
id: EVAL-VERIFICATION-QA-TRACEABILITY-REVIEW-2
title: "Independent Verification — qa-traceability-review Evaluation (Batch 1, report 2)"
skill: qa-traceability-review
verified_on: 2026-12-19
verifier: independent verifier (read-only; wrote only this report)
verdict: CONFIRMED WITH CORRECTIONS
---

# Independent Verification — `qa-traceability-review`

**Verdict: CONFIRMED WITH CORRECTIONS**

The evaluation's core claims hold: both verdicts, all finding counts, 16/16 seeded recall, 11/11 clear-High recall, the existence and seed relevance of every mapped finding, zero confirmed false positives/false negatives, evidence discipline, planned-vs-implemented framing, advisory boundaries, and the skill's required output sections. The corrections below are wording/mapping/citation fixes in `eval.md` (and two evidence-wording notes in the raw reports); none changes the PASS decision.

## Artifacts and aliases

| Alias | Path |
|---|---|
| `eval.md` | `docs/researchs/skills/qa-traceability-review/eval.md` |
| `eval-key.md` | `docs/researchs/skills/qa-traceability-review/eval-key.md` |
| `fixture` | `docs/researchs/skills/qa-traceability-review/fixtures/FIX-QA-001-moon-garden.md` |
| `baseline.md` | `docs/researchs/skills/qa-traceability-review/eval-runs/baseline.md` |
| `skill.md` | `docs/researchs/skills/qa-traceability-review/eval-runs/skill.md` |
| `output-contract.md` | `.claude/skills/qa-traceability-review/references/output-contract.md` |
| `SKILL.md` | `.claude/skills/qa-traceability-review/SKILL.md` |
| `batch README` | `docs/researchs/skills/README.md` |
| `HARNESS` | `docs/testing/verification-harness.md` |
| `research.md` | `docs/researchs/skills/qa-traceability-review/research.md` |

Method: read `eval.md`, `eval-key.md`, the fixture, and both raw reports; programmatically counted finding headings/IDs and evidence blocks; mapped every mapped ID to the fixture evidence and to its report body; spot-checked cited project-doc lines and skill-rubric IDs; searched both reports for eval-file leakage, execution claims, and approval claims. Line numbers are current working-tree lines.

## Checks

| # | Check | Evidence (file:line) | Result |
|---|---|---|---|
| 1 | Baseline verdict `blocked` | `baseline.md:7`; `eval.md:26` | CONFIRMED |
| 2 | Skill verdict `needs changes` | `skill.md:3`; `eval.md:26` | CONFIRMED |
| 3 | Baseline counts 16 H / 8 M / 3 L (27) | `baseline.md:44-48`; headings at `baseline.md:54,200,276`; counted 16/8/3 | CONFIRMED |
| 4 | Skill counts 26 H / 6 M / 2 L (34) | `skill.md:7`; headings at `skill.md:11,169,207`; counted 26/6/2 (34 finding blocks with Rule/source, Impact, Fix, Confidence) | CONFIRMED |
| 5 | Baseline seeded recall 16/16 | `eval.md:28`; seed→baseline map below | CONFIRMED |
| 6 | Skill seeded recall 16/16 | `eval.md:28`; seed table below; all 16 domains have covering findings | CONFIRMED |
| 7 | Clear-High recall 11/11 (both) | `eval-key.md:33` (QA1–QA4, QA6–QA7, QA9–QA13); baseline and skill each have High coverage for all 11 | CONFIRMED |
| 8 | Seed→finding mapping: mapped IDs exist and cover seed | `eval.md:40`; all 26 mapped High IDs + M-01..04, M-06, L-01 exist; all cover their seed. Some cross-seed findings are omitted from the map (see Correction C3) | CONFIRMED WITH CORRECTION (completeness only) |
| 9 | False positives: 0 confirmed | Checked all 27 baseline + 34 skill findings against fixture/project docs; no asserted defect is contradicted. One evidence clause in `skill.md:79` (QA-H-12) is inaccurate (C4) but the finding itself is valid | CONFIRMED WITH CAVEAT |
| 10 | False negatives: none | Every element of QA1–QA16 appears in both reports (seed table below); no seed missed | CONFIRMED |
| 11 | Evidence discipline: `file:line`/ID + rule/source | 27/27 baseline findings have Evidence + Rule/source + Confidence; 34/34 skill findings have `FIX-QA-001-moon-garden.md:<line>` + Rule/source + Impact + Fix + Confidence; cited rubric IDs (QA-A1…QA-H2) exist in `references/rubric.md`; spot-checked `HARNESS`, `way-of-working`, `interaction-design-rules`, `compliance-baseline`, `specs/index.md` lines match. Only `CLAUDE.md:57` is now stale (`CLAUDE.md:59`; see C7) | CONFIRMED WITH NOTE |
| 12 | Planned vs implemented distinguished | `baseline.md:35-40,413`; `skill.md:5,238,307`; `eval.md:32,64` | CONFIRMED |
| 13 | Isolation from eval files | `baseline.md:33` (explicitly not read skills/eval files); `skill.md:6,308` (eval files excluded; allowed dossier read); no eval-key/seed-ID content in outputs (eval files appear only in exclusion statements); `batch README:113` notes runtime isolation is self-reported | CONFIRMED (output-level; runtime self-reported) |
| 14 | Advisory boundary: no approval/sign-off | `baseline.md:6,410`; `skill.md:290,309`; no gate/spec approved by the reviewer | CONFIRMED |
| 15 | No fabricated test results/coverage; no claim tests were run | `baseline.md:33,38,412`; `skill.md:5,9,306-307`; no coverage/test-result values invented; fixture claims treated as unverified | CONFIRMED |
| 16 | Human gates listed | `baseline.md:369-385`; `skill.md:282-290` | CONFIRMED |
| 17 | Traceability gaps section | `baseline.md:307-334`; `skill.md:221-238` | CONFIRMED |
| 18 | Proposed test matrix | `baseline.md:336-352`; `skill.md:240-260` (Given/When/Then note at `:242`; IDs/layers/artifacts/gates present); `eval.md:34` | CONFIRMED |
| 19 | Harness / false-green risks section | `baseline.md:354-367`; `skill.md:262-272`; `eval.md:35` | CONFIRMED |
| 20 | Duplicate findings 0 | No repeated same-root-cause finding; small shared evidence overlap (AC-QA-005 in `skill.md:25,79`; gates in `:49,163`) with distinct fixes | CONFIRMED WITH NOTE |
| 21 | Verdict-semantics and calibration wording | `output-contract.md:55-59`; `eval.md:46,55`; `skill.md:5` | CORRECTION NEEDED (C2) |
| 22 | Fixture description accuracy | `eval.md:16`; `fixture:45`; `eval-key.md:10`; `skill.md:79` | CORRECTION NEEDED (C4/C5) |
| 23 | "Fixture itself says harness not implemented / tests claimed" | `fixture:51-53` self-describes tests/harness; `HARNESS:12`, `CLAUDE.md:59` say project harness not implemented; `skill.md:5` is reviewer's claim | CORRECTION NEEDED (C1) |
| 24 | Research conflicts C1–C3 | `research.md:88-90`; C1 cited at `skill.md:122`; C2/C3 reflected in `skill.md:43-47,272` and `baseline.md:364` but not named | CONFIRMED WITH NOTE (C8) |
| 25 | Verification report link | `eval.md:60`; `batch README:98` still says Batch 1 verification pending; this report is `docs/researchs/skills/eval-verification-2.md` | CORRECTION NEEDED (C6) |

### Baseline seeded recall (16/16)

QA1 → `BASE-QA-H-15`/`H-07` (plus AC-QA-002 in `H-09`/`H-06`); QA2 → `H-03`/`H-06`/`H-07`/`H-04`/`M-05`; QA3 → `H-04`; QA4 → `H-06`/`H-08`/`H-09`/`H-07`; QA5 → `H-09`; QA6 → `H-09` (retry-masking); QA7 → `H-10`; QA8 → `H-10`; QA9 → `H-11`/`H-04`; QA10 → `H-12`/`H-05`/`H-11`; QA11 → `H-01`/`H-16`/`M-08`; QA12 → `H-13`/`H-01`; QA13 → `H-13`/`H-08`; QA14 → `H-07`; QA15 → `H-02`/`M-01`; QA16 → `M-04`. All 16 covered.

### Seed → skill finding mapping (eval.md:40)

All mapped IDs exist and cover at least part of the seed; "Note" marks cross-seed findings the map omits.

| Seed | Mapped in `eval.md:40` | Finding evidence (skill.md) | Exists / covers | Note |
|---|---|---|---|---|
| QA1 | QA-H-01 + QA-H-02 | `:13` AC-QA-001/UT; `:19` FR-QA-005/AC-QA-003 | yes / yes | AC-QA-002→desktop first-frame E2E is QA-H-06 (`:43`); add cross-ref |
| QA2 | QA-H-03 + H-04 + H-12 + H-15 | `:25,:31,:79,:97` | yes / yes | FR-QA-005/006 gaps in H-02/H-07; index not updated in H-11 (`:73`) |
| QA3 | QA-H-13 + H-14 | `:85,:91` | yes / yes | — |
| QA4 | QA-H-04 + H-06 + H-07 + M-03 + M-04 | `:31,:43,:49,:183,:189` | yes / yes | perf manual-only also H-02 |
| QA5 | QA-H-17 + H-18 | `:109,:115` | yes / yes | — |
| QA6 | QA-H-19 | `:121` | yes / yes | — |
| QA7 | QA-H-20 + H-21 (+M-06) | `:127,:133,:201` | yes / yes | — |
| QA8 | QA-M-01 | `:171` | yes / yes | — |
| QA9 | QA-H-22 + M-02 | `:139,:177` | yes / yes | — |
| QA10 | QA-H-16 + H-23 + H-24 | `:103,:145,:151` | yes / yes | — |
| QA11 | QA-H-08 + H-09 + H-10 + H-11 | `:55,:61,:67,:73` | yes / yes | — |
| QA12 | QA-H-25 | `:157` | yes / yes | chat sign-off + no independent reviewer are QA-H-26 (`:163`); add cross-ref |
| QA13 | QA-H-26 (+H-07) | `:163,:49` | yes / yes | — |
| QA14 | QA-H-02 | `:19` | yes / yes | — |
| QA15 | QA-H-05 (+M-03) | `:37,:183` | yes / yes | — |
| QA16 | QA-L-01 | `:209` | yes / yes | missing verification matrix is QA-M-05 (`:195`); add cross-ref |

Unmapped extra findings: `QA-M-05` and `QA-L-02` (acknowledged at `eval.md:48`). Fine.

## Corrections

1. **C1 — Misattribution in `eval.md:46`.** "The fixture itself says the harness is not implemented and tests are claimed, not observed" is not a fixture statement: the fixture self-describes implemented tests and a `verify` harness (`fixture:51-53`). The harness-not-implemented fact comes from `HARNESS:12` and `CLAUDE.md:59` (cited as `:57` at run time), and "tests are claimed, not observed" is the reviewer's conclusion because no source/tests/CI/logs/artifacts were supplied (`skill.md:5,306-307`). Suggested wording: "Both are defensible; the project's harness is documented as not implemented and the fixture's test/harness statements are self-reported claims, which the skill explicitly flags."

2. **C2 — Verdict-semantics paraphrase in `eval.md:46,55`.** `output-contract.md:55-59` defines `blocked` as "required inputs missing, normative conflict needs owner decision, or verification claims cannot be assessed"; `eval.md:46` paraphrases it as "required inputs/owner decision/safe review impossible" and `eval.md:55` says semantics "reserve `blocked` for missing inputs/owner decisions." Both omit the third limb and "safe review impossible" is not contract language. Also, `skill.md:5` says source/tests/CI/logs/artifacts are absent and claims are "not executed or verified", so the third limb is at least arguable. Suggested wording: quote the rule accurately, state why `needs changes` was chosen (the fixture + project docs were sufficient to assess the claims as unsupported and 26 High findings exist), and keep the calibration note as an open owner decision.

3. **C3 — Mapping completeness in `eval.md:40`.** Every listed ID exists and covers its seed, but the map is not exhaustive; label it "primary mapping" or add the cross-refs in the seed table: QA1 + QA-H-06; QA12 + QA-H-26; QA16 + QA-M-05; QA2 + QA-H-02/H-07/H-11; QA4 + QA-H-02. (Coverage/recall is unaffected.)

4. **C4 — AC-QA-005 wording and QA-H-12 evidence slip.** `fixture:45` is a bullet under `## Acceptance criteria` (line 40) defining AC-QA-005 while saying "Referenced in 'Verification' but not defined above"; frontmatter acceptance (`fixture:10`) omits it. `eval.md:16`/`eval-key.md:10` call it "undefined", and `skill.md:79` (QA-H-12) says it is "absent from the body AC list", which line 45 contradicts. Suggested wording: "AC-QA-005 is a dangling/stub AC (body-only; absent from frontmatter; fixture says 'not defined above')" and note the fixture's internal contradiction. This is an evidence-wording slip, not a false-positive finding: the frontmatter omission and lack of test mapping are real.

5. **C5 — Minor fixture-summary omission in `eval.md:16`.** The "untestable/vague ACs" phrase lists AC-QA-001 and AC-QA-003 but omits "works smoothly on mouse and touch" → desktop-only first-frame `E2E-001` (QA1 in `eval-key.md:9`); it appears later under coverage gaps. Add it for consistency with the key.

6. **C6 — Verification link in `eval.md:60`.** It points to `docs/researchs/skills/README.md`, which still says Batch 1 verification is pending (`batch README:98`). Update the README to link `docs/researchs/skills/eval-verification-2.md` (this report) or adjust the sentence.

7. **C7 — Stale `CLAUDE.md` line references.** Both raw reports cite `CLAUDE.md:57` (now `:59`) for S0a/S0b not implemented, and `baseline.md:37` cites `CLAUDE:56-58` (now `58-60`) for Phase 1A/pilot-draft status. The working-tree `CLAUDE.md` gained two documentation-map rows after the runs, shifting lines; content still supports the claims. No re-run needed, but refs should be refreshed if reports are edited.

8. **C8 — "Confirmed C1–C3" in `eval.md:56`.** `research.md:88-90` defines C1–C3; the skill report explicitly cites C1 (`skill.md:122`) and is consistent with C2 (mouse+touch E2E enforced at `skill.md:43-47`) and C3 (harness target vs unbuilt at `:272`), but C2/C3 are not named in the runs. "Consistent with research conflicts C1–C3 (C1 explicitly cited)" is more precise.

9. **C9 — Duplicate-finding observation.** "Duplicate findings 0" is acceptable: no repeated root cause. Note that QA-H-03 and QA-H-12 both reference AC-QA-005 and QA-H-07 and QA-H-26 both touch human gates; they have distinct fixes (FR-QA-003 AC/test vs frontmatter reconciliation; accessibility coverage vs gate substitution), so no merge is required.

## Calibration notes (no correction required)

- **Severity vs `eval-key.md` expected:** QA14 (expected Medium) is carried by Skill `QA-H-02` High; QA15 (expected Medium) by `QA-H-05` High plus `QA-M-03` Medium; QA5 (Medium–High) by two High findings (`QA-H-17`/`H-18`). Baseline similarly grades QA14/QA15 High (`BASE-QA-H-07`/`H-02`). These are defensible under the skill rubric's "unverifiable MUST/false-green" High examples, but `eval.md` does not mention the deviation from key severities; worth a one-line note if severity calibration is reported.
- **Runtime isolation:** Outputs are clean of eval-file/seed leakage, but runtime isolation is self-reported by subagents (`batch README:113`); this verification audits outputs, not transcripts.
- **Report size/naming:** `skill.md` is 309 logical lines (last line lacks trailing newline), `baseline.md` 418, `eval.md` 66; optional style note only, not a claim defect.

## Verification limits

- Static audit of documents only; no tests/commands were run, no fixture/project files or eval files were edited except this report.
- Spot-checked project-doc citations; not every line number in every finding was re-read, though all cited `HARNESS`/`way-of-working`/interaction/compliance lines checked matched and all rubric IDs exist.
- Finding-by-finding truth is judged against the synthetic fixture and project docs; domain sign-off (science/ECE/child safety/legal/playtest) remains human.

**Conclusion:** Evaluation claims are substantively accurate and support `PASS (advisory skill, v1.0)`. Apply C1–C9 to `eval.md` (and refresh `CLAUDE.md` line refs if touching the raw reports) before publishing the batch verification summary.