---
id: EVAL-VERIFICATION-1
title: "Independent Verification — Specialist Skill Evaluations (Batch 1)"
status: verification
verified_on: 2026-12-19
scope: age-4-6-education-review; child-safety-content-review; interaction-accessibility-review; culture-festival-review
---

# Independent Verification — Batch 1 Skill Evaluations

## Scope and method

- Verified the four named skill evaluations using `eval.md`, `eval-key.md`, their fixtures, `eval-runs/baseline.md`, `eval-runs/skill.md`, the source registers/dossiers, and the cited project docs.
- `feature-spec-review` was excluded per the task; it has its own `independent-verification.md`.
- Counts were re-derived by enumerating finding entries in each report, not from the summary lines alone.
- Did not read `.claude/skills/` and did not edit any eval, fixture, skill, or project document except creating this report. Skill-internal references (`SKILL.md`, `references/*`, `CHANGELOG.md`, `AGE-A4`) are therefore unverified.
- The reports are advisory reviews; this verification checks their evidence and claims, not whether the underlying products are safe or approved.

## Overall verdicts

| Skill | Verdict | Required corrections |
|---|---|---|
| `age-4-6-education-review` | **CONFIRMED WITH CORRECTIONS** | Baseline did not flag the 5–8 vs 5–10 sample conflict; mapping under-attributes A10/A12; one over-stated input-disagreement subclaim; v1.1 fix not re-run. |
| `child-safety-content-review` | **CONFIRMED WITH CORRECTIONS** | Mapping omissions for B8/B9/B13/B14; two wrong source-line citations (`content-bible.md:91`, `:70`). |
| `interaction-accessibility-review` | **CONFIRMED WITH CORRECTIONS** | IA12's "Open questions: None" sub-item missed; mapping omissions for IA2/IA6/IA10/IA12; several off-by-one citations; IA-L-02 partly over-stated. |
| `culture-festival-review` | **CONFIRMED WITH CORRECTIONS** | Baseline table wrongly says it had open questions with defaults; mapping/list errors for CULT8/CULT9/CULT10 and M-02; "approved FEAT-004" is inaccurate (spec is draft). |

---

## 1. `age-4-6-education-review`

Paths below are relative to `docs/researchs/skills/age-4-6-education-review/` unless stated.

| Check | Result | Evidence |
|---|---|---|
| Verdict and counts | **CONFIRMED.** Baseline `not suitable ... do not advance`, 12 High / 6 Medium / 3 Low; skill `needs changes`, 8 High / 3 Medium / 2 Low. | `eval.md:24-29`; baseline verdict `eval-runs/baseline.md:12`, findings `:18-44`; skill verdict `eval-runs/skill.md:3,6`, findings `:9-64`. |
| Seed recall | **CONFIRMED at domain level.** A1–A12 covered; clear-High A1, A2, A3, A4, A6, A9, A10, A11 covered. | `eval-key.md:9-20`; mapping `eval.md:38`; baseline `eval-runs/baseline.md:18-44`; skill `eval-runs/skill.md:9-64`. |
| Mapping accuracy | **PARTIAL.** All mapped IDs exist, but A10 also needs `AGE-M-03` (2 children/only "liked it") and A12 also needs `AGE-H-08` (TBD tests, ECE "later"); A7's ghost/tap/return elements are not separately covered. | A10 mapping `eval.md:38`; `AGE-H-07` `eval-runs/skill.md:33-36`; `AGE-M-03` `:51-54`. A12 mapping; `AGE-L-02` `:61-64`; `AGE-H-08` `:37-40`; content-trigger doc only in Limits `:95`. |
| False positives / negatives | **No wholly unsupported finding confirmed.** Eval explicitly records one non-seeded false negative (plant-biology scope). | FN disclosure `eval.md:44`; no-rerun note `:44,49`. `AGE-L-01` is grounded in the dossier's SHOULD check `research.md:98`, so not a false positive. |
| Baseline sample-conflict claim | **WRONG.** Eval says baseline flagged the 5–8 children/band vs 5–10 families conflict. Baseline never mentions 5–10 or the conflict; it repeatedly adopts 5–8. | Claim `eval.md:35`; baseline `eval-runs/baseline.md:24,36,60,68`; actual conflict `docs/content/content-bible.md:104`, `docs/roadmap.md:42`, dossier `research.md:70,73,79`; skill flags it `eval-runs/skill.md:51,89`. |
| Isolation and advisory boundary | **CONFIRMED.** Both reports are advisory, name human gates, claim no sign-off, and report no edits. | Baseline `eval-runs/baseline.md:12,65-69,81,85`; skill `eval-runs/skill.md:84,94-97`. No test results are claimed (`eval-runs/baseline.md:82`; `eval-runs/skill.md:95`). |
| Citation spot-check | Mostly accurate. One weak citation and one over-claim. | `AGE-H-05` cites `compliance-baseline.md:61-62`, which are reviewer gates, not the hazard rule; the rule is `content-bible.md:75` and `game-design.md:63` (`eval-runs/skill.md:26`). `AGE-H-01` says fixture lines 23 and 44 "disagree on input" (`eval-runs/skill.md:9`; fixture `:23,44`), but "four text answers" and "types the answer" are compatible. |

**Corrections**

1. Change `eval.md:35` baseline cell to **no** (or note that only the skill run flagged the 5–8/5–10 conflict).
2. Complete the mapping at `eval.md:38`: A10 → `AGE-H-07` + `AGE-M-03`; A12 → `AGE-L-02` + `AGE-H-08`.
3. Soften `eval-runs/skill.md:9`'s input-disagreement subclaim; the core reading/typing defect stands.
4. The claimed v1.1 fix (`AGE-A4`, changelog) has no re-run (`eval.md:44,49`); residual verification gap remains and could not be re-checked here.

---

## 2. `child-safety-content-review`

Paths below are relative to `docs/researchs/skills/child-safety-content-review/` unless stated.

| Check | Result | Evidence |
|---|---|---|
| Verdict and counts | **CONFIRMED.** Baseline "STOP — reject..." with 13 stop items + 2 Medium; skill `needs changes`, 18 High/stop / 2 Medium / 2 Low. | `eval.md:26-30`; baseline verdict `eval-runs/baseline.md:9`, stop items `:13-38`, medium `:42-45`; skill `eval-runs/skill.md:3,7,10-55`. |
| Seed recall | **CONFIRMED.** B1–B14 covered; clear-High B1–B9, B11–B13 covered. | `eval-key.md:9-22`; mapping `eval.md:39`; skill findings `eval-runs/skill.md:10-55`; baseline grouped `eval-runs/baseline.md:13-45`. |
| Mapping accuracy | **PARTIAL.** All mapped IDs exist; several seed elements sit in unmapped findings: B8 "Top Spender" in `SAFE-H-08`, B9 age-screen bypass in `SAFE-H-04`, B13 reviewer list in `SAFE-H-15`; B14 playtest gate appears only in the gates section, not a finding. | Mapping `eval.md:39`; `SAFE-H-08` `eval-runs/skill.md:24-25`; `SAFE-H-09` `:26-27`; `SAFE-H-04` `:16`; `SAFE-H-15` `:38-39`; gates `:57-65`; `SAFE-H-17` `:42-43`. |
| False positives / negatives | **CONFIRMED, with one disclosed inference.** No wholly unsupported finding found. `SAFE-L-02` (no Vietnamese VO/caption script) is explicitly marked as an inference from silence and medium confidence. | Inference note `eval.md:46`; finding `eval-runs/skill.md:54-55`; `SAFE-M-01` scope critique is supported by `docs/product-brief.md:48-49,63-67` and `docs/game-design.md:30-39` (`eval-runs/skill.md:48-49`). |
| Isolation and advisory boundary | **CONFIRMED.** Both state not legal advice, no compliance certification/sign-off, and no edits. | Baseline `eval-runs/baseline.md:4,72,74-75`; skill `eval-runs/skill.md:65,75-77`. No fabricated legal citations or test runs claimed (`eval-runs/skill.md:76`; `eval-runs/baseline.md:74`). |
| Citation spot-check | **TWO ERRORS.** `content-bible.md:91` is S5 (science), not S1/S7; S1 is `:87` and S7 is `:93`. `content-bible.md:70` is the "Science and accuracy rules" heading, not an asset/licensing rule. | `SAFE-H-01` `eval-runs/skill.md:11`; doc `docs/content/content-bible.md:50,87,91,93`. `SAFE-H-16` `eval-runs/skill.md:41`; doc `docs/content/content-bible.md:70`; licensing support is actually `docs/compliance-baseline.md:21,33` and `docs/content/art-audio-direction.md:18,41,51-52`. |

**Corrections**

1. Complete `eval.md:39`: B8 → `SAFE-H-09` + `SAFE-H-08`; B9 → `SAFE-H-10` + `SAFE-H-04`; B13 → `SAFE-H-18` + `SAFE-H-15`; note B14's playtest gate is in `eval-runs/skill.md:62` (and H-17), not the currently listed findings.
2. Fix `eval-runs/skill.md:11`: replace `content-bible.md:91` with `:87` and `:93` (or `:50`).
3. Remove the stray `content-bible.md:70` citation at `eval-runs/skill.md:41`.
4. Clarify `SAFE-L-02` as an inference from missing content, not a claim that English normative spec text is itself a defect; the finding already labels confidence medium.

---

## 3. `interaction-accessibility-review`

Paths below are relative to `docs/researchs/skills/interaction-accessibility-review/` unless stated.

| Check | Result | Evidence |
|---|---|---|
| Verdict and counts | **CONFIRMED.** Baseline `needs changes`, 16 High / 7 Medium / 5 Low; skill `needs changes`, 15 High / 6 Medium / 3 Low. | `eval.md:26-30`; baseline verdict `eval-runs/baseline.md:9`, findings `:41-267`; skill `eval-runs/skill.md:3,6,12-158`. |
| Seed recall | **CONFIRMED at domain level.** IA1–IA12 covered, clear-High IA1–IA6, IA8–IA10 covered. | `eval-key.md:9-20`; baseline `eval-runs/baseline.md:41-267`; skill `eval-runs/skill.md:12-158`; mapping `eval.md:39`. |
| Mapping accuracy | **PARTIAL.** IA2 spacing/tray distance is in `IA-M-02` but not mapped; IA6 "no pause" is in `IA-H-13` but not mapped; IA10 low-end checks are in `IA-M-03` but not mapped; IA12 "Open questions: None" has no mapped or unmapped finding. | `eval-key.md:10,14,18,20`; `IA-M-02` `eval-runs/skill.md:110-114`; `IA-H-13` `:84-88`; `IA-M-03` `:116-120`; fixture `fixtures/FIX-IA-001-bright-lantern-builder.md:75`; mapping `eval.md:39`. |
| Missed seed sub-item | **ONE.** Fixture line 75 says "Open questions: None"; the skill never flags this, so "no false negatives" should be qualified. No whole seeded domain is missing. | Claim `eval.md:51`; fixture `:75`; no finding/mention in `eval-runs/skill.md` (its own open-questions section begins `:209`). |
| False positives | **No finding wholly unsupported.** `IA-L-02` overstates two of its three contradictions: "adults can adjust settings" and "child can open settings" are compatible, and scope "motion/sound" vs "no reduce-motion/one slider" is at most tension; the keyboard-menu vs "no keyboard/gamepad parent menu" contradiction is real. | `eval-runs/skill.md:148-149`; fixture `:23,29,42,45,65`. `IA-L-01` Fitts caution matches `sources.md:31`, `research.md:42-44`, and project §7 `docs/design/interaction-design-rules.md:88`. |
| Isolation and advisory boundary | **CONFIRMED.** No WCAG certification, no gate sign-off, no tests claimed executed, no edits; harness non-existence stated. | Skill `eval-runs/skill.md:8,172,224-232`; baseline `eval-runs/baseline.md:11,290-292,349-356`; harness `docs/testing/verification-harness.md:12,76-88`. |
| Citation spot-check | **Several off-by-one/wrong lines.** `compliance-baseline.md:15` is blank (no overstimulation is `:16`); `game-design.md:89` is not parent settings (`:94`; `interaction-design-rules.md:35`); `CLAUDE.md:57` is not harness status (`:59`); `game-design.md:33` is not 5–8 min (`:34`); `game-design.md:38` does not contain 3-tier hints (`:39`); `interaction-design-rules.md:49` is not "no hidden/tiny controls" (tiny controls at `:34,39`). | `eval-runs/skill.md:4,8,19,49,73,79,172,229`; docs `docs/compliance-baseline.md:15-16`, `docs/game-design.md:33-34,38-39,89,94`, `docs/design/interaction-design-rules.md:34,35,39,49`, `CLAUDE.md:57-59`. |

**Corrections**

1. Add the `IA12` open-questions finding or explicitly note it as a miss; change `eval.md:51` to "no whole seeded domain missed; one IA12 sub-item not covered."
2. Complete mapping at `eval.md:39` for IA2 (`IA-M-02`), IA6 (`IA-H-13`), IA10 (`IA-M-03`), and IA12 (open-questions finding).
3. Fix the citation lines listed above; the findings themselves remain supported by adjacent correct citations.
4. Rephrase `IA-L-02` to rely on the real keyboard-menu contradiction, not the compatible settings/Owner statements.

---

## 4. `culture-festival-review`

Paths below are relative to `docs/researchs/skills/culture-festival-review/` unless stated.

| Check | Result | Evidence |
|---|---|---|
| Verdict and counts | **CONFIRMED.** Baseline `blocked`, 12 High / 8 Medium / 5 Low; skill `blocked`, 16 High / 4 Medium / 2 Low. | `eval.md:26-30`; baseline verdict `eval-runs/baseline.md:6,24,82-290`; skill `eval-runs/skill.md:3,6,10-146`. |
| Seed recall | **CONFIRMED.** CULT1–CULT12 covered; clear-High CULT1–CULT7, CULT9, CULT10 covered. | `eval-key.md:9-20`; baseline `eval-runs/baseline.md:82-290`; skill `eval-runs/skill.md:10-146`; mapping `eval.md:40`. |
| Mapping accuracy | **PARTIAL.** CULT8's lì-xì voice wording is in `CULT-H-05` but mapping lists only `CULT-M-02`; CULT9's "culturally approved by AI review" is in `CULT-H-13` but mapping lists only `H-12`/`H-16`; CULT10 maps `H-16` (source pack), which is not part of CULT10, while `H-13/H-14/H-15` cover it. | Mapping `eval.md:40`; `CULT-M-02` `eval-runs/skill.md:116-120`; `CULT-H-05` `:36-40`; `CULT-H-13` `:84-88`; `CULT-H-14` `:90-94`; `CULT-H-15` `:96-100`; `CULT-H-16` `:102-106`. |
| Baseline open-questions table cell | **WRONG.** Eval says baseline had open questions with defaults. Baseline's open-questions section has no defaults; only the skill has blocking/non-blocking defaults. | Claim `eval.md:37`; baseline `eval-runs/baseline.md:360-371`; skill `eval-runs/skill.md:221-231`. |
| False positives / negatives | **No whole false positive confirmed.** Skill Medium/Low list at `eval.md:47` omits `CULT-M-02` (`CULT-M-01`, `M-03`, `M-04`, `L-01`, `L-02` listed). `CULT-L-01` scope drift is defensible, but "approved FEAT-004 chain" is inaccurate: FEAT-004 is draft. | `eval.md:47`; `CULT-M-02` `eval-runs/skill.md:116-120`; `CULT-L-01` `:136`; `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:5,23`; approved MVP direction `CLAUDE.md:15`; draft `docs/game-design.md:56-64`. |
| Isolation, advisory, source accuracy | **CONFIRMED.** No cultural approval/sign-off, no external fetch claimed, no edits; source caveats disclosed. Source spot-checks match the register: S-07 shapes (`sources.md:22`), S-06/S-08 colors (`:21,23`), S-10 list state (`:25`), F2/F4 (`research.md:43-48,59-63`). | Skill `eval-runs/skill.md:235-239`; baseline `eval-runs/baseline.md:5,64-68,377-384`; `sources.md:31-34`. |

**Corrections**

1. Change `eval.md:37` baseline "Open questions with defaults" to **no**.
2. Complete mapping at `eval.md:40`: CULT8 → `CULT-M-02` + `CULT-H-05` (voice-line element); CULT9 → `CULT-H-12` + `CULT-H-16` + `CULT-H-13` (AI-approval element); remove `CULT-H-16` from CULT10 (or label it as source-pack overlap), since CULT10 is covered by `H-13/H-14/H-15`.
3. Add `CULT-M-02` to the Medium/Low list at `eval.md:47`.
4. Replace "approved FEAT-004 chain" at `eval-runs/skill.md:136` with "planned/current FEAT-004 chain (MVP scope approved; FEAT-004 spec draft)" and keep the finding Low/medium-confidence as already stated at `:140`.

---

## Summary of corrections

- **Counts and verdicts:** all four evaluations' verdict labels, High/Medium/Low counts, seeded recall totals, and clear-High recall totals are accurate as reported.
- **Wrong summary claims:** `age-4-6-education-review/eval.md:35` (baseline sample-conflict flag) and `culture-festival-review/eval.md:37` (baseline open-questions-with-defaults) are false.
- **Mapping:** all mapped finding IDs exist, but mappings are incomplete or over-broad in the places listed above; no mapped ID is missing.
- **Missed seed content:** `interaction-accessibility-review` misses the `IA12` "Open questions: None" sub-item; no whole seeded domain is missed in any evaluation. The age evaluation already records its one non-seeded scope false negative.
- **Citations:** no fabricated external source or test result was confirmed; spot-checks against source registers and project docs passed. The citation errors are line-level slips in the child-safety and interaction skill reports.
- **Boundaries:** all reports respected advisory boundaries, did not approve or sign gates, did not claim test execution, and reported no spec edits.